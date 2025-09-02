<?php
declare(strict_types=1);

class Service
{

   public static function create(array $data): int {
        $conn = Db::conn();

        $sql = 'INSERT INTO services
                (provider_id, category_id, title, description, city, price_min, price_max, is_active, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())';

        $stmt = $conn->prepare($sql);

        $provider_id = (int)($data['provider_id'] ?? 0);
        $category_id = (int)($data['category_id'] ?? 0);
        $title       = (string)($data['title'] ?? '');
        $description = (string)($data['description'] ?? '');
        $city        = (string)($data['city'] ?? '');
        $price_min   = isset($data['price_min']) ? (float)$data['price_min'] : null;
        $price_max   = isset($data['price_max']) ? (float)$data['price_max'] : null;
        $is_active   = (int)($data['is_active'] ?? 1);

        // 8 params → 'iisssddi'
        $stmt->bind_param(
            'iisssddi',
            $provider_id, $category_id, $title, $description, $city, $price_min, $price_max, $is_active
        );

        $stmt->execute();
        return (int)$conn->insert_id;
    }





    public static function byProvider(int $userId): array {
        $conn = Db::conn();
        $stmt = $conn->prepare("SELECT s.*, c.name AS category
        FROM services s JOIN service_categories c ON c.id = s.category_id
        WHERE s.provider_id = ? ORDER BY s.created_at DESC");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }


    public static function search(?int $categoryId, string $city, string $q): array {
        $conn = Db::conn();
        $sql = "SELECT s.*, c.name AS category
                FROM services s JOIN service_categories c ON C.id = s.category_id
                WHERE s.is_active = 1";
        $types = ''; $params = [];


        if ($categoryId) { $sql.=" AND s.category_id=?"; $types.="i"; $params[]=$categoryId; }
        if ($city !== "") { $sql.=" AND s.city=?"; $types.="s"; $params[]=$city; }
        if ($q !== "") {
            $like = "%$q%";
            $sql.=" AND (s.title LIKE ? OR s.description LIKE ?)"; $types.="ss"; $params[]=$like; $params[]=$like;
        }
        $sql .= " ORDER BY s.created_at DESC LIMIT 50";
        $stmt = $conn->prepare($sql);
        if ($params) { $stmt->bind_param($types, ...$params); }
        $stmt->execute();
        return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }

    public static function find(int $id): ?array {
        $conn = DB::conn();
        $stmt = $conn->prepare("SELECT s.*, c.name AS category
        FROM services s JOIN service_categories c ON c.id = s.category_id
        WHERE s.id = ? LIMIT 1");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        return $row ?: null;
    }

    public static function update(int $id, array $data): void {
    $conn = Db::conn();
    $stmt = $conn->prepare(
        "UPDATE services
         SET category_id=?, title=?, description=?, city=?, price_min=?, price_max=?, updated_at=NOW()
         WHERE id=?"
    );
    $stmt->bind_param(
        "isssddi",
        $data['category_id'],
        $data['title'],
        $data['description'],
        $data['city'],
        $data['price_min'],
        $data['price_max'],
        $id
    );
    $stmt->execute();
}

public static function delete(int $id): void {
    $conn = Db::conn();
    $stmt = $conn->prepare("DELETE FROM services WHERE id=?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
}

}