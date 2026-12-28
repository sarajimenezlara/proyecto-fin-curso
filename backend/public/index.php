<?php
/**
 * Entrada única de la API. Las rutas son /api/recurso/accion/extra,
 * por ejemplo /api/auth/login o /api/festivales/3/escenarios
 */
ini_set('display_errors', '0'); // Los errores van al registro, no a la respuesta
date_default_timezone_set('Europe/Madrid');

require_once __DIR__ . '/../controllers/mainController.php';

// La cookie de sesión no se puede leer desde JavaScript ni enviar desde otras webs
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
    'secure' => !empty($_SERVER['HTTPS']),
]);
ini_set('session.use_strict_mode', '1');
// Segundos sin usar la web hasta que hay que volver a entrar. Por defecto son 24 minutos
ini_set('session.gc_maxlifetime', (string) (12 * 60 * 60));
session_start();

$ruta = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$partes = explode('/', trim($ruta, '/'));
$recurso = ($partes[0] === 'api') ? ($partes[1] ?? '') : '';
$action = $partes[2] ?? '';
$extra = $partes[3] ?? '';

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
        case 'festivales':
            require_once __DIR__ . '/../controllers/festivalController.php';
            $controller = new FestivalController();
            break;
        case 'escenarios':
            require_once __DIR__ . '/../controllers/escenarioController.php';
            $controller = new EscenarioController();
            break;
        case 'actuaciones':
            require_once __DIR__ . '/../controllers/actuacionController.php';
            $controller = new ActuacionController();
            break;
        case 'solicitudes':
            require_once __DIR__ . '/../controllers/solicitudController.php';
            $controller = new SolicitudController();
            break;
        case 'miembros':
            require_once __DIR__ . '/../controllers/miembroController.php';
            $controller = new MiembroController();
            break;
        case 'turnos':
            require_once __DIR__ . '/../controllers/turnoController.php';
            $controller = new TurnoController();
            break;
        case 'ruta':
            require_once __DIR__ . '/../controllers/rutaController.php';
            $controller = new RutaController();
            break;
        case 'favoritos':
            require_once __DIR__ . '/../controllers/favoritoController.php';
            $controller = new FavoritoController();
            break;
        case 'aforo':
            require_once __DIR__ . '/../controllers/aforoController.php';
            $controller = new AforoController();
            break;
        case 'ia':
            require_once __DIR__ . '/../controllers/iaController.php';
            $controller = new IaController();
            break;
        case 'artistas':
            require_once __DIR__ . '/../controllers/artistaController.php';
            $controller = new ArtistaController();
            break;
        default:
            (new MainController())->noEncontrado();
    }
    // Solo los festivales y los favoritos usan la tercera parte de la ruta
    if (count($partes) > 4 || ($extra !== '' && !in_array($recurso, ['festivales', 'favoritos'], true))) {
        $controller->noEncontrado();
    }
    $controller->run($action, $extra);
} catch (Throwable $e) {
    error_log((string)$e);
    (new MainController())->errorInterno();
}
