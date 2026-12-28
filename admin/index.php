<?php
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Strict']);
require '../config/koneksi.php';
$e = fn($s) => htmlspecialchars((string)$s);
$token = $_SESSION['token'] ??= bin2hex(random_bytes(16));
$baru = !$db->query('SELECT 1 FROM admin LIMIT 1')->num_rows;
$lokal = in_array($_SERVER['REMOTE_ADDR'], ['127.0.0.1', '::1']);
$pesan = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  if (!hash_equals($token, $_POST['token'] ?? '')) exit('Sesi tidak valid');
  if (isset($_POST['keluar'])) { session_destroy(); header('Location: ./'); exit; }
  if (isset($_POST['username'])) {
    $u = $_POST['username']; $pw = $_POST['password'] ?? '';
    if ($baru && $lokal && strlen($pw) >= 8)
      $db->execute_query('INSERT INTO admin (username, password_hash) VALUES (?,?)', [$u, password_hash($pw, PASSWORD_DEFAULT)]);
    $a = $db->execute_query('SELECT password_hash FROM admin WHERE username=?', [$u])->fetch_assoc();
    if ($a && password_verify($pw, $a['password_hash'])) { session_regenerate_id(true); $_SESSION['admin'] = true; header('Location: ./'); exit; }
    sleep(2); $pesan = 'Login gagal (password minimal 8 karakter).';
  } elseif (!empty($_SESSION['admin'])) {
    $db->execute_query('UPDATE pesanan SET status=? WHERE id=?', [$_POST['status'], (int)$_POST['id']]);
    header('Location: ./'); exit;
  }
}
if (!empty($_SESSION['admin']) && isset($_GET['foto'])) {
  $f = '../uploads/' . basename($_GET['foto']);
  if (!preg_match('/\.(jpg|png)$/', $f) || !is_file($f)) exit(http_response_code(404));
  header('Content-Type: ' . mime_content_type($f)); readfile($f); exit;
}
?><!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin Smaranala</title>
<style>body{font:16px sans-serif;margin:20px;color:#123f6b}table{border-collapse:collapse}td,th{border:1px solid #a9d6ea;padding:8px;vertical-align:top}</style>
<?php if (empty($_SESSION['admin'])): ?>
<h1><?= $baru ? 'Buat akun admin' : 'Login admin' ?></h1><p><?= $e($pesan) ?></p>
<form method="post"><input type="hidden" name="token" value="<?= $token ?>"><input name="username" placeholder="Username" required> <input name="password" type="password" placeholder="Password" required> <button>Masuk</button></form>
<?php else: ?>
<h1>Pesanan</h1>
<form method="post"><input type="hidden" name="token" value="<?= $token ?>"><button name="keluar" value="1">Logout</button></form>
<?php $r2 = $db->query("SELECT COUNT(DISTINCT o.id) n, COALESCE(SUM(d.jumlah*d.harga_satuan),0) t FROM pesanan o JOIN detail_pesanan d ON d.pesanan_id=o.id WHERE o.status='selesai'")->fetch_assoc(); ?>
<p>Penjualan selesai: <b><?= $r2['n'] ?> pesanan, Rp<?= number_format($r2['t'], 0, ',', '.') ?></b></p>
<p><input id="cari" placeholder="Cari nama, nomor, barang"> <select id="saring"><option value="">Semua status</option><option>baru</option><option>diproses</option><option>selesai</option><option>batal</option></select></p>
<div style="overflow-x:auto"><table><tr><th>No<th>Pelanggan<th>Barang<th>Catatan<th>Foto<th>Status</tr>
<?php foreach ($db->query("SELECT o.id, o.status, c.no_wa, MAX(d.catatan) catatan, MAX(d.file_foto) foto, GROUP_CONCAT(CONCAT(p.nama,' x',d.jumlah) SEPARATOR ', ') barang, SUM(d.jumlah*d.harga_satuan) total FROM pesanan o JOIN pelanggan c ON c.id=o.pelanggan_id JOIN detail_pesanan d ON d.pesanan_id=o.id JOIN produk p ON p.id=d.produk_id GROUP BY o.id, o.status, c.no_wa ORDER BY o.id DESC") as $r): ?>
<tr><td><?= $r['id'] ?><td><?= $e($r['no_wa']) ?><td><?= $e($r['barang']) ?><br>Rp<?= number_format($r['total'], 0, ',', '.') ?><td><?= $e($r['catatan']) ?>
<td><?php foreach (array_filter(explode(',', (string)$r['foto'])) as $i => $f): ?><a href="?foto=<?= $e($f) ?>" target="_blank">Foto <?= $i + 1 ?></a> <?php endforeach ?>
<td><form method="post"><input type="hidden" name="token" value="<?= $token ?>"><input type="hidden" name="id" value="<?= $r['id'] ?>"><select name="status"><?php foreach (['baru','diproses','selesai','batal'] as $s): ?><option <?= $s === $r['status'] ? 'selected' : '' ?>><?= $s ?></option><?php endforeach ?></select> <button>Simpan</button></form></tr>
<?php endforeach ?></table></div>
<script>
const saringBaris = () => {
  const q = cari.value.toLowerCase();
  document.querySelectorAll("table tr").forEach((tr, i) => {
    if (i) tr.hidden = ![...tr.cells].slice(0, 5).map((c) => c.textContent).join(" ").toLowerCase().includes(q) || (saring.value && tr.querySelector('[name="status"]').value !== saring.value);
  });
};
cari.oninput = saring.onchange = saringBaris;
</script>
<?php endif ?>