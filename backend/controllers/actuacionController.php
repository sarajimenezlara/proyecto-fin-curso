<?php
require_once __DIR__ . '/mainController.php';

/** Cambiar y borrar actuaciones. Se crean en /api/festivales/{id}/actuaciones */
class ActuacionController extends MainController {
    /** /api/actuaciones/7   PUT cambiar, DELETE borrar */
    public function run(string $action): void {
        if (!ctype_digit($action)) {
            $this->noEncontrado();
        }
        $repo = new ActuacionRepository();
        $actuacion = $repo->getById((int)$action);
        if (!$actuacion) {
            $this->error('Esa actuación no existe.', 404);
        }
        $this->exigirRolEnFestival('organizador', $actuacion->getFestivalId());

        if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
            $repo->borrar($actuacion->getId());
            $this->json(['borrado' => true]);
        }

        $this->exigirMetodo('PUT');
        $festival = (new FestivalRepository())->getById($actuacion->getFestivalId());
        $repo->actualizar($actuacion->getId(), $this->datosActuacion($festival));
        $this->json(['actuacion' => $repo->getById($actuacion->getId())->toArray()]);
    }
}
