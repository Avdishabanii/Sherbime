<?php
$U = fn(string $p='/') => function_exists('url') ? url($p) : rtrim(BASE_URL,'/').'/'.ltrim($p,'/');
$e = fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
?>
<!doctype html>
<html lang="sq">
<head>
  <meta charset="utf-8">
  <title>Hyr</title>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="preconnect" href="about:blank">
  <style>
    body{font-family:system-ui,Segoe UI,Roboto,Helvetica,Arial,sans-serif;margin:2rem}
    .wrap{max-width:520px;margin:0 auto}
    .flash{padding:.6rem .8rem;border-radius:10px;margin:.8rem 0;border:1px solid #fecaca;background:#fee2e2;color:#991b1b}
    label{display:block;margin:.6rem 0 .2rem}
    input{width:100%;padding:.55rem;border:1px solid #cbd5e1;border-radius:8px}
    .btn{margin-top:1rem;padding:.6rem .9rem;border-radius:8px;border:1px solid #2563eb;background:#2563eb;color:#fff}
    a{color:#2563eb;text-decoration:none}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Hyr</h1>
    <?php if(!empty($_SESSION['flash_error'])): ?>
      <div class="flash"><?= $e($_SESSION['flash_error']); unset($_SESSION['flash_error']); ?></div>
    <?php endif; ?>
    <form method="post" action="<?= $U('login') ?>">
      <input type="hidden" name="csrf" value="<?= Csrf::token() ?>">
      <label>Email</label>
      <input type="email" name="email" required autocomplete="username" />
      <label>Fjalëkalimi</label>
      <input type="password" name="password" required autocomplete="current-password" />
      <button class="btn" type="submit">Hyr</button>
    </form>
    <p style="margin-top:1rem">S’ke llogari? <a href="<?= $U('register') ?>">Regjistrohu</a></p>
    <p><a href="<?= $U('/') ?>">Kthehu te Kreu</a></p>
  </div>
</body>
</html>
