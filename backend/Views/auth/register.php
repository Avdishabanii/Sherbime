<?php
$e = fn($v) => htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
$old = $_SESSION['old'] ?? [];
unset($_SESSION['old']);
?>
<!doctype html>
<html lang="sq">
<head>
  <meta charset="utf-8">
  <title>Regjistrohu</title>
  <meta name="viewport" content="width=device-width,initial-scale=1">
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
    <h1>Regjistrohu</h1>

    <?php if (!empty($_SESSION['flash_error'])): ?>
      <div class="flash"><?= $e($_SESSION['flash_error']); ?></div>
      <?php unset($_SESSION['flash_error']); ?>
    <?php endif; ?>
cd 
    <!-- ⬇⬇ the key line: force query-routing -->
    <form method="post" action="index.php?route=/register">
      <input type="hidden" name="csrf" value="<?= $e(Csrf::token()) ?>">

      <label>Emri</label>
      <input type="text" name="name" required autocomplete="name" value="<?= $e($old['name'] ?? '') ?>">

      <label>Email</label>
      <input type="email" name="email" required autocomplete="email" value="<?= $e($old['email'] ?? '') ?>">

      <label>Fjalëkalimi</label>
      <input type="password" name="password" required autocomplete="new-password">

      <label>Konfirmo fjalëkalimin</label>
      <input type="password" name="password_confirm" required autocomplete="new-password">

      <button class="btn" type="submit">Regjistrohu</button>
    </form>

    <p style="margin-top:1rem">Ke llogari?
      <a href="index.php?route=/login">Hyr</a>
    </p>
    <p><a href="index.php?route=/">Kthehu te Kreu</a></p>
  </div>
</body>
</html>
