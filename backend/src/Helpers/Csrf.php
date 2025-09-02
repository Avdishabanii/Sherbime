<?php
declare(strict_types=1);


final class Csrf
{
    private const KEY = 'csrf_token';
    private const TIME_KEY = 'csrf_token_time';
    private const LIFETIME = 900; // 15 minutes

    public static function token(): string {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        if (!isset($_SESSION[self::KEY]) || time() - ($_SESSION[self::TIME_KEY] ?? 0) > self::LIFETIME) {
            $_SESSION[self::KEY] = bin2hex(random_bytes(32));
            $_SESSION[self::TIME_KEY] = time();
        }
        return $_SESSION[self::KEY];
    }

    public static function check(?string $token): bool {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        $have = $_SESSION[self::KEY] ?? '';
        return is_string($token) && $token !== '' && hash_equals($have, $token);
    }

    public static function rotate(): string {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        $_SESSION[self::KEY] = bin2hex(random_bytes(32));
        $_SESSION[self::TIME_KEY] = time();
        return $_SESSION[self::KEY];
    }
}

