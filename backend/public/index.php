<?php
/**
 * Entrada única de la API. Las rutas son /api/recurso/accion,
 * por ejemplo /api/auth/login
 */
ini_set('display_errors', '0'); // Los errores van al registro, no a la respuesta

require_once __DIR__ . '/../controllers/mainController.php';

// La cookie de sesión no se puede leer desde JavaScript ni enviar desde otras webs
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
    'secure' => !empty($_SERVER['HTTPS']),
]);
ini_set('session.use_strict_mode', '1');
session_start();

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
        case 'auth':
            require_once __DIR__ . '/../controllers/authController.php';
            $controller = new AuthController();
            break;
        case 'usuarios':
            require_once __DIR__ . '/../controllers/usuarioController.php';
            $controller = new UsuarioController();
            break;
        default:
            (new MainController())->noEncontrado();
    }
    $controller->run($action);
} catch (Throwable $e) {
    error_log((string)$e);
    (new MainController())->errorInterno();
}
