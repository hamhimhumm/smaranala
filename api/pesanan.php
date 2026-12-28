<?php
header('Content-Type: application/json');
function gagal($pesan) { http_response_code(422); exit(json_encode(['error' => $pesan])); }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') gagal('Metode tidak valid');
require '../config/koneksi.php';
$teks = fn($k, $n) => mb_substr(trim((string)($_POST[$k] ?? '')), 0, $n);
$nama = $teks('nama', 100); $wa = $teks('wa', 20);
$items = json_decode($_POST['items'] ?? '', true);
if ($nama === '' || !preg_match('/^(08|628)\d{8,12}$/', $wa) || !is_array($items) || !$items) gagal('Data belum lengkap');

$foto = [];
foreach (array_slice($_FILES['foto']['tmp_name'] ?? [], 0, 5) as $i => $tmp) {
  if ($_FILES['foto']['error'][$i] !== 0 || $_FILES['foto']['size'][$i] > 5000000) gagal('Foto gagal atau terlalu besar');
  $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png'][mime_content_type($tmp)] ?? gagal('Foto harus JPG atau PNG');
  $file = bin2hex(random_bytes(12)) . ".$ext";
  if (!move_uploaded_file($tmp, "../uploads/$file")) gagal('Foto tidak bisa disimpan');
  $foto[] = $file;
}
$db->begin_transaction();
$alamat = $teks('alamat', 255);
$db->execute_query('INSERT INTO pelanggan (nama, no_wa, alamat) VALUES (?,?,?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id), nama=VALUES(nama), alamat=VALUES(alamat)', [$nama, $wa, $alamat]);
$pelanggan = $db->insert_id;
$db->execute_query('INSERT INTO pesanan (pelanggan_id) VALUES (?)', [$pelanggan]);
$id = $db->insert_id;
$catatan = mb_substr("$nama; " . $teks('kirim', 40) . "; $alamat; " . $teks('catatan', 150), 0, 200);
$daftar = implode(',', $foto);
foreach ($items as $kode => $jumlah) {
  $p = $db->execute_query('SELECT id, harga FROM produk WHERE kode=? AND aktif=1', [$kode])->fetch_assoc();
  if (!$p || !is_int($jumlah) || $jumlah < 1 || $jumlah > 100) gagal('Produk atau jumlah tidak valid');
  $db->execute_query('INSERT INTO detail_pesanan (pesanan_id, produk_id, jumlah, harga_satuan, file_foto, catatan) VALUES (?,?,?,?,?,?)',
    [$id, $p['id'], $jumlah, $p['harga'], $daftar, $catatan]);
}
$db->commit();
echo json_encode(['id' => $id]);