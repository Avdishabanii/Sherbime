<?php
namespace Helpers;

class Response {
    public static function json(array $data, int $code = 200): void {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        if ($json === false) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'JSON encoding failed']);
        } else {
            echo $json;
        }
        exit;
    }

    public static function success(array $data = [], int $code = 200): void {
        self::json(['success' => true] + $data, $code);
    }

    public static function error(string $message, int $code = 400, array $fields = []): void {
        self::json(['success' => false, 'error' => $message, 'fields' => $fields], $code);
    }
}
