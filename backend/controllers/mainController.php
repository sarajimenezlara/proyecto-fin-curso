<?php
require_once __DIR__ . '/../models/repositories/UsuarioRepository.php';

/**
 * Controlador base. Los demás heredan de él para responder siempre igual
 * (JSON con los datos, o JSON con un campo "error") y para comprobar permisos.
 */
class MainController {
    protected function json(mixed $datos, int $codigo = 200): never {
        http_response_code($codigo);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        exit();
    }

    protected function error(string $mensaje, int $codigo): never {
        $this->json(['error' => $mensaje], $codigo);
    }

    public function noEncontrado(): never {
        $this->error('Esa ruta no existe.', 404);
    }

    public function errorInterno(): never {
        $this->error('Ha ocurrido un error en el servidor.', 500);
    }

    protected function exigirMetodo(string $metodo): void {
        if ($_SERVER['REQUEST_METHOD'] !== $metodo) {
            header("Allow: $metodo");
            $this->error('Método no permitido.', 405);
        }
    }

    /**
     * Datos JSON que envía React. Exigir JSON protege también frente a
     * formularios de otras webs (CSRF), que no pueden enviar este tipo.
     */
    protected function cuerpo(): array {
        if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
            $this->error('Los datos tienen que enviarse en JSON.', 415);
        }
        $datos = json_decode(file_get_contents('php://input'), true);
        if (!is_array($datos)) {
            $this->error('Los datos no son válidos.', 400);
        }
        return $datos;
    }

    /** Texto de un campo sin espacios a los lados, o '' si falta o no es texto. */
    protected function texto(array $datos, string $campo): string {
        return is_string($datos[$campo] ?? null) ? trim($datos[$campo]) : '';
    }

    /**
     * Usuario con la sesión iniciada, o null. Se lee de la base de datos en
     * cada petición: si el administrador lo bloquea, deja de tener acceso ya.
     */
    protected function usuarioActual(): ?Usuario {
        if (!isset($_SESSION['usuario_id'])) {
            return null;
        }
        $usuario = (new UsuarioRepository())->getById($_SESSION['usuario_id']);
        if (!$usuario || !$usuario->isActivo()) {
            $_SESSION = [];
            return null;
        }
        return $usuario;
    }

    /** 401 si no ha iniciado sesión. */
    protected function exigirLogin(): Usuario {
        return $this->usuarioActual() ?? $this->error('Tienes que iniciar sesión.', 401);
    }

    /** 403 si su rol general no es el que hace falta. */
    protected function exigirRol(string $rol): Usuario {
        $usuario = $this->exigirLogin();
        if ($usuario->getRol() !== $rol) {
            $this->error('No tienes permiso para hacer esto.', 403);
        }
        return $usuario;
    }
}
