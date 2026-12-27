<?php
require_once __DIR__ . '/mainController.php';
require_once __DIR__ . '/../models/repositories/FestivalRepository.php';
require_once __DIR__ . '/../models/repositories/EscenarioRepository.php';

/** Festivales: verlos, crearlos, cambiarlos y publicarlos. */
class FestivalController extends MainController {
    /**
     * /api/festivales                   GET lista, POST crear
     * /api/festivales/3                 GET ver, PUT cambiar, DELETE borrar
     * /api/festivales/3/estado          PUT publicar o pasar a borrador
     * /api/festivales/3/escenarios      POST añadir un escenario
     */
    public function run(string $action, string $extra = ''): void {
        $metodo = $_SERVER['REQUEST_METHOD'];
        if ($action === '') {
            $metodo === 'POST' ? $this->crear() : $this->listar();
        }
        if (!ctype_digit($action)) {
            $this->noEncontrado();
        }
        $festival = (new FestivalRepository())->getById((int)$action);
        if (!$festival) {
            $this->error('Ese festival no existe.', 404);
        }
        switch ($extra) {
            case '':
                match ($metodo) {
                    'PUT' => $this->actualizar($festival),
                    'DELETE' => $this->borrar($festival),
                    default => $this->ver($festival),
                };
                break;
            case 'estado':
                $this->cambiarEstado($festival);
                break;
            case 'escenarios':
                $this->crearEscenario($festival);
                break;
            default:
                $this->noEncontrado();
        }
    }

    private function listar(): never {
        $this->exigirMetodo('GET');
        $festivales = (new FestivalRepository())->getPublicados();
        $this->json(['festivales' => array_map(fn(Festival $f) => $f->toArray(), $festivales)]);
    }

    private function ver(Festival $festival): never {
        $this->exigirMetodo('GET');
        $usuario = $this->usuarioActual();
        $miRol = $usuario ? $this->rolEnFestival($usuario, $festival->getId()) : null;
        // Un borrador solo lo ven su equipo y el administrador. Para los demás no existe.
        if (!$festival->isPublicado() && $miRol === null && $usuario?->getRol() !== 'admin') {
            $this->error('Ese festival no existe.', 404);
        }
        $this->responder($festival->getId(), $miRol);
    }

    private function crear(): never {
        $usuario = $this->exigirLogin();
        $id = (new FestivalRepository())->crear($this->datosFestival(), $usuario->getId());
        $this->responder($id, 'organizador', 201);
    }

    private function actualizar(Festival $festival): never {
        $this->exigirRolEnFestival('organizador', $festival->getId());
        (new FestivalRepository())->actualizar($festival->getId(), $this->datosFestival());
        $this->responder($festival->getId(), 'organizador');
    }

    /** El organizador publica o retira su festival. El administrador solo puede retirarlo. */
    private function cambiarEstado(Festival $festival): never {
        $this->exigirMetodo('PUT');
        $usuario = $this->exigirLogin();
        $estado = $this->texto($this->cuerpo(), 'estado');
        if (!in_array($estado, ['borrador', 'publicado'], true)) {
            $this->error('El estado no es válido.', 422);
        }
        $miRol = $this->rolEnFestival($usuario, $festival->getId());
        $adminRetira = $usuario->getRol() === 'admin' && $estado === 'borrador';
        if ($miRol !== 'organizador' && !$adminRetira) {
            $this->error('No tienes permiso para hacer esto.', 403);
        }
        (new FestivalRepository())->cambiarEstado($festival->getId(), $estado);
        $this->responder($festival->getId(), $miRol);
    }

    private function borrar(Festival $festival): never {
        $this->exigirRolEnFestival('organizador', $festival->getId());
        if ($festival->isPublicado()) {
            $this->error('Pásalo a borrador antes de borrarlo.', 409);
        }
        (new FestivalRepository())->borrar($festival->getId());
        $this->json(['borrado' => true]);
    }

    private function crearEscenario(Festival $festival): never {
        $this->exigirMetodo('POST');
        $this->exigirRolEnFestival('organizador', $festival->getId());
        $repo = new EscenarioRepository();
        $id = $repo->crear($festival->getId(), $this->datosEscenario());
        if ($id === null) {
            $this->error('Ya hay un escenario con ese nombre.', 409);
        }
        $this->json(['escenario' => $repo->getById($id)->toArray()], 201);
    }

    /** Festival con sus escenarios y el rol de quien lo pide. */
    private function responder(int $id, ?string $miRol, int $codigo = 200): never {
        $escenarios = (new EscenarioRepository())->getByFestival($id);
        $this->json(['festival' => [
            ...(new FestivalRepository())->getById($id)->toArray(),
            'escenarios' => array_map(fn(Escenario $e) => $e->toArray(), $escenarios),
            'mi_rol' => $miRol,
        ]], $codigo);
    }

    private function datosFestival(): array {
        $datos = $this->cuerpo();
        $festival = [
            'nombre' => $this->textoObligatorio($datos, 'nombre', 'el nombre', 150),
            'lugar' => $this->textoObligatorio($datos, 'lugar', 'el lugar', 150),
            'tipo_musica' => $this->textoObligatorio($datos, 'tipo_musica', 'el tipo de música', 60),
            'descripcion' => $this->textoLargo($datos, 'descripcion', 'La descripción'),
            'fecha_inicio' => $this->texto($datos, 'fecha_inicio'),
            'fecha_fin' => $this->texto($datos, 'fecha_fin'),
        ];
        if (!$this->esFecha($festival['fecha_inicio']) || !$this->esFecha($festival['fecha_fin'])) {
            $this->error('Las fechas no son válidas.', 422);
        }
        if ($festival['fecha_fin'] < $festival['fecha_inicio']) {
            $this->error('El festival no puede terminar antes de empezar.', 422);
        }
        return $festival;
    }

    private function esFecha(string $texto): bool {
        $fecha = DateTime::createFromFormat('Y-m-d', $texto);
        // Comparar evita aceptar fechas como 2027-02-31
        return $fecha !== false && $fecha->format('Y-m-d') === $texto;
    }
}
