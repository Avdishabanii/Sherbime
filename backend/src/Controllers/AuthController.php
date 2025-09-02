<?php
declare(strict_types=1);

require_once __DIR__ . '/../Db.php';
require_once __DIR__ . '/../Helpers/Csrf.php';

class AuthController
{
    /* ---------- VIEWS ---------- */

    
   public function apiCsrf(array $ctx): void
{
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['token' => Csrf::token()]);
}


public function apiLogin(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $data = json_decode(file_get_contents('php://input'), true) ?? [];
    $email = trim($data['email'] ?? '');
    $password = (string)($data['password'] ?? '');
    if ($email === '' || $password === '') {
        http_response_code(400);
        echo json_encode(['success' => false, 'errors' => ['general' => 'Missing email or password']]);
        return;
    }
    $conn = Db::conn();
    $stmt = $conn->prepare("SELECT id,name,email,password_hash FROM users WHERE email=? LIMIT 1");
    $stmt?->bind_param("s",$email);
    $stmt?->execute();
    $user = $stmt?->get_result()->fetch_assoc();
    $stmt?->close();

    if (!$user || !password_verify($password, $user['password_hash'] ?? '')) {
        http_response_code(401);
        echo json_encode(['success' => false, 'errors' => ['general' => 'Invalid credentials']]);
        return;
    }
    session_regenerate_id(true);
    $_SESSION['user'] = ['id'=>(int)$user['id'], 'name'=>$user['name'], 'email'=>$user['email']];
    echo json_encode(['success'=>true, 'user'=>$_SESSION['user']]);
}

public function apiRegister(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $data = json_decode(file_get_contents('php://input'), true) ?? [];
    $name = trim($data['name'] ?? '');
    $email = trim($data['email'] ?? '');
    $password = (string)($data['password'] ?? '');
    if ($name==='' || $email==='' || $password==='') {
        http_response_code(400);
        echo json_encode(['success'=>false,'errors'=>['general'=>'Missing fields']]); return;
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['success'=>false,'errors'=>['email'=>'Invalid email']]); return;
    }
    $conn = Db::conn();
    $stmt = $conn->prepare("SELECT 1 FROM users WHERE email=? LIMIT 1");
    $stmt?->bind_param("s",$email); $stmt?->execute();
    if ($stmt?->get_result()->fetch_row()) {
        echo json_encode(['success'=>false,'errors'=>['email'=>'Email already registered']]); return;
    }
    $stmt?->close();
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users(name,email,password_hash,created_at,updated_at) VALUES(?,?,?,NOW(),NOW())");
    $stmt?->bind_param("sss",$name,$email,$hash); $stmt?->execute();
    $id = (int)$conn->insert_id; $stmt?->close();
    session_regenerate_id(true);
    $_SESSION['user'] = ['id'=>$id,'name'=>$name,'email'=>$email];
    echo json_encode(['success'=>true,'user'=>$_SESSION['user']]);
}

public function apiLogout(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time()-42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    echo json_encode(['success'=>true]);
}

    /* ---------- HELPERS ---------- */

    private function redirect(string $path): void {
    header('Location: index.php?route=' . rawurlencode('/' . ltrim($path, '/')));
    exit;
}
}
