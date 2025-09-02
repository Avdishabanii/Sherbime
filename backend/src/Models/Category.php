<?php
declare(strict_types=1);

require_once __DIR__ . '/../Db.php';

class Category {
    public static function all(): array {
        $conn = Db::conn();
        $res = $conn->query('SELECT id, name FROM service_categories ORDER BY name ASC');
        return $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
    }

    // Return type is nullable because it can be missing
    public static function find(int $id): ?array {
        $conn = Db::conn();
        $stmt = $conn->prepare('SELECT id, name FROM service_categories WHERE id=? LIMIT 1');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ?: null;
    }

    // Create or fetch by name (NO timestamps, matches your table)
    public static function firstOrCreateByName(string $name): int {
        $name = trim(preg_replace('~\s+~', ' ', $name));
        if ($name === '') return 0;

        $conn = Db::conn();

        // Try find existing
        $sel = $conn->prepare('SELECT id FROM service_categories WHERE name = ? LIMIT 1');
        $sel->bind_param('s', $name);
        $sel->execute();
        $res = $sel->get_result();
        if ($row = $res->fetch_assoc()) {
            return (int)$row['id'];
        }

        // Create new (only "name")
        $ins = $conn->prepare('INSERT INTO service_categories (name) VALUES (?)');
        $ins->bind_param('s', $name);
        if (!$ins->execute()) {
            // If UNIQUE violation due to collation/case, fetch again
            $sel->execute();
            if ($row = $sel->get_result()->fetch_assoc()) {
                return (int)$row['id'];
            }
            return 0; // or throw
        }
        return (int)$conn->insert_id;
    }

    
}
