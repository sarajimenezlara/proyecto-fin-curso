<?php
require_once __DIR__ . '/mainController.php';
require_once __DIR__ . '/../models/repositories/EscenarioRepository.php';

/** Cambiar y borrar escenarios. Se crean en /api/festivales/{id}/escenarios */
class EscenarioController extends MainController {
    /** /api/escenarios/5   PUT cambiar, DELETE borrar */
    public function run(string $action): void {
        if (!ctype_digit($action)) {
            $this->noEncontrado();
        }
        $repo = new EscenarioRepository();
        $escenario = $repo->getById((int)$action);
        if (!$escenario) {
            $this->error('Ese escenario no existe.', 404);
        }
        $this->exigirRolEnFestival('organizador', $escenario->getFestivalId());

        if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
            if ($repo->tieneActuaciones($escenario->getId())) {
                $this->error('No se puede borrar: tiene actuaciones.', 409);
            }
            $repo->borrar($escenario->getId());
            $this->json(['borrado' => true]);
        }

        $this->exigirMetodo('PUT');
        if (!$repo->actualizar($escenario->getId(), $this->datosEscenario())) {
            $this->error('Ya hay un escenario con ese nombre.', 409);
        }
        $this->json(['escenario' => $repo->getById($escenario->getId())->toArray()]);
    }
}
