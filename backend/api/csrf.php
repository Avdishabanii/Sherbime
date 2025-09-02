<?php
declare(strict_types=1);

session_start();

$allowed = ['http://localhost:3000']; // adjust if needed
$origin  = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowed, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
    header('Access-Control-Allow-Methods: GET, OPTIONS');
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

// NOTE: this file is in backend/api/, so go up one level to /backend
require_once __DIR__ . '/../src/Helpers/Csrf.php';

// Return the key the frontend expects: { "token": "..." }
echo json_encode(['token' => Csrf::token()]);
