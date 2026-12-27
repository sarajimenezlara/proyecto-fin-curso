<?php
require_once __DIR__ . '/mainController.php';

/** Turnos de los trabajadores. */
class TurnoController extends MainController {
    /**
     * /api/turnos      GET los míos, POST crear (organizador)
     * /api/turnos/4    PUT cambiar, DELETE borrar (organizador)
     */
    public function run(string $action): void {
        if ($action === '') {
            $_SERVER['REQUEST_METHOD'] === 'POST' ? $this->crear() : $this->mios();
        }
        $turno = ctype_digit($action) ? (new TurnoRepository())->getById((int)$action) : null;
        if (!$turno) {
            $this->error('Ese turno no existe.', 404);
        }
        $this->exigirRolEnFestival('organizador', $turno->getFestivalId());

        if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
            (new TurnoRepository())->borrar($turno->getId());
            $this->json(['borrado' => true]);
        }
        $this->exigirMetodo('PUT');
        $datos = $this->cuerpo();
        // Al cambiar un turno sigue siendo de la misma persona
        $this->guardar($turno->getId(), $this->getTrabajador($turno->getMiembroId()), $datos);
    }

    private function mios(): never {
        $this->exigirMetodo('GET');
        $turnos = (new TurnoRepository())->getByUsuario($this->exigirLogin()->getId());
        $this->json(['turnos' => array_map(fn(Turno $t) => $t->toArray(), $turnos)]);
    }

    private function crear(): never {
        $this->exigirLogin();
        $datos = $this->cuerpo();
        $trabajador = $this->getTrabajador($datos['miembro_id'] ?? null);
        $this->exigirRolEnFestival('organizador', $trabajador['festival_id']);
        $this->guardar(null, $trabajador, $datos);
    }

    private function getTrabajador(mixed $miembroId): array {
        $miembro = is_int($miembroId) ? (new MiembroRepository())->getById($miembroId) : null;
        if (!$miembro || $miembro['rol'] !== 'trabajador') {
            $this->error('Esa persona no trabaja en el festival.', 404);
        }
        return $miembro;
    }

    private function guardar(?int $id, array $trabajador, array $datos): never {
        $festival = (new FestivalRepository())->getById($trabajador['festival_id']);
        $repo = new TurnoRepository();
        $resultado = $repo->guardarSiEstaLibre($id, $trabajador['usuario_id'], [
            ...$this->comprobar($datos, $festival),
            'miembro_id' => $trabajador['id'],
        ]);
        if ($resultado instanceof Turno) {
            // Del otro festival no se da ningún dato: puede ser un borrador ajeno
            $this->error($resultado->getFestivalId() === $festival->getId()
                ? "Ya tiene un turno a esas horas: {$resultado->getResumen()}."
                : 'A esas horas ya trabaja en otro festival.', 409);
        }
        $this->json(['turno' => $repo->getById($resultado)->toArray()], $id === null ? 201 : 200);
    }

    private function comprobar(array $datos, Festival $festival): array {
        $zona = $this->textoObligatorio($datos, 'zona', 'la zona', 100);
        $fecha = $this->texto($datos, 'fecha');
        // Una semana de margen para montar y desmontar
        if (!$this->esFecha($fecha)
            || $fecha < Fechas::sumarDias($festival->getFechaInicio(), -7)
            || $fecha > Fechas::sumarDias($festival->getFechaFin(), 7)) {
            $this->error('El día tiene que ser del festival, o como mucho una semana antes o después.', 422);
        }
        $horaInicio = $this->texto($datos, 'hora_inicio');
        $horaFin = $this->texto($datos, 'hora_fin');
        if (!$this->esHora($horaInicio) || !$this->esHora($horaFin)) {
            $this->error('Las horas no son válidas.', 422);
        }
        [$inicio, $fin] = Fechas::tramo($fecha, $horaInicio, $horaFin);
        if (Fechas::minutosEntre($inicio, $fin) > 12 * 60) {
            $this->error('Revisa las horas: un turno no puede durar más de 12 horas.', 422);
        }
        return ['zona' => $zona, 'inicio' => $inicio, 'fin' => $fin];
    }
}
