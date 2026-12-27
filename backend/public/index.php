<?php
/**
 * Entrada única de la API. Las rutas son /api/recurso/accion,
 * por ejemplo /api/estado
 */
ini_set('display_errors', '0'); // Los errores van al registro, no a la respuesta

require_once __DIR__ . '/../controllers/mainController.php';

$ruta = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$partes = explode('/', trim($ruta, '/'));
$recurso = ($partes[0] === 'api') ? ($partes[1] ?? '') : '';
$action = $partes[2] ?? '';

try {
    switch ($recurso) {
        case 'estado':
            require_once __DIR__ . '/../controllers/estadoController.php';
            $controller = new EstadoController();
            break;
        default:
            (new MainController())->noEncontrado();
    }
    $controller->run($action);
} catch (Throwable $e) {
    error_log((string)$e);
    (new MainController())->errorInterno();
}
