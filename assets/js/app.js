
const P = [
  ["Ganci Rectangle", 5000, "4,5 x 5 cm, sudah include cetak foto", "foto-5", "rectangle"],
  ["Ganci Photostrip", 6000, "2,9 x 6,3 cm, sudah include cetak foto", "foto-6", "photostrip"],
  ["Paket 1: Lonceng", 8000, "Ganci, cetak foto, dan lonceng", "foto-7", "paket-lonceng"],
  ["Paket 2: Macrame", 12000, "Ganci, cetak foto, dan macrame", "foto-1", "paket-macrame"],
  ["Paket 3: Mini album", 20000, "Ganci mini album dan cetak foto", "foto-8", "paket-album"],
  ["Ganci tanpa cetak", 3000, "Satuan", "", "ganci-polos"],
  ["Mini album tanpa cetak", 10000, "Satuan", "", "album-polos"],
  ["Lonceng saja", 2000, "Satuan", "", "lonceng"],
  ["Macrame saja", 6000, "Satuan", "", "macrame"],
  ["Frame Kecil", 5000, "Frame kecil, sudah include cetak foto", "", "frame-kecil"],
  ["Frame Photostrip", 6000, "Frame photostrip, sudah include cetak foto", "", "frame-photostrip"],
];
const $ = (id) => document.getElementById(id);
const rp = (n) => "Rp" + n.toLocaleString("id-ID");
const Q = Object.fromEntries(P.map((p) => [p[4], p]));
const nilai = (id) => $(id)?.value.trim() || "";

let K = {};
try {
  const lama = JSON.parse(localStorage.getItem("keranjang")) || {};
  for (const i in lama) if (Q[i] && lama[i] > 0) K[i] = lama[i];
} catch (e) {}

function tampilProduk() {
  $("produk").innerHTML = P.map(([n, h, d, g, i]) => {
  const foto = g ? `<img src="assets/img/${g}.jpg" alt="${n}">` : `<div class="tanpa-foto" aria-hidden="true">🔑</div>`;
  return `<article class="item" data-t="${(n + " " + d).toLowerCase()}">${foto}<h3>${n}</h3><p>${d}</p><b>${rp(h)}</b>
    <button type="button" class="btn add" data-i="${i}">Tambah ke keranjang</button></article>`;
  }).join("");
}

function gambar() {
  const ids = Object.keys(K);
  const total = ids.reduce((t, i) => t + Q[i][1] * K[i], 0);
  const jumlah = ids.reduce((t, i) => t + K[i], 0);
  const baris = ids.map((i) => {
    const [n, h, , g] = Q[i];
    const foto = g ? `<img src="assets/img/${g}.jpg" alt="">` : "";
    return `<div class="baris">${foto}<div>${n}<br>${rp(h * K[i])}</div>
      <button type="button" data-i="${i}" data-d="-1" aria-label="Kurangi">−</button><span>${K[i]}</span>
      <button type="button" data-i="${i}" data-d="1" aria-label="Tambah">+</button>
      <button type="button" data-hapus="${i}" aria-label="Hapus ${n}">🗑</button></div>`;
  });
  $("jml").textContent = jumlah;
  $("total").textContent = "Total: " + rp(total);
  $("isi").textContent = ids.map((i) => `${Q[i][0]} x${K[i]}`).join(", ") || "Keranjang masih kosong.";
  if ($("laci-isi")) {
    $("laci-isi").innerHTML = baris.join("") ? baris.join("") + '<button type="button" data-hapus="semua">Kosongkan keranjang</button>' : "<p>Keranjang masih kosong.</p>";
    $("laci-total").textContent = "Total: " + rp(total);
    $("lanjut").textContent = jumlah ? "Lanjut pesan" : "Lihat produk";
  }
  if ($("l-lonceng")) $("l-lonceng").hidden = !(K["paket-lonceng"] || K.lonceng);
  if ($("l-macrame")) $("l-macrame").hidden = !(K["paket-macrame"] || K.macrame);
  try {
    localStorage.setItem("keranjang", JSON.stringify(K));
  } catch (e) {}
}

function jarakMenu() {
  return document.querySelector("nav").offsetHeight + 16;
}
function geser(id) {
  const el = $(id);
  window.lenis ? window.lenis.scrollTo(el, { offset: -jarakMenu() }) : el.scrollIntoView();
}

function terbang(tombol) {
  const foto = tombol.closest(".item").querySelector("img");
  const keranjang = document.querySelector("nav .cart");
  if (!foto || !foto.animate) return;
  const a = foto.getBoundingClientRect();
  const b = keranjang.getBoundingClientRect();
  const salinan = foto.cloneNode();
  salinan.style.cssText = `position:fixed;z-index:20;pointer-events:none;border-radius:50%;object-fit:cover;
    width:80px;height:80px;left:${a.left + a.width / 2 - 40}px;top:${a.top + a.height / 2 - 40}px`;
  document.body.append(salinan);
  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = b.top + b.height / 2 - a.top - a.height / 2;
  salinan.animate(
    [{ transform: "none" }, { transform: `translate(${x}px, ${y}px) scale(0.2) rotate(360deg)` }],
    { duration: 800, easing: "ease-in-out" },
  ).onfinish = () => salinan.remove();
}

let waktu;
function beriTahu(pesan) {
  if (!$("toast")) return;
  $("toast").textContent = pesan;
  $("toast").className = "tampil";
  clearTimeout(waktu);
  waktu = setTimeout(() => ($("toast").className = ""), 2000);
}

document.addEventListener("click", (e) => {
  const h = e.target.closest("button[data-hapus]");
  if (h) {
    if (h.dataset.hapus === "semua") K = {};
    else delete K[h.dataset.hapus];
    return gambar();
  }
  const t = e.target.closest("button[data-i]");
  if (!t) return;
  const i = t.dataset.i;
  K[i] = (K[i] || 0) + Number(t.dataset.d || 1);
  if (K[i] < 1) delete K[i];
  if (t.classList.contains("add")) {
    terbang(t);
    beriTahu(`${Q[i][0]} ditambahkan`);
  }
  gambar();
});

const laci = $("laci");
if (laci) {
  document.querySelector("nav .cart").onclick = () => {
    laci.showModal();
    window.lenis?.stop();
  };
  laci.onclose = () => window.lenis?.start();
  laci.onclick = (e) => {
    const r = laci.getBoundingClientRect();
    const diLuar = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (e.target === laci && diLuar) laci.close();
  };
  $("tutup").onclick = () => laci.close();
  $("lanjut").onclick = () => {
    laci.close();
    window.lenis?.start();
    geser(Object.keys(K).length ? "pesan" : "katalog");
  };
}

$("cari").oninput = (e) => {
  const q = e.target.value.toLowerCase();
  let ada = 0;
  document.querySelectorAll(".item").forEach((x) => {
    x.hidden = !x.dataset.t.includes(q);
    if (!x.hidden) ada++;
  });
  if ($("kosong")) $("kosong").hidden = ada > 0;
  if ($("hasil")) $("hasil").textContent = q ? `${ada} produk ditemukan` : "";
};
$("cari").onkeydown = (e) => {
  if (e.key === "Enter") geser("katalog");
};

$("kirim").onchange = () => {
  const luar = nilai("kirim").startsWith("Sekitarnya");
  if ($("l-alamat")) {
    $("l-alamat").hidden = !luar;
    $("alamat").required = luar;
  }
};

$("f").noValidate = true;
$("note").maxLength = 100;
$("f").onsubmit = async (e) => {
  e.preventDefault();
  const ids = Object.keys(K);
  const wa = nilai("wa").replace(/\D/g, "").replace(/^62/, "0").replace(/^8/, "08");
  if (!ids.length) return alert("Keranjang masih kosong. Tambahkan produk dulu.");
  if (!/^08\d{8,12}$/.test(wa)) return alert("Nomor WhatsApp belum benar, contoh: 081234567890");
  if (!nilai("nama")) return alert("Nama belum diisi.");
  if (nilai("kirim").startsWith("Sekitarnya") && !nilai("alamat")) return alert("Alamat belum diisi.");

  const warna = ["lonceng", "macrame"]
    .filter((w) => $("l-" + w) && !$("l-" + w).hidden)
    .map((w) => `Warna ${w}: ${nilai(w)}`);
  const catatan = [...warna, nilai("note")].filter(Boolean).join("; ");
  const data = new FormData();
  for (const x of ["nama", "alamat", "kirim"]) data.append(x, nilai(x));
  data.append("wa", wa);
  data.append("catatan", catatan);
  data.append("items", JSON.stringify(K));

  const tombol = e.target.querySelector("button");
  tombol.disabled = true;
  tombol.textContent = "Menyimpan pesanan…";
  let nomor = null;
  try {
    const batas = new AbortController();
    setTimeout(() => batas.abort(), 6000);
    const r = await fetch("api/pesanan.php", { method: "POST", body: data, signal: batas.signal });
    nomor = (await r.json()).id;
  } catch (err) {
    console.error(err);
  }
  tombol.disabled = false;
  tombol.textContent = "Kirim pesanan ke WhatsApp";

  const teks = [
    `Halo Smaranala, saya ${nilai("nama")} (${wa}).`,
    nomor ? `No. pesanan: ${nomor}` : "(Pesanan belum tercatat di sistem)",
    ...ids.map((i) => `- ${Q[i][0]} x${K[i]}`),
    $("total").textContent,
    `Pengiriman: ${nilai("kirim")} ${nilai("alamat")}`,
    `Catatan: ${catatan || "-"}`,
  ].join("\n");
  if (nomor) {
    K = {};
    gambar();
    $("note").value = "";
    beriTahu(`Pesanan no. ${nomor} tersimpan`);
  }
  location.href = "https://wa.me/6285139568015?text=" + encodeURIComponent(teks);
};

tampilProduk();
gambar();

// harga mengikuti database
fetch("api/produk.php")
  .then((r) => r.json())
  .then((harga) => {
    for (const p of P) if (harga[p[4]] > 0) p[1] = Number(harga[p[4]]);
    tampilProduk();
    gambar();
  })
  .catch(() => {});
// Klik foto produk atau poster untuk melihat detail
(() => {
  const jendela = document.createElement("dialog");
  jendela.setAttribute("data-lenis-prevent", "");
  jendela.style.cssText =
    "margin:auto;width:min(560px,94vw);max-height:90vh;padding:16px;overflow:auto;text-align:center;color:#123f6b;border:3px solid #123f6b;border-radius:20px";
  jendela.innerHTML = `<button type="button" class="btn" style="margin:0 0 12px">Tutup</button>
    <img alt="" style="margin:auto;cursor:zoom-in"><div></div>`;
  document.body.append(jendela);
  const gambarBesar = jendela.querySelector("img");
  const info = jendela.querySelector("div");
  let diperbesar = false;

  const atur = () => {
    gambarBesar.style.maxWidth = diperbesar ? "none" : "100%";
    gambarBesar.style.width = diperbesar ? "200%" : "auto";
    gambarBesar.style.maxHeight = diperbesar ? "none" : "65vh";
    gambarBesar.style.cursor = diperbesar ? "zoom-out" : "zoom-in";
  };

  const buka = (foto) => {
    gambarBesar.src = foto.src;
    gambarBesar.alt = foto.alt;
    const kartu = foto.closest(".item");
    info.innerHTML = kartu
      ? [...kartu.querySelectorAll("h3, p, b")].map((x) => x.outerHTML).join("")
      : "<p>Ketuk gambar untuk memperbesar tulisan.</p>";
    diperbesar = false;
    atur();
    jendela.showModal();
    window.lenis?.stop();
  };

  const tandai = () =>
    document.querySelectorAll(".item img, .poster img").forEach((foto) => {
      foto.tabIndex = 0;
      foto.style.cursor = "zoom-in";
    });
  tandai();
  new MutationObserver(tandai).observe(document.getElementById("produk"), { childList: true });

  const cocok = (e) => e.target.matches(".item img, .poster img");
  document.addEventListener("click", (e) => cocok(e) && buka(e.target));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && cocok(e)) buka(e.target);
  });
  gambarBesar.onclick = () => {
    diperbesar = !diperbesar;
    atur();
  };
  jendela.querySelector("button").onclick = () => jendela.close();
  jendela.onclose = () => window.lenis?.start();
})();