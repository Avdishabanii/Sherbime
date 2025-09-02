<?php
declare(strict_types=1);

require_once __DIR__ . '/../Db.php';
require_once __DIR__ . '/../Helpers/Csrf.php';
require_once __DIR__ . '/../Helpers/Response.php';
require_once __DIR__ . '/../Models/Service.php';
require_once __DIR__ . '/../Models/Category.php';

function _req_json_cached(): array {
    static $cache = null;
    if ($cache === null) {
        $raw = file_get_contents('php://input');
        $cache = $raw !== false ? (json_decode($raw, true) ?: []) : [];
    }
    return $cache;
}
function _csrf_from_request(): string {
    $hdr  = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $json = _req_json_cached();
    $post = $_POST['csrf'] ?? '';
    return $hdr ?: ($json['csrf'] ?? $post ?? '');
}
function _require_csrf_or_403(): void {
    $tok = _csrf_from_request();
    if (!Csrf::check($tok)) {
        http_response_code(403);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'error' => 'Invalid CSRF token']);
        exit;
    }
}


use Helpers\Response;

class ServiceController
{
    /* ---- Small helpers ---- */
    private function requireAuth(): array {
        $u = $_SESSION['user'] ?? null;
        if (!$u) Response::error('Unauthorized', 401);
        return $u;
    }
    private function requireCsrf(): void {
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!Csrf::check($token)) Response::error('Invalid CSRF token', 403);
    }

    /* ---- Categories ---- */
    public function apiCategories(array $ctx): void {
        try {
            Response::success(['categories' => Category::all()]);
        } catch (\Throwable) {
            Response::error('Server error', 500);
        }
    }

    /* ---- Public list & show ---- */
    public function apiList(array $ctx): void {
        try {
            $categoryId = isset($_GET['category_id']) ? (int)$_GET['category_id'] : null;
            $city  = trim((string)($_GET['city']  ?? ''));
            $q     = trim((string)($_GET['query'] ?? ''));
            $services = Service::search($categoryId, $city, $q);
            Response::success(['services' => $services]);
        } catch (\Throwable) {
            Response::error('Server error', 500);
        }
    }

    public function apiShow(array $ctx): void {
        $id = (int)($ctx['params']['id'] ?? 0);
        if ($id <= 0) Response::json(['success'=>false,'errors'=>['id'=>'Invalid id']], 400);

        try {
            $svc = Service::find($id);
            if (!$svc) Response::error('Not found', 404);
            Response::success(['service' => $svc]);
        } catch (\Throwable) {
            Response::error('Server error', 500);
        }
    }

    /* ---- Authenticated mutations ---- */
    public function apiMine(array $ctx): void {
        $u = $this->requireAuth();
        try {
            Response::success(['services' => Service::byProvider((int)$u['id'])]);
        } catch (\Throwable) {
            Response::error('Server error', 500);
        }
    }

    public function apiCreate(array $ctx): void {
        $u = $this->requireAuth();
        $this->requireCsrf();

        $d = json_decode(file_get_contents('php://input'), true) ?? [];
        $title       = trim((string)($d['title'] ?? ''));
        $description = trim((string)($d['description'] ?? ''));
        $city        = trim((string)($d['city'] ?? ''));
        $category_id = (int)($d['category_id'] ?? 0);
        $price_min   = isset($d['price_min']) && $d['price_min'] !== '' ? (float)$d['price_min'] : null;
        $price_max   = isset($d['price_max']) && $d['price_max'] !== '' ? (float)$d['price_max'] : null;

        $errors = [];
        if ($title === '')        $errors['title'] = 'Required';
        if ($description === '')  $errors['description'] = 'Required';
        if ($city === '')         $errors['city'] = 'Required';
        if ($category_id <= 0)    $errors['category_id'] = 'Required';
        if (strlen($title) > 200) $errors['title'] = 'Too long (max 200)';
        if (strlen($city) > 100)  $errors['city']  = 'Too long (max 100)';
        if ($price_min !== null && $price_min < 0) $errors['price_min'] = 'Must be ≥ 0';
        if ($price_max !== null && $price_max < 0) $errors['price_max'] = 'Must be ≥ 0';
        if ($price_min !== null && $price_max !== null && $price_max < $price_min) $errors['price_max'] = 'Must be ≥ price_min';
        if ($category_id > 0 && !Category::find($category_id)) $errors['category_id'] = 'Invalid category';

        if ($errors) Response::json(['success'=>false,'errors'=>$errors], 400);

        try {
            $id = Service::create([
                'provider_id' => (int)$u['id'],
                'category_id' => $category_id,
                'title'       => $title,
                'description' => $description,
                'city'        => $city,
                'price_min'   => $price_min,
                'price_max'   => $price_max,
                'is_active'   => 1,
            ]);
            Response::success(['id' => $id], 201);
        } catch (\Throwable) {
            Response::error('Server error', 500);
        }
    }

    public function apiUpdate(array $ctx): void {
        $u = $this->requireAuth();
        $this->requireCsrf();

        $id = (int)($ctx['params']['id'] ?? 0);
        if ($id <= 0) Response::json(['success'=>false,'errors'=>['id'=>'Invalid id']], 400);

        try {
            $svc = Service::find($id);
            if (!$svc) Response::error('Not found', 404);
            if ((int)$svc['provider_id'] !== (int)$u['id']) Response::error('Forbidden', 403);

            $d = json_decode(file_get_contents('php://input'), true) ?? [];
            $category_id = (int)($d['category_id'] ?? 0);
            $title       = trim((string)($d['title'] ?? ''));
            $description = trim((string)($d['description'] ?? ''));
            $city        = trim((string)($d['city'] ?? ''));
            $price_min   = isset($d['price_min']) && $d['price_min'] !== '' ? (float)$d['price_min'] : null;
            $price_max   = isset($d['price_max']) && $d['price_max'] !== '' ? (float)$d['price_max'] : null;

            $errors = [];
            if ($category_id <= 0) $errors['category_id'] = 'Required';
            if ($title === '')     $errors['title'] = 'Required';
            if ($description === '') $errors['description'] = 'Required';
            if ($city === '')      $errors['city'] = 'Required';
            if (strlen($title) > 200) $errors['title'] = 'Too long (max 200)';
            if (strlen($city) > 100)  $errors['city']  = 'Too long (max 100)';
            if ($price_min !== null && $price_min < 0) $errors['price_min'] = 'Must be ≥ 0';
            if ($price_max !== null && $price_max < 0) $errors['price_max'] = 'Must be ≥ 0';
            if ($price_min !== null && $price_max !== null && $price_max < $price_min) $errors['price_max'] = 'Must be ≥ price_min';
            if ($category_id > 0 && !Category::find($category_id)) $errors['category_id'] = 'Invalid category';

            if ($errors) Response::json(['success'=>false,'errors'=>$errors], 400);

            Service::update($id, [
                'category_id' => $category_id,
                'title'       => $title,
                'description' => $description,
                'city'        => $city,
                'price_min'   => $price_min,
                'price_max'   => $price_max,
            ]);

            Response::success();
        } catch (\Throwable) {
            Response::error('Server error', 500);
        }
    }

    public function apiDelete(array $ctx): void {
        $u = $this->requireAuth();
        $this->requireCsrf();

        $id = (int)($ctx['params']['id'] ?? 0);
        if ($id <= 0) Response::json(['success'=>false,'errors'=>['id'=>'Invalid id']], 400);

        try {
            $svc = Service::find($id);
            if (!$svc) Response::error('Not found', 404);
            if ((int)$svc['provider_id'] !== (int)$u['id']) Response::error('Forbidden', 403);

            Service::delete($id);
            Response::success();
        } catch (\Throwable) {
            Response::error('Server error', 500);
        }
    }
}