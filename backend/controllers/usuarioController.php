<?php
require_once __DIR__ . '/mainController.php';

/** Gestión de cuentas. Solo para el administrador. */
class UsuarioController extends MainController {
    public function run(string $action): void {
        $admin = $this->exigirRol('admin');
        if ($action === '') {
            $this->listar();
        }
        if (ctype_digit($action)) {
            $this->cambiarActivo((int)$action, $admin);
        }
        $this->noEncontrado();
    }

    /** GET /api/usuarios */
    private function listar(): never {
        $this->exigirMetodo('GET');
        $usuarios = (new UsuarioRepository())->getTodos();
        $this->json(['usuarios' => array_map(fn(Usuario $u) => $u->toArray(), $usuarios)]);
    }

    /** PUT /api/usuarios/7 con {"activo": false} para bloquear la cuenta */
    private function cambiarActivo(int $id, Usuario $admin): never {
        $this->exigirMetodo('PUT');
        $activo = $this->cuerpo()['activo'] ?? null;
        if (!is_bool($activo)) {
            $this->error('Falta indicar si la cuenta está activa.', 422);
        }
        if ($id === $admin->getId()) {
            $this->error('No puedes bloquear tu propia cuenta.', 409);
        }
        $repo = new UsuarioRepository();
        if (!$repo->getById($id)) {
            $this->error('Ese usuario no existe.', 404);
        }
        $repo->cambiarActivo($id, $activo);
        $this->json(['usuario' => $repo->getById($id)->toArray()]);
    }
}
