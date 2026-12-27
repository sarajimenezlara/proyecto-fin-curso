<?php
require_once __DIR__ . '/mainController.php';

/** Actuaciones. Se crean en /api/festivales/{id}/actuaciones */
class ActuacionController extends MainController {
    /**
     * /api/actuaciones      GET las mías (artista)
     * /api/actuaciones/7    PUT cambiar, DELETE borrar (organizador)
     */
    public function run(string $action): void {
        if ($action === '') {
            $this->mias();
        }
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

    private function mias(): never {
        $this->exigirMetodo('GET');
        $actuaciones = (new ActuacionRepository())->getPublicadasByArtista($this->exigirArtista()->getId());
        $this->json(['actuaciones' => array_map(fn(Actuacion $a) => [
            ...$a->toArray(),
            // El día real: a la 01:00 el artista tiene que saber que ya es el día siguiente
            'fecha' => substr($a->getInicio(), 0, 10),
            'escenario' => $a->getEscenario(),
            'festival_id' => $a->getFestivalId(),
            'festival' => $a->getFestival(),
        ], $actuaciones)]);
    }
}
