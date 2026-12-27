<?php
require_once __DIR__ . '/mainController.php';
require_once __DIR__ . '/../models/repositories/MiembroRepository.php';

/** Registro, inicio y cierre de sesión. */
class AuthController extends MainController {
    public function run(string $action): void {
        switch ($action) {
            case 'login':
                $this->login();
                break;
            case 'registro':
                $this->registro();
                break;
            case 'logout':
                $this->logout();
                break;
            case 'yo':
                $this->yo();
                break;
            default:
                $this->noEncontrado();
        }
    }

    private function login(): never {
        $this->exigirMetodo('POST');
        $datos = $this->cuerpo();
        $password = is_string($datos['password'] ?? null) ? $datos['password'] : '';

        $usuario = (new UsuarioRepository())->getByEmail($this->texto($datos, 'email'));
        // Mismo mensaje en los dos casos, para no revelar qué correos existen
        if (!$usuario || !password_verify($password, $usuario->getPasswordHash())) {
            $this->error('Correo o contraseña incorrectos.', 401);
        }
        if (!$usuario->isActivo()) {
            $this->error('Tu cuenta está bloqueada. Contacta con el administrador.', 403);
        }
        $this->iniciarSesion($usuario);
    }

    private function registro(): never {
        $this->exigirMetodo('POST');
        $datos = $this->cuerpo();
        $nombre = $this->texto($datos, 'nombre');
        $email = mb_strtolower($this->texto($datos, 'email'));
        $password = is_string($datos['password'] ?? null) ? $datos['password'] : '';
        $rol = $this->texto($datos, 'rol');

        if ($nombre === '' || mb_strlen($nombre) > 100) {
            $this->error('Escribe un nombre de hasta 100 caracteres.', 422);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
            $this->error('El correo no es válido.', 422);
        }
        // password_hash() solo tiene en cuenta los primeros 72 bytes
        if (mb_strlen($password) < 8 || strlen($password) > 72) {
            $this->error('La contraseña tiene que tener entre 8 y 72 caracteres.', 422);
        }
        // Nadie puede registrarse como administrador
        if (!in_array($rol, ['usuario', 'artista'], true)) {
            $this->error('El tipo de cuenta no es válido.', 422);
        }

        $repo = new UsuarioRepository();
        $id = $repo->crear($nombre, $email, $password, $rol);
        if ($id === null) {
            $this->error('Ya hay una cuenta con ese correo.', 409);
        }
        $this->iniciarSesion($repo->getById($id), 201);
    }

    private function logout(): never {
        $this->exigirMetodo('POST');
        $_SESSION = [];
        session_destroy();
        $this->json(['usuario' => null]);
    }

    /** Quién soy: React lo pregunta al cargar la página. */
    private function yo(): never {
        $this->exigirMetodo('GET');
        $usuario = $this->usuarioActual();
        $this->json(['usuario' => $usuario ? $this->conParticipaciones($usuario) : null]);
    }

    private function iniciarSesion(Usuario $usuario, int $codigo = 200): never {
        // Identificador nuevo para que no sirva uno robado antes del login
        session_regenerate_id(true);
        $_SESSION['usuario_id'] = $usuario->getId();
        $this->json(['usuario' => $this->conParticipaciones($usuario)], $codigo);
    }

    private function conParticipaciones(Usuario $usuario): array {
        $participaciones = (new MiembroRepository())->getParticipaciones($usuario->getId());
        return [...$usuario->toArray(), 'participaciones' => $participaciones];
    }
}
