<?php
require_once __DIR__ . '/mainController.php';

/** Quitar trabajadores. Se añaden en /api/festivales/{id}/personal */
class MiembroController extends MainController {
    /** /api/miembros/5   DELETE quitar del festival, junto con sus turnos */
    public function run(string $action): void {
        $repo = new MiembroRepository();
        $miembro = ctype_digit($action) ? $repo->getById((int)$action) : null;
        if (!$miembro) {
            $this->error('Esa persona no está en el festival.', 404);
        }
        $this->exigirRolEnFestival('organizador', $miembro['festival_id']);
        $this->exigirMetodo('DELETE');
        // Si se pudiera quitar al organizador, el festival se quedaría sin nadie que lo lleve
        if ($miembro['rol'] !== 'trabajador') {
            $this->error('Solo se puede quitar a los trabajadores.', 409);
        }
        $repo->borrar($miembro['id']);
        $this->json(['borrado' => true]);
    }
}
