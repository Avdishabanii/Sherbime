<?php
declare(strict_types=1);

require_once __DIR__ . '/../Models/User.php';
require_once __DIR__ . '/../Helpers/Csrf.php';
require_once __DIR__ . '/../Helpers/Response.php';

use Helpers\Response;

class AuthController
{
    public function apiCsrf(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['token' => Csrf::token()]);
}
    public function apiLogin(array $ctx): void {

            $raw  = file_get_contents('php://input');
    $json = $raw !== false ? (json_decode($raw, true) ?: []) : [];
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($json['csrf'] ?? '');

    if (!Csrf::check($token)) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Invalid CSRF token']);
        return;
    }


        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $password = (string)($data['password'] ?? '');

        if ($email === '' || $password === '') {
            Response::error('Missing email or password', 400);
        }

        $user = User::findByEmail($email);
        if (!$user || !password_verify($password, $user['password_hash'] ?? '')) {
            Response::error('Invalid credentials', 401);
        }

        session_regenerate_id(true);
        $_SESSION['user'] = ['id' => (int)$user['id'], 'name' => $user['name'], 'email' => $user['email']];
        Response::success(['user' => $_SESSION['user']]);
    }

    public function apiRegister(array $ctx): void {

            $raw  = file_get_contents('php://input');
    $json = $raw !== false ? (json_decode($raw, true) ?: []) : [];
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($json['csrf'] ?? '');

    if (!Csrf::check($token)) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Invalid CSRF token']);
        return;
    }

        header('Content-Type: application/json; charset=utf-8');

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = trim((string)($data['name'] ?? ''));
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $password = (string)($data['password'] ?? '');

        $errors = [];
        if ($name === '')  $errors['name'] = 'Required';
        if ($email === '') $errors['email'] = 'Required';
        if ($password === '') $errors['password'] = 'Required';
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Invalid email';
        if ($name !== '' && strlen($name) > 100) $errors['name'] = 'Too long (max 100)';
        if ($password !== '' && strlen($password) < 8) $errors['password'] = 'Min 8 characters';
        if ($errors) Response::json(['success'=>false, 'errors'=>$errors], 400);

        if (User::existsByEmail($email)) {
            Response::json(['success'=>false, 'errors'=>['email'=>'Email already registered']], 409);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);
        $id = User::create($name, $email, $hash);

        session_regenerate_id(true);
        $_SESSION['user'] = ['id'=>$id,'name'=>$name,'email'=>$email];
        Response::success(['user' => $_SESSION['user']], 201);
    }

    public function apiLogout(array $ctx): void {
        // CSRF
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!Csrf::check($token)) {
            Response::error('Invalid CSRF token', 403);
        }

        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time()-42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
        }
        session_destroy();

        Response::success();
    }
}