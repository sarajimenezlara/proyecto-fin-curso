<?php
require_once __DIR__ . '/../models/repositories/UsuarioRepository.php';
require_once __DIR__ . '/../models/repositories/MiembroRepository.php';
require_once __DIR__ . '/../models/repositories/FestivalRepository.php';
require_once __DIR__ . '/../models/repositories/EscenarioRepository.php';
require_once __DIR__ . '/../models/repositories/ArtistaRepository.php';
require_once __DIR__ . '/../models/repositories/ActuacionRepository.php';
require_once __DIR__ . '/../models/repositories/SolicitudRepository.php';
require_once __DIR__ . '/../models/repositories/TurnoRepository.php';
require_once __DIR__ . '/../models/repositories/RutaRepository.php';
require_once __DIR__ . '/../models/repositories/FavoritoRepository.php';
require_once __DIR__ . '/../models/repositories/AforoRepository.php';

/**
 * Controlador base. Los demás heredan de él para responder siempre igual
 * (JSON con los datos, o JSON con un campo "error") y para comprobar permisos.
 */
class MainController {
    protected function json(mixed $datos, int $codigo = 200): never {
        http_response_code($codigo);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        exit();
    }

    protected function error(string $mensaje, int $codigo): never {
        $this->json(['error' => $mensaje], $codigo);
    }

    public function noEncontrado(): never {
        $this->error('Esa ruta no existe.', 404);
    }

    public function errorInterno(): never {
        $this->error('Ha ocurrido un error en el servidor.', 500);
    }

    protected function exigirMetodo(string $metodo): void {
        if ($_SERVER['REQUEST_METHOD'] !== $metodo) {
            header("Allow: $metodo");
            $this->error('Método no permitido.', 405);
        }
    }

    /**
     * Datos JSON que envía React. Exigir JSON protege también frente a
     * formularios de otras webs (CSRF), que no pueden enviar este tipo.
     */
    protected function cuerpo(): array {
        if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
            $this->error('Los datos tienen que enviarse en JSON.', 415);
        }
        $datos = json_decode(file_get_contents('php://input'), true);
        if (!is_array($datos)) {
            $this->error('Los datos no son válidos.', 400);
        }
        return $datos;
    }

    /** Texto de un campo sin espacios a los lados, o '' si falta o no es texto. */
    protected function texto(array $datos, string $campo): string {
        return is_string($datos[$campo] ?? null) ? trim($datos[$campo]) : '';
    }

    /**
     * Usuario con la sesión iniciada, o null. Se lee de la base de datos en
     * cada petición: si el administrador lo bloquea, deja de tener acceso ya.
     */
    protected function usuarioActual(): ?Usuario {
        if (!isset($_SESSION['usuario_id'])) {
            return null;
        }
        $usuario = (new UsuarioRepository())->getById($_SESSION['usuario_id']);
        if (!$usuario || !$usuario->isActivo()) {
            $_SESSION = [];
            return null;
        }
        return $usuario;
    }

    /** 401 si no ha iniciado sesión. */
    protected function exigirLogin(): Usuario {
        return $this->usuarioActual() ?? $this->error('Tienes que iniciar sesión.', 401);
    }

    /** 403 si su rol general no es el que hace falta. */
    protected function exigirRol(string $rol): Usuario {
        $usuario = $this->exigirLogin();
        if ($usuario->getRol() !== $rol) {
            $this->error('No tienes permiso para hacer esto.', 403);
        }
        return $usuario;
    }

    /** Ids de los favoritos de quien hace la petición. Vacío si no ha iniciado sesión. @return int[] */
    protected function misFavoritos(string $tipo): array {
        $usuario = $this->usuarioActual();
        return $usuario ? (new FavoritoRepository())->getIds($tipo, $usuario->getId()) : [];
    }

    /** 'organizador', 'trabajador' o null si no participa en ese festival. */
    protected function rolEnFestival(Usuario $usuario, int $festivalId): ?string {
        return (new MiembroRepository())->getRol($usuario->getId(), $festivalId);
    }

    /** 403 si no tiene ese rol en ese festival, aunque lo tenga en otro. */
    protected function exigirRolEnFestival(string $rol, int $festivalId): Usuario {
        $usuario = $this->exigirLogin();
        if ($this->rolEnFestival($usuario, $festivalId) !== $rol) {
            $this->error('No tienes permiso para hacer esto.', 403);
        }
        return $usuario;
    }

    /** 403 si no organiza el festival ni trabaja en él. Devuelve quién es y su rol. @return array{Usuario, string} */
    protected function exigirEquipo(int $festivalId): array {
        $usuario = $this->exigirLogin();
        $rol = $this->rolEnFestival($usuario, $festivalId) ?? $this->error('No tienes permiso para hacer esto.', 403);
        return [$usuario, $rol];
    }

    /** Cada trabajador puede borrar lo que apuntó él; quien organiza, todo. */
    protected function puedeBorrarRegistro(RegistroAforo $registro, Usuario $usuario, string $rol): bool {
        return $rol === 'organizador' || $registro->getUsuarioId() === $usuario->getId();
    }

    /** Si organiza algún festival, sea cual sea. */
    protected function esOrganizador(Usuario $usuario): bool {
        $participaciones = (new MiembroRepository())->getParticipaciones($usuario->getId());
        return in_array('organizador', array_column($participaciones, 'rol'), true);
    }

    /** Ficha de artista de quien ha iniciado sesión, o 403 si su cuenta no es de artista. */
    protected function exigirArtista(): Artista {
        return (new ArtistaRepository())->getByUsuario($this->exigirLogin()->getId())
            ?? $this->error('Necesitas una cuenta de artista.', 403);
    }

    /** Si un artista ya está en el horario de un festival. */
    protected function actuaEn(int $artistaId, int $festivalId): bool {
        $actuaciones = (new ActuacionRepository())->getByFestival($festivalId);
        return in_array($artistaId, array_map(fn(Actuacion $a) => $a->getArtistaId(), $actuaciones), true);
    }

    /** Texto obligatorio con un máximo de caracteres, o error 422. */
    protected function textoObligatorio(array $datos, string $campo, string $nombre, int $maximo): string {
        $texto = $this->texto($datos, $campo);
        if ($texto === '' || mb_strlen($texto) > $maximo) {
            $this->error("Escribe $nombre (hasta $maximo caracteres).", 422);
        }
        return $texto;
    }

    /** Texto que puede ir vacío, hasta 2000 caracteres. */
    protected function textoLargo(array $datos, string $campo, string $nombre): string {
        $texto = $this->texto($datos, $campo);
        if (mb_strlen($texto) > 2000) {
            $this->error("$nombre es demasiado larga (máximo 2000 caracteres).", 422);
        }
        return $texto;
    }

    /** Datos de un escenario ya comprobados. Los usan dos controladores. */
    protected function datosEscenario(): array {
        $datos = $this->cuerpo();
        $aforo = $datos['aforo'] ?? null;
        if (!is_int($aforo) || $aforo < 1 || $aforo > 500000) {
            $this->error('El aforo tiene que ser un número entre 1 y 500000.', 422);
        }
        $escenario = [
            'nombre' => $this->textoObligatorio($datos, 'nombre', 'el nombre', 100),
            'aforo' => $aforo,
            'hora_apertura' => $this->texto($datos, 'hora_apertura'),
            'hora_cierre' => $this->texto($datos, 'hora_cierre'),
        ];
        foreach (['hora_apertura', 'hora_cierre'] as $campo) {
            if (!$this->esHora($escenario[$campo])) {
                $this->error('Las horas no son válidas.', 422);
            }
        }
        // Cerrar antes de abrir significa que cierra de madrugada, pero iguales no tiene sentido
        if ($escenario['hora_apertura'] === $escenario['hora_cierre']) {
            $this->error('La hora de apertura y la de cierre no pueden ser iguales.', 422);
        }
        return $escenario;
    }

    /** @param Actuacion[] $actuaciones @return int[] ids de sus artistas, sin repetir */
    protected function artistasDe(array $actuaciones): array {
        return array_values(array_unique(array_map(fn(Actuacion $a) => $a->getArtistaId(), $actuaciones)));
    }

    /** Comprueba los datos de una actuación. Los usan dos controladores. */
    protected function datosActuacion(Festival $festival, array $datos): array {
        $artistaId = $datos['artista_id'] ?? null;
        if (!is_int($artistaId) || !(new ArtistaRepository())->getById($artistaId)) {
            $this->error('Elige un artista de la lista.', 422);
        }
        $escenarioId = $datos['escenario_id'] ?? null;
        $escenario = is_int($escenarioId) ? (new EscenarioRepository())->getById($escenarioId) : null;
        // Sin esto se podría colocar una actuación en el escenario de otro festival
        if ($escenario?->getFestivalId() !== $festival->getId()) {
            $this->error('Elige un escenario de este festival.', 422);
        }
        $dia = $this->texto($datos, 'dia');
        if (!$this->esFecha($dia) || $dia < $festival->getFechaInicio() || $dia > $festival->getFechaFin()) {
            $this->error('Elige uno de los días del festival.', 422);
        }
        $horaInicio = $this->texto($datos, 'hora_inicio');
        $horaFin = $this->texto($datos, 'hora_fin');
        if (!$this->esHora($horaInicio) || !$this->esHora($horaFin)) {
            $this->error('Las horas no son válidas.', 422);
        }
        [$inicio, $fin] = Actuacion::calcularFechas($dia, $horaInicio, $horaFin);
        // El máximo sirve para descubrir las horas que en realidad están puestas al revés
        if (Fechas::minutosEntre($inicio, $fin) > 12 * 60) {
            $this->error('Revisa las horas: una actuación no puede durar más de 12 horas.', 422);
        }
        return ['artista_id' => $artistaId, 'escenario_id' => $escenarioId, 'inicio' => $inicio, 'fin' => $fin];
    }

    protected function esFecha(string $texto): bool {
        $fecha = DateTime::createFromFormat('Y-m-d', $texto);
        // Comparar evita aceptar fechas como 2027-02-31
        return $fecha !== false && $fecha->format('Y-m-d') === $texto;
    }

    protected function esHora(string $texto): bool {
        return preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $texto) === 1;
    }
}
