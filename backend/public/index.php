<?php
declare(strict_types=1);

/* --- Session hardening --- */
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_samesite', 'Strict');
session_start();

/* --- Security headers --- */
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');

/* --- App bootstrap --- */
require_once __DIR__ . '/../src/Db.php';
require_once __DIR__ . '/../src/Router.php';
require_once __DIR__ . '/../src/Helpers/Csrf.php';
require_once __DIR__ . '/../src/Helpers/Response.php';

$config = require __DIR__ . '/../config/config.php';
if (!defined('BASE_URL')) define('BASE_URL', rtrim($config['base-url'], '/'));

// Turn on query routing so /index.php?route=/login works even if mod_rewrite is off
if (!defined('USE_QUERY_ROUTING')) define('USE_QUERY_ROUTING', false);

// Tiny URL helper for views and redirects
if (!function_exists('url')) {
    function url(string $path = '/'): string {
        $base = rtrim(BASE_URL, '/');
        $p = '/' . ltrim($path, '/');
        if (USE_QUERY_ROUTING) {
            // e.g. http://localhost/Sherbime/public/index.php?route=/register
            return $base . '/index.php?route=' . rawurlencode($p);
        }
        // Pretty URL mode (when rewrite works)
        return $base . $p;
    }
}


/* --- Router --- */
$router = new Router(__DIR__ . '/../src/Controllers');

$router->get('/', ['HomeController', 'index']);

/* Auth */
$router->get('/login',    ['AuthController', 'showLogin']);
$router->post('/login',   ['AuthController', 'login']);
$router->get('/register', ['AuthController', 'showRegister']);
$router->post('/register',['AuthController', 'register']);
$router->post('/logout',  ['AuthController', 'logout']);
$router->get('/services',        ['ServiceController', 'index']);
$router->get('/services/create', ['ServiceController', 'create']);
$router->post('/services',       ['ServiceController', 'store']);
$router->get('/services/mine',   ['ServiceController', 'mine']);
$router->get('/services/{id}',   ['ServiceController', 'show']);
$router->get('/services/{id}/edit',   ['ServiceController','edit']);
$router->post('/services/{id}/update',['ServiceController','update']);
$router->post('/services/{id}/delete',['ServiceController','destroy']);

// CSRF
$router->get('/api/csrf-token', ['AuthController', 'apiCsrf']);


// Auth (JSON)
$router->post('/api/login',    ['AuthController','apiLogin']);
$router->post('/api/register', ['AuthController','apiRegister']);
$router->post('/api/logout',   ['AuthController','apiLogout']);


// Categories (JSON)
$router->get('/api/categories', ['ServiceController', 'apiCategories']);


// Services (JSON)
// --- JSON API: Services ---
$router->get ('/api/services',               ['ServiceController','apiList']);
$router->get ('/api/services/mine',          ['ServiceController','apiMine']);
$router->get ('/api/services/{id}',          ['ServiceController','apiShow']);
$router->post('/api/services',               ['ServiceController','apiCreate']);
$router->post('/api/services/{id}/update',   ['ServiceController','apiUpdate']);
$router->post('/api/services/{id}/delete',   ['ServiceController','apiDelete']);

// (already added earlier)
// $router->get('/api/categories', ['ServiceController','apiCategories']);



if (isset($_GET['_debug'])) {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $base = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? ''), '/');
    $path = '/' . ltrim(substr($uri, strlen($base)), '/');
    if (strlen($path) > 1) $path = rtrim($path, '/');
    header('Content-Type: text/plain');
    echo "method=$method\nuri=$uri\nbase=$base\npath=$path\n";
    exit;
}


/* Dispatch */
$router->dispatch();
