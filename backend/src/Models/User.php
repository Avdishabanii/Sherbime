<?php
declare(strict_types=1);

require_once __DIR__ . '/../Db.php';

class User {
    public static function findByEmail(string $email): ?array {
        $conn = Db::conn();
        $stmt = $conn->prepare("SELECT id, name, email, password_hash FROM users WHERE email=? LIMIT 1");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ?: null;
    }

    public static function findById(int $id): ?array {
        $conn = Db::conn();
        $stmt = $conn->prepare("SELECT id, name, email FROM users WHERE id=? LIMIT 1");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ?: null;
    }

    public static function existsByEmail(string $email): bool {
        $conn = Db::conn();
        $stmt = $conn->prepare("SELECT 1 FROM users WHERE email=? LIMIT 1");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        return (bool) $stmt->get_result()->fetch_row();
    }

    public static function create(string $name, string $email, string $passwordHash): int {
        $conn = Db::conn();
        $stmt = $conn->prepare("INSERT INTO users (name, email, password_hash, created_at, updated_at)
                                VALUES (?, ?, ?, NOW(), NOW())");
        $stmt->bind_param("sss", $name, $email, $passwordHash);
        $stmt->execute();
        return (int)$conn->insert_id;
    }
}
