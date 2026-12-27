<?php
require_once __DIR__ . '/mainController.php';
require_once __DIR__ . '/../models/repositories/ArtistaRepository.php';

/**
 * Fichas de artistas. Las ven los organizadores y el administrador;
 * cada artista con cuenta ve y cambia la suya.
 */
class ArtistaController extends MainController {
    /**
     * /api/artistas            GET lista, POST crear
     * /api/artistas/generos    GET géneros que se pueden elegir
     * /api/artistas/mia        GET mi ficha
     * /api/artistas/4          PUT cambiar
     */
    public function run(string $action): void {
        $usuario = $this->exigirLogin();
        switch ($action) {
            case '':
                $_SERVER['REQUEST_METHOD'] === 'POST' ? $this->crear($usuario) : $this->listar($usuario);
                break;
            case 'generos':
                $this->exigirMetodo('GET');
                $this->json(['generos' => (new ArtistaRepository())->getGeneros()]);
                break;
            case 'mia':
                $this->mia($usuario);
                break;
            default:
                ctype_digit($action) ? $this->actualizar((int)$action, $usuario) : $this->noEncontrado();
        }
    }

    private function listar(Usuario $usuario): never {
        $this->exigirMetodo('GET');
        $this->exigirOrganizador($usuario);
        $artistas = (new ArtistaRepository())->getTodos();
        $this->json(['artistas' => array_map(fn(Artista $a) => $this->conPermiso($a, $usuario), $artistas)]);
    }

    private function mia(Usuario $usuario): never {
        $this->exigirMetodo('GET');
        $artista = (new ArtistaRepository())->getByUsuario($usuario->getId());
        if (!$artista) {
            $this->error('Tu cuenta no tiene ficha de artista.', 404);
        }
        $this->json(['artista' => $this->conPermiso($artista, $usuario)]);
    }

    /** Un organizador añade un artista que no tiene cuenta. */
    private function crear(Usuario $usuario): never {
        $this->exigirOrganizador($usuario);
        $repo = new ArtistaRepository();
        $id = $repo->guardar(null, $this->datosArtista());
        $this->json(['artista' => $this->conPermiso($repo->getById($id), $usuario)], 201);
    }

    private function actualizar(int $id, Usuario $usuario): never {
        $this->exigirMetodo('PUT');
        $repo = new ArtistaRepository();
        $artista = $repo->getById($id);
        if (!$artista) {
            $this->error('Ese artista no existe.', 404);
        }
        if (!$this->puedeEditar($artista, $usuario)) {
            $this->error('No tienes permiso para hacer esto.', 403);
        }
        $repo->guardar($id, $this->datosArtista());
        $this->json(['artista' => $this->conPermiso($repo->getById($id), $usuario)]);
    }

    private function exigirOrganizador(Usuario $usuario): void {
        if ($usuario->getRol() !== 'admin' && !$this->esOrganizador($usuario)) {
            $this->error('No tienes permiso para hacer esto.', 403);
        }
    }

    /** Si el artista tiene cuenta, la ficha es suya. Si no, la llevan los organizadores. */
    private function puedeEditar(Artista $artista, Usuario $usuario): bool {
        if ($usuario->getRol() === 'admin') {
            return true;
        }
        return $artista->getUsuarioId() !== null
            ? $artista->getUsuarioId() === $usuario->getId()
            : $this->esOrganizador($usuario);
    }

    private function conPermiso(Artista $artista, Usuario $usuario): array {
        return [...$artista->toArray(), 'puede_editar' => $this->puedeEditar($artista, $usuario)];
    }

    private function datosArtista(): array {
        $datos = $this->cuerpo();
        $minutos = $datos['minutos_montaje'] ?? null;
        if (!is_int($minutos) || $minutos < 0 || $minutos > 240) {
            $this->error('El montaje tiene que durar entre 0 y 240 minutos.', 422);
        }
        $generos = $datos['generos'] ?? null;
        $validos = array_column((new ArtistaRepository())->getGeneros(), 'id');
        if (!is_array($generos)) {
            $this->error('Los géneros no son válidos.', 422);
        }
        foreach ($generos as $genero) {
            if (!in_array($genero, $validos, true)) {
                $this->error('Los géneros no son válidos.', 422);
            }
        }
        return [
            'nombre' => $this->textoObligatorio($datos, 'nombre', 'el nombre', 120),
            'descripcion' => $this->textoLargo($datos, 'descripcion', 'La descripción'),
            'necesidades_tecnicas' => $this->textoLargo($datos, 'necesidades_tecnicas', 'La lista de necesidades técnicas'),
            'minutos_montaje' => $minutos,
            'generos' => array_unique($generos),
        ];
    }
}
