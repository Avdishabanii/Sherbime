<?php
declare(strict_types=1);

final class Csrf
{
    private const KEY = 'csrf_token';

    // Ensure a token exists and return it
    public static function token(): string
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        if (!isset($_SESSION[self::KEY]) || !is_string($_SESSION[self::KEY])) {
            $_SESSION[self::KEY] = bin2hex(random_bytes(32));
        }
        return $_SESSION[self::KEY];
    }

    // Validate a provided token
    public static function check(?string $token): bool
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        $have = $_SESSION[self::KEY] ?? '';
        return is_string($token) && $token !== '' && is_string($have) && hash_equals($have, $token);
    }

    // Optional helpers (handy for server-rendered forms)
    public static function field(): string
    {
        $t = self::token();
        return '<input type="hidden" name="csrf" value="' . htmlspecialchars($t, ENT_QUOTES, 'UTF-8') . '">';
    }

    public static function rotate(): string
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        $_SESSION[self::KEY] = bin2hex(random_bytes(32));
        return $_SESSION[self::KEY];
    }
}
