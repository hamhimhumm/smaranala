<?php
header('Content-Type: application/json');
require '../config/koneksi.php';
$harga = [];
foreach ($db->query('SELECT kode, harga FROM produk WHERE aktif=1 AND kode IS NOT NULL') as $p) $harga[$p['kode']] = (int)$p['harga'];
echo json_encode($harga);