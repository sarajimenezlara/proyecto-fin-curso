<?php
require_once __DIR__ . '/mainController.php';

/** Borrar algo apuntado del aforo. Se ve y se apunta en /api/festivales/{id}/aforo */
class AforoController extends MainController {
    /** /api/aforo/7   DELETE borrar */
    public function run(string $action): void {
        $this->exigirMetodo('DELETE');
        $this->exigirLogin();
        $repo = new AforoRepository();
        $registro = ctype_digit($action) ? $repo->getById((int)$action) : null;
        if (!$registro) {
            $this->error('Eso ya no está apuntado.', 404);
        }
        [$usuario, $rol] = $this->exigirEquipo($registro->getFestivalId());
        if (!$this->puedeBorrarRegistro($registro, $usuario, $rol)) {
            $this->error('Solo puede borrarlo quien lo apuntó o quien organiza el festival.', 403);
        }
        $repo->borrar($registro->getId());
        $this->json(['borrado' => true]);
    }
}
