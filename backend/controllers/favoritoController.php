<?php
require_once __DIR__ . '/mainController.php';

/** La ruta de cada persona: las actuaciones que quiere ver. */
class FavoritoController extends MainController {
    /**
     * /api/favoritos      GET mi ruta
     * /api/favoritos/7    PUT guardar la actuación 7, DELETE quitarla
     */
    public function run(string $action): void {
        $usuario = $this->exigirLogin();
        if ($action === '') {
            $this->miRuta($usuario);
        }
        if (!ctype_digit($action)) {
            $this->noEncontrado();
        }
        if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
            (new FavoritoRepository())->borrar($usuario->getId(), (int)$action);
            $this->json(['borrado' => true]);
        }
        $this->guardar($usuario, (int)$action);
    }

    private function miRuta(Usuario $usuario): never {
        $this->exigirMetodo('GET');
        $ruta = (new ActuacionRepository())->getFavoritas($usuario->getId());
        $this->json(['ruta' => array_map(fn(Actuacion $a) => [
            ...$a->toArrayConFestival(),
            'terminada' => $a->getFin() < date('Y-m-d H:i'),
            'coincide_con' => $this->coincidencias($a, $ruta),
        ], $ruta)]);
    }

    private function guardar(Usuario $usuario, int $id): never {
        $this->exigirMetodo('PUT');
        $repo = new ActuacionRepository();
        $actuacion = $repo->getById($id);
        $festival = $actuacion ? (new FestivalRepository())->getById($actuacion->getFestivalId()) : null;
        // Mismo mensaje si es de un borrador, para no revelar que existe
        if (!$festival?->isPublicado()) {
            $this->error('Esa actuación no existe.', 404);
        }
        (new FavoritoRepository())->guardar($usuario->getId(), $id);
        // Se guarda aunque coincida con otra: cada cual decide si va a media
        $this->json(['coincide_con' => $this->coincidencias($actuacion, $repo->getFavoritas($usuario->getId()))]);
    }

    /**
     * Las de la ruta que coinciden en hora con esta, listas para enseñar.
     * @param Actuacion[] $ruta
     * @return string[]
     */
    private function coincidencias(Actuacion $actuacion, array $ruta): array {
        $coinciden = array_filter(
            $ruta,
            fn(Actuacion $otra) => $otra->getId() !== $actuacion->getId() && $otra->seSolapaCon($actuacion)
        );
        return array_values(array_map(function (Actuacion $otra) use ($actuacion): string {
            $donde = $otra->getFestivalId() === $actuacion->getFestivalId() ? '' : ", en {$otra->getFestival()}";
            return "{$otra->getArtista()} ({$otra->getHoras()}$donde)";
        }, $coinciden));
    }
}
