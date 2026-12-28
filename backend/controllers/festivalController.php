<?php
require_once __DIR__ . '/mainController.php';
require_once __DIR__ . '/../models/DetectorConflictos.php';
require_once __DIR__ . '/../models/Estadisticas.php';

/** Festivales: verlos, crearlos, cambiarlos y publicarlos. */
class FestivalController extends MainController {
    /**
     * /api/festivales                   GET lista, POST crear
     * /api/festivales/3                 GET ver, PUT cambiar, DELETE borrar
     * /api/festivales/3/estado          PUT publicar o pasar a borrador
     * /api/festivales/3/escenarios      POST añadir un escenario
     * /api/festivales/3/horario         GET actuaciones y conflictos, PUT guardar una propuesta
     * /api/festivales/3/actuaciones     POST añadir una actuación
     * /api/festivales/3/solicitudes     GET las recibidas, POST pedir participar
     * /api/festivales/3/personal        GET trabajadores y turnos, POST añadir un trabajador
     * /api/festivales/3/aforo           GET lo apuntado, POST apuntar cuánta gente hay
     * /api/festivales/3/estadisticas    GET público e interés de cada actuación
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
            case 'horario':
                $metodo === 'PUT' ? $this->guardarPropuesta($festival) : $this->horario($festival);
                break;
            case 'actuaciones':
                $this->crearActuacion($festival);
                break;
            case 'solicitudes':
                $metodo === 'POST' ? $this->solicitar($festival) : $this->solicitudes($festival);
                break;
            case 'personal':
                $this->exigirRolEnFestival('organizador', $festival->getId());
                $metodo === 'POST' ? $this->crearTrabajador($festival) : $this->exigirMetodo('GET');
                $this->personal($festival);
                break;
            case 'aforo':
                $metodo === 'POST' ? $this->apuntarAforo($festival) : $this->aforo($festival);
                break;
            case 'estadisticas':
                $this->estadisticas($festival);
                break;
            default:
                $this->noEncontrado();
        }
    }

    private function listar(): never {
        $this->exigirMetodo('GET');
        $festivales = (new FestivalRepository())->getPublicados();
        $favoritos = $this->misFavoritos('festival');
        $this->json(['festivales' => array_map(fn(Festival $f) => [
            ...$f->toArray(),
            'favorito' => in_array($f->getId(), $favoritos, true),
        ], $festivales)]);
    }

    private function ver(Festival $festival): never {
        $this->exigirMetodo('GET');
        $usuario = $this->usuarioActual();
        $this->responder($festival->getId(), $this->rolSiPuedeVerlo($festival, $usuario));
    }

    /** Rol de quien lo pide. Un borrador solo lo ven su equipo y el administrador: para los demás no existe. */
    private function rolSiPuedeVerlo(Festival $festival, ?Usuario $usuario): ?string {
        $miRol = $usuario ? $this->rolEnFestival($usuario, $festival->getId()) : null;
        if (!$festival->isPublicado() && $miRol === null && $usuario?->getRol() !== 'admin') {
            $this->error('Ese festival no existe.', 404);
        }
        return $miRol;
    }

    /** El horario lo ve quien puede ver el festival. Los conflictos, solo quien lo organiza y el administrador. */
    private function horario(Festival $festival): never {
        $this->exigirMetodo('GET');
        $usuario = $this->usuarioActual();
        $miRol = $this->rolSiPuedeVerlo($festival, $usuario);
        $repo = new ActuacionRepository();
        $actuaciones = $repo->getByFestival($festival->getId());

        $conflictos = [];
        if ($miRol === 'organizador' || $usuario?->getRol() === 'admin') {
            $conflictos = (new DetectorConflictos())->detectar(
                $actuaciones,
                (new EscenarioRepository())->getByFestival($festival->getId()),
                $repo->getEnOtrosFestivales($festival->getId(), $this->artistasDe($actuaciones))
            );
        }
        $enRuta = $usuario ? (new RutaRepository())->getIds($usuario->getId()) : [];
        $this->json([
            'actuaciones' => array_map(fn(Actuacion $a) => [
                ...$a->toArray(),
                'en_ruta' => in_array($a->getId(), $enRuta, true),
            ], $actuaciones),
            'artistas' => $this->cartel($actuaciones),
            'conflictos' => $conflictos,
        ]);
    }

    /** Artistas que tocan, por orden alfabético. @param Actuacion[] $actuaciones */
    private function cartel(array $actuaciones): array {
        $repo = new ArtistaRepository();
        $favoritos = $this->misFavoritos('artista');
        $artistas = array_map(fn(int $id) => [
            ...$repo->getById($id)->toArrayPublico(),
            'favorito' => in_array($id, $favoritos, true),
        ], $this->artistasDe($actuaciones));
        usort($artistas, fn(array $a, array $b) => strcasecmp($a['nombre'], $b['nombre']));
        return $artistas;
    }

    /**
     * Guarda los cambios de una propuesta que ha aceptado el organizador. Llegan
     * desde el navegador, así que se comprueban igual que si los hubiera escrito a mano.
     */
    private function guardarPropuesta(Festival $festival): never {
        $this->exigirRolEnFestival('organizador', $festival->getId());
        $cambios = $this->cuerpo()['cambios'] ?? null;
        if (!is_array($cambios) || !$cambios || count($cambios) > 200) {
            $this->error('La propuesta no es válida.', 422);
        }
        $repo = new ActuacionRepository();
        $actuales = [];
        foreach ($repo->getByFestival($festival->getId()) as $actuacion) {
            $actuales[$actuacion->getId()] = $actuacion;
        }
        [$nuevas, $cambiadas, $quitadas] = [[], [], []];
        foreach ($cambios as $cambio) {
            $id = $cambio['antes']['id'] ?? null;
            $despues = $cambio['despues'] ?? null;
            if ($id !== null && (!is_int($id) || !isset($actuales[$id]))) {
                $this->error('El horario ha cambiado mientras mirabas la propuesta. Pide otra.', 409);
            }
            if (is_array($despues)) {
                $datos = $this->datosActuacion($festival, $despues);
                $id === null ? $nuevas[] = $datos : $cambiadas[$id] = $datos;
            } elseif ($id !== null) {
                $quitadas[] = $id;
            }
        }
        if (!$nuevas && !$cambiadas && !$quitadas) {
            $this->error('La propuesta no es válida.', 422);
        }
        $repo->guardarCambios($nuevas, $cambiadas, $quitadas);
        $this->json(['guardada' => true]);
    }

    /** Se guarda aunque tenga conflictos: el organizador los ve en rojo y decide. */
    private function crearActuacion(Festival $festival): never {
        $this->exigirMetodo('POST');
        $this->exigirRolEnFestival('organizador', $festival->getId());
        $repo = new ActuacionRepository();
        $id = $repo->crear($this->datosActuacion($festival, $this->cuerpo()));
        $this->json(['actuacion' => $repo->getById($id)->toArray()], 201);
    }

    private function crear(): never {
        $usuario = $this->exigirLogin();
        $id = (new FestivalRepository())->crear($this->datosFestival(), $usuario->getId());
        $this->responder($id, 'organizador', 201);
    }

    private function actualizar(Festival $festival): never {
        $this->exigirRolEnFestival('organizador', $festival->getId());
        $datos = $this->datosFestival();
        if ((new ActuacionRepository())->hayFueraDeFechas($festival->getId(), $datos['fecha_inicio'], $datos['fecha_fin'])) {
            $this->error('Hay actuaciones en días que quedarían fuera. Muévelas o bórralas antes de cambiar las fechas.', 409);
        }
        if ((new AforoRepository())->hayFueraDeFechas($festival->getId(), $datos['fecha_inicio'], $datos['fecha_fin'])) {
            $this->error('Hay aforo apuntado en días que quedarían fuera.', 409);
        }
        (new FestivalRepository())->actualizar($festival->getId(), $datos);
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

    /** Las que ha recibido, con la ficha de cada artista para poder decidir. */
    private function solicitudes(Festival $festival): never {
        $this->exigirMetodo('GET');
        $this->exigirRolEnFestival('organizador', $festival->getId());
        $repo = new ArtistaRepository();
        $this->json(['solicitudes' => array_map(fn(Solicitud $s) => [
            ...$s->toArray(),
            'artista' => $repo->getById($s->getArtistaId())->toArray(),
            'en_horario' => $this->actuaEn($s->getArtistaId(), $festival->getId()),
        ], (new SolicitudRepository())->getByFestival($festival->getId()))]);
    }

    /** Un artista pide participar en un festival publicado que no haya terminado. */
    private function solicitar(Festival $festival): never {
        $artista = $this->exigirArtista();
        $this->rolSiPuedeVerlo($festival, $this->usuarioActual());
        if (!$festival->isPublicado() || $festival->haTerminado()) {
            $this->error('Este festival ya no admite solicitudes.', 409);
        }
        if ($this->actuaEn($artista->getId(), $festival->getId())) {
            $this->error('Ya estás en el horario de este festival.', 409);
        }
        $mensaje = $this->textoLargo($this->cuerpo(), 'mensaje', 'La presentación');
        $repo = new SolicitudRepository();
        $id = $repo->crear($artista->getId(), $festival->getId(), $mensaje);
        if ($id === null) {
            $this->error('Ya has enviado una solicitud a este festival.', 409);
        }
        $this->json(['solicitud' => $repo->getById($id)->toArray()], 201);
    }

    /** Trabajadores del festival, cada uno con sus turnos. */
    private function personal(Festival $festival): never {
        $turnos = (new TurnoRepository())->getByFestival($festival->getId());
        $this->json(['personal' => array_map(fn(array $trabajador) => [
            ...$trabajador,
            'turnos' => array_values(array_map(
                fn(Turno $t) => $t->toArray(),
                array_filter($turnos, fn(Turno $t) => $t->getMiembroId() === $trabajador['id'])
            )),
        ], (new MiembroRepository())->getTrabajadores($festival->getId()))]);
    }

    /** Se añade por su correo exacto: no se puede buscar ni ver la lista de cuentas. */
    private function crearTrabajador(Festival $festival): void {
        $usuario = (new UsuarioRepository())->getByEmail($this->texto($this->cuerpo(), 'email'));
        if (!$usuario || !$usuario->isActivo()) {
            $this->error('No hay ninguna cuenta con ese correo. Pídele que se registre primero.', 404);
        }
        if (!(new MiembroRepository())->crearTrabajador($usuario->getId(), $festival->getId())) {
            $this->error('Esa persona ya está en el equipo del festival.', 409);
        }
    }

    /** Lo que ha apuntado el equipo. Solo lo ve quien organiza el festival o trabaja en él. */
    private function aforo(Festival $festival): never {
        $this->exigirMetodo('GET');
        [$usuario, $rol] = $this->exigirEquipo($festival->getId());
        $hoy = Fechas::diaDeFestival(date('Y-m-d H:i'));
        $this->json([
            // El día del festival que se está celebrando ahora, si hay alguno
            'hoy' => $festival->incluyeDia($hoy) ? $hoy : null,
            'empezado' => $hoy >= $festival->getFechaInicio(),
            'registros' => array_map(fn(RegistroAforo $r) => [
                ...$r->toArray(),
                'puedo_borrar' => $this->puedeBorrarRegistro($r, $usuario, $rol),
            ], (new AforoRepository())->getByFestival($festival->getId())),
        ]);
    }

    /** Se puede apuntar más gente que el aforo: si está pasando, hay que saberlo. */
    private function apuntarAforo(Festival $festival): never {
        [$usuario, $rol] = $this->exigirEquipo($festival->getId());
        $datos = $this->cuerpo();
        $escenarioId = $datos['escenario_id'] ?? null;
        $escenario = is_int($escenarioId) ? (new EscenarioRepository())->getById($escenarioId) : null;
        if ($escenario?->getFestivalId() !== $festival->getId()) {
            $this->error('Elige un escenario de este festival.', 422);
        }
        $personas = $datos['personas'] ?? null;
        if (!is_int($personas) || $personas < 0 || $personas > 500000) {
            $this->error('Escribe cuántas personas hay, entre 0 y 500000.', 422);
        }
        $repo = new AforoRepository();
        $id = $repo->crear($escenarioId, $usuario->getId(), $personas, $this->momentoDeAforo($festival, $datos));
        $registro = $repo->getById($id);
        $this->json(['registro' => [
            ...$registro->toArray(),
            'puedo_borrar' => $this->puedeBorrarRegistro($registro, $usuario, $rol),
        ]], 201);
    }

    /** La hora la pone el servidor, salvo que se envíen el día y la hora para apuntar algo de antes. */
    private function momentoDeAforo(Festival $festival, array $datos): string {
        $ahora = date('Y-m-d H:i');
        if (!isset($datos['dia']) && !isset($datos['hora'])) {
            if (!$festival->incluyeDia(Fechas::diaDeFestival($ahora))) {
                $this->error('El festival no se está celebrando ahora. Elige el día y la hora.', 422);
            }
            return $ahora;
        }
        $dia = $this->texto($datos, 'dia');
        $hora = $this->texto($datos, 'hora');
        if (!$this->esFecha($dia) || !$festival->incluyeDia($dia)) {
            $this->error('Elige uno de los días del festival.', 422);
        }
        if (!$this->esHora($hora)) {
            $this->error('La hora no es válida.', 422);
        }
        $momento = Fechas::momentoReal($dia, $hora);
        if ($momento > $ahora) {
            $this->error('Esa hora todavía no ha llegado.', 422);
        }
        return $momento;
    }

    /** Del público solo salen cantidades, nunca quién ha marcado qué. */
    private function estadisticas(Festival $festival): never {
        $this->exigirMetodo('GET');
        $this->exigirRolEnFestival('organizador', $festival->getId());
        $registros = (new AforoRepository())->getByFestival($festival->getId());
        $rutas = new RutaRepository();
        $estadisticas = new Estadisticas(
            (new ActuacionRepository())->getByFestival($festival->getId()),
            $registros,
            $rutas->contarPorActuacion($festival->getId())
        );
        $this->json([
            'favoritos' => (new FavoritoRepository())->contar('festival', $festival->getId()),
            'con_ruta' => $rutas->contarPersonas($festival->getId()),
            'actuaciones' => $estadisticas->porActuacion(),
            'registros' => array_map(fn(RegistroAforo $r) => $r->toArray(), $registros),
        ]);
    }

    /** Festival con sus escenarios y el rol de quien lo pide. */
    private function responder(int $id, ?string $miRol, int $codigo = 200): never {
        $escenarios = (new EscenarioRepository())->getByFestival($id);
        $this->json(['festival' => [
            ...(new FestivalRepository())->getById($id)->toArray(),
            'escenarios' => array_map(fn(Escenario $e) => $e->toArray(), $escenarios),
            'mi_rol' => $miRol,
            'favorito' => in_array($id, $this->misFavoritos('festival'), true),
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
}
