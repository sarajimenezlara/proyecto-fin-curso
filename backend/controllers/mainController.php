<?php
/**
 * Controlador base. Los demás heredan de él para responder siempre igual:
 * JSON con los datos, o JSON con un campo "error".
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
}
