<?php
declare(strict_types=1);

class HomeController {
    public function index(array $ctx = []): void {
        require __DIR__ . '/../../views/layout.php';
    }
}
