<?php
require_once __DIR__ . '/mainController.php';

/** Festivales y artistas favoritos de quien ha iniciado sesión. */
class FavoritoController extends MainController {
    /**
     * /api/favoritos               GET mis favoritos
     * /api/favoritos/festival/3    PUT marcar, DELETE quitar
     * /api/favoritos/artista/7     PUT marcar, DELETE quitar
     */
    public function run(string $tipo, string $id = ''): void {
        $usuario = $this->exigirLogin();
        if ($tipo === '') {
            $this->listar($usuario);
        }
        if (!FavoritoRepository::existeTipo($tipo) || !ctype_digit($id)) {
            $this->noEncontrado();
        }
        $repo = new FavoritoRepository();
        if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
            $repo->borrar($tipo, $usuario->getId(), (int)$id);
            $this->json(['favorito' => false]);
        }
        $this->exigirMetodo('PUT');
        $puedeVerlo = $tipo === 'festival'
            ? (new FestivalRepository())->getById((int)$id)?->isPublicado()
            : $this->puedeVerArtista($usuario, (int)$id);
        // Mismo mensaje exista o no, para no revelar borradores ni fichas
        if (!$puedeVerlo) {
            $this->error("Ese $tipo no existe.", 404);
        }
        $repo->guardar($tipo, $usuario->getId(), (int)$id);
        $this->json(['favorito' => true]);
    }

    private function listar(Usuario $usuario): never {
        $this->exigirMetodo('GET');
        $repo = new FavoritoRepository();
        $festivalIds = $repo->getIds('festival', $usuario->getId());
        // Si un festival vuelve a borrador deja de salir, pero no se pierde
        $festivales = array_filter(
            (new FestivalRepository())->getPublicados(),
            fn(Festival $f) => in_array($f->getId(), $festivalIds, true)
        );

        $artistaRepo = new ArtistaRepository();
        $actuacionRepo = new ActuacionRepository();
        $ahora = date('Y-m-d H:i');
        $artistas = array_map(function (int $id) use ($artistaRepo, $actuacionRepo, $ahora): array {
            $proximas = array_filter(
                $actuacionRepo->getPublicadasByArtista($id),
                fn(Actuacion $a) => $a->getFin() > $ahora
            );
            return [
                ...$artistaRepo->getById($id)->toArrayPublico(),
                'favorito' => true,
                'proximas' => array_map(fn(Actuacion $a) => $a->toArrayConFestival(), array_values($proximas)),
            ];
        }, $repo->getIds('artista', $usuario->getId()));
        usort($artistas, fn(array $a, array $b) => strcasecmp($a['nombre'], $b['nombre']));

        $this->json([
            'festivales' => array_map(fn(Festival $f) => [...$f->toArray(), 'favorito' => true], array_values($festivales)),
            'artistas' => $artistas,
        ]);
    }

    /** Los organizadores ven todas las fichas. Los demás, a quien toca en un festival publicado. */
    private function puedeVerArtista(Usuario $usuario, int $id): bool {
        if ((new ActuacionRepository())->getPublicadasByArtista($id)) {
            return true;
        }
        return ($usuario->getRol() === 'admin' || $this->esOrganizador($usuario))
            && (new ArtistaRepository())->getById($id) !== null;
    }
}
