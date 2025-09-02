<?php  


class Router {
    private array $routes = ['GET' => [], 'POST' => []];

    private ?string $controllersDir;


    public function __construct(?string $controllersDir = null) {
        $this->controllersDir = $controllersDir;
    }
    

    public function get(string $path, callable|array $handler): void {
        $this->add('GET', $path, $handler);
    }

    public function post(string $path, callable|array $handler): void {
        $this->add('POST', $path, $handler);
    }

    private function add(string $method, string $path, callable|array $handler): void {
        [$regex, $params] = $this->compile($path);
        $this->routes[$method][] = [
            'path'    => $path,
            'regex'  => $regex,
            'params' => $params,
            'handler' => $handler,
        ];
    }

    


public function dispatch(): void {
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

    // Prefer query-routing first
    if (isset($_GET['route'])) {
        $path = '/' . ltrim((string)$_GET['route'], '/');
    } elseif (!empty($_SERVER['PATH_INFO'])) {       // /index.php/...
        $path = '/' . ltrim($_SERVER['PATH_INFO'], '/');
    } else {                                         // Pretty URL
        $uri  = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
        $base = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? ''), '/');
        $path = '/' . ltrim(substr($uri, strlen($base)), '/');
    }
    if (strlen($path) > 1) $path = rtrim($path, '/');

    foreach ($this->routes[$method] ?? [] as $route) {
        if (preg_match($route['regex'], $path, $m)) {
            array_shift($m);
            $params = [];
            foreach ($route['params'] as $i => $name) $params[$name] = $m[$i] ?? null;
            $handler = $this->resolve($route['handler']);
            $handler(['params' => $params, 'path' => $path, 'method' => $method]);
            return;
        }
    }

    http_response_code(404);
    echo '404 Not Found';
}

    private function compile(string $path): array {
        $names = [];
        $regex =  preg_replace_callback('#\{(\w+)\}#', function($m) use(&$names) {
            $names[] = $m[1];
            return '([^/]+)';
        }, $path);
        return['#^' . $regex . '$#', $names];
    }


    private function resolve(callable|array $handler): callable
    {
        if (is_array($handler)) {
            [$class, $method] = $handler;

            if ($this->controllersDir) {
                $file = rtrim($this->controllersDir, '/\\') . '/' . $class . '.php';
                if (is_file($file)) require_once $file;
            }
            $obj = new $class();
            return fn(array $ctx = []) => $obj->$method($ctx);
        }
        return $handler(...);
    }
}