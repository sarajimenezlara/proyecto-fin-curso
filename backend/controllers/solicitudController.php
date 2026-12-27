<?php
require_once __DIR__ . '/mainController.php';

/** Solicitudes de participación. Se envían en /api/festivales/{id}/solicitudes */
class SolicitudController extends MainController {
    /**
     * /api/solicitudes      GET las mías (artista)
     * /api/solicitudes/4    PUT aceptar o rechazar (organizador), DELETE retirar (artista)
     */
    public function run(string $action): void {
        if ($action === '') {
            $this->mias();
        }
        $solicitud = ctype_digit($action) ? (new SolicitudRepository())->getById((int)$action) : null;
        if (!$solicitud) {
            $this->error('Esa solicitud no existe.', 404);
        }
        $_SERVER['REQUEST_METHOD'] === 'DELETE' ? $this->retirar($solicitud) : $this->responder($solicitud);
    }

    private function mias(): never {
        $this->exigirMetodo('GET');
        $solicitudes = (new SolicitudRepository())->getByArtista($this->exigirArtista()->getId());
        $this->json(['solicitudes' => array_map(fn(Solicitud $s) => $s->toArray(), $solicitudes)]);
    }

    /** El organizador puede cambiar de opinión, menos si el artista ya está en el horario. */
    private function responder(Solicitud $solicitud): never {
        $this->exigirMetodo('PUT');
        $this->exigirRolEnFestival('organizador', $solicitud->getFestivalId());
        $estado = $this->texto($this->cuerpo(), 'estado');
        if (!in_array($estado, ['aceptada', 'rechazada'], true)) {
            $this->error('La respuesta no es válida.', 422);
        }
        if ($estado === 'rechazada' && $this->actuaEn($solicitud->getArtistaId(), $solicitud->getFestivalId())) {
            $this->error('Está en el horario. Quita antes sus actuaciones.', 409);
        }
        $repo = new SolicitudRepository();
        $repo->cambiarEstado($solicitud->getId(), $estado);
        $this->json(['solicitud' => $repo->getById($solicitud->getId())->toArray()]);
    }

    private function retirar(Solicitud $solicitud): never {
        if ($this->exigirArtista()->getId() !== $solicitud->getArtistaId()) {
            $this->error('No tienes permiso para hacer esto.', 403);
        }
        if (!(new SolicitudRepository())->borrarSiPendiente($solicitud->getId())) {
            $this->error('Ya te han respondido, así que no se puede retirar.', 409);
        }
        $this->json(['borrado' => true]);
    }
}
