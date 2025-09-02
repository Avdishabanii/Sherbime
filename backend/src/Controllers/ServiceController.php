<?php
declare(strict_types=1);

require_once __DIR__ . '/../Db.php';
require_once __DIR__ . '/../Helpers/Csrf.php';
require_once __DIR__ . '/../Models/Service.php';
require_once __DIR__ . '/../Models/Category.php';


class ServiceController {

private function requireAuthJson(): array {
    header('Content-Type: application/json; charset=utf-8');
    $u = $_SESSION['user'] ?? null;
    if (!$u) { http_response_code(401); echo json_encode(['error'=>'unauthorized']); exit; }
    return $u;
}

public function apiCategories(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['categories' => Category::all()]);
}

public function apiList(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    // frontend sends ?query=&category_id=&city=&price_min=&price_max=
    $categoryId = isset($_GET['category_id']) ? (int)$_GET['category_id'] : null;
    $city  = trim($_GET['city']  ?? '');
    $q     = trim($_GET['query'] ?? '');
    $services = Service::search($categoryId, $city, $q);
    echo json_encode(['services' => $services]);
}

public function apiMine(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $u = $this->requireAuthJson();
    echo json_encode(['services' => Service::byProvider((int)$u['id'])]);
}

public function apiShow(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $id = (int)($ctx['params']['id'] ?? 0);
    $svc = $id > 0 ? Service::find($id) : null;
    if (!$svc) { http_response_code(404); echo json_encode(['error'=>'not_found']); return; }
    echo json_encode(['service' => $svc]);
}

public function apiCreate(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $u = $this->requireAuthJson();
    $data = json_decode(file_get_contents('php://input'), true) ?? [];

    foreach (['title','description','city','category_id'] as $f) {
        if (!isset($data[$f]) || trim((string)$data[$f])==='') {
            http_response_code(400);
            echo json_encode(['success'=>false,'errors'=>[$f=>'Required']]);
            return;
        }
    }
    if (isset($data['price_min'],$data['price_max']) && $data['price_max'] < $data['price_min']) {
        echo json_encode(['success'=>false,'errors'=>['price_max'=>'Must be ≥ price_min']]);
        return;
    }

    $data['provider_id'] = (int)$u['id'];
    $data['is_active']   = 1;
    Service::create($data);
    echo json_encode(['success'=>true]);
}

public function apiUpdate(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $u = $this->requireAuthJson();
    $id  = (int)($ctx['params']['id'] ?? 0);
    $svc = Service::find($id);
    if (!$svc || (int)$svc['provider_id'] !== (int)$u['id']) {
        http_response_code(403); echo json_encode(['error'=>'forbidden']); return;
    }

    $data = json_decode(file_get_contents('php://input'), true) ?? [];
    Service::update($id, [
        'category_id' => (int)($data['category_id'] ?? 0),
        'title'       => trim($data['title'] ?? ''),
        'description' => trim($data['description'] ?? ''),
        'city'        => trim($data['city'] ?? ''),
        'price_min'   => $data['price_min'] !== '' ? (float)$data['price_min'] : null,
        'price_max'   => $data['price_max'] !== '' ? (float)$data['price_max'] : null,
    ]);
    echo json_encode(['success'=>true]);
}

public function apiDelete(array $ctx): void {
    header('Content-Type: application/json; charset=utf-8');
    $u = $this->requireAuthJson();
    $id  = (int)($ctx['params']['id'] ?? 0);
    $svc = Service::find($id);
    if (!$svc || (int)$svc['provider_id'] !== (int)$u['id']) {
        http_response_code(403); echo json_encode(['error'=>'forbidden']); return;
    }
    Service::delete($id);
    echo json_encode(['success'=>true]);
}



private function redirect(string $path): void {
    header('Location: index.php?route=' . rawurlencode('/' . ltrim($path, '/')));
    exit;
}
}