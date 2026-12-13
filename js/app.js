// Kode bersama: data, LocalStorage, format, notifikasi, navigasi, dan dashboard
const KUNCI_PRODUK = "ms_produk";
const KUNCI_TRANSAKSI = "ms_transaksi";
const BATAS_MENIPIS = 10;
const KATEGORI = ["Semen", "Agregat", "Bata", "Besi", "Cat", "Keramik", "Pipa", "Atap"];

// Data awal (array of object): [nama, kategori, harga, stok]
const DATA_AWAL = [
  ["Semen Portland 50 kg", "Semen", 65000, 120], ["Pasir Beton (m³)", "Agregat", 350000, 25],
  ["Batu Split (m³)", "Agregat", 320000, 18], ["Bata Merah", "Bata", 900, 5000],
  ["Batako", "Bata", 3500, 1500], ["Besi Beton 10 mm", "Besi", 72000, 200],
  ["Cat Tembok 5 kg", "Cat", 135000, 8], ["Keramik 40x40 (dus)", "Keramik", 62000, 75],
  ["Pipa PVC 3 inci", "Pipa", 85000, 60], ["Seng Galvalum", "Atap", 98000, 9]
].map(([nama, kategori, harga, stok], i) => ({ id: "P" + String(i + 1).padStart(3, "0"), nama, kategori, harga, stok }));

function simpan(kunci, data) {
  try {
    localStorage.setItem(kunci, JSON.stringify(data));
    return true;
  } catch (error) {
    return false; // penyimpanan browser penuh
  }
}
function ambil(kunci, cadangan) {
  try {
    return JSON.parse(localStorage.getItem(kunci)) || cadangan;
  } catch (error) {
    return cadangan; // data rusak
  }
}
const ambilProduk = () => ambil(KUNCI_PRODUK, DATA_AWAL);
const ambilTransaksi = () => ambil(KUNCI_TRANSAKSI, []);
const rupiah = angka => "Rp " + Number(angka).toLocaleString("id-ID");
const formatTanggal = iso => new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

// Mencegah teks input pengguna dibaca sebagai HTML
function aman(teks) {
  const el = document.createElement("div");
  el.textContent = teks;
  return el.innerHTML.replace(/"/g, "&quot;");
}
// Selection dengan switch: ikon sesuai kategori
function ikon(kategori) {
  switch (kategori) {
    case "Semen": return "🏗️";
    case "Agregat": return "🪨";
    case "Bata": return "🧱";
    case "Besi": return "🔩";
    case "Cat": return "🎨";
    case "Keramik": return "🔲";
    case "Pipa": return "🚰";
    case "Atap": return "🏠";
    default: return "📦";
  }
}
function labelStok(stok) {
  if (stok === 0) return '<span class="badge text-bg-danger">Habis</span>';
  else if (stok <= BATAS_MENIPIS) return '<span class="badge text-bg-warning">Menipis</span>';
  else return '<span class="badge text-bg-success">Tersedia</span>';
}
function barisKosong(kolom, pesan) {
  return `<tr><td colspan="${kolom}" class="text-center text-muted py-4">${pesan}</td></tr>`;
}
// jQuery: animasi notifikasi
function notif(pesan, sukses = true) {
  (document.querySelector("dialog[open]") || document.body).appendChild(document.getElementById("notif"));
  $("#notif").stop(true, true).text(pesan).css("background", sukses ? "#1f8a5b" : "#c0392b")
    .fadeIn(200).delay(2500).fadeOut(400);
}
// Popup konfirmasi; jika pakaiInput = true, mengembalikan angka yang diketik
function tanya(pesan, pakaiInput) {
  return new Promise(selesai => {
    const d = document.createElement("dialog");
    d.innerHTML = `<form method="dialog"><h2 class="h5">${aman(pesan)}</h2>
      ${pakaiInput ? '<input type="number" class="form-control mb-3" aria-label="Jumlah">' : ""}
      <button class="btn btn-utama" value="ya">Ya, lanjutkan</button> <button class="btn btn-outline-secondary" value="">Batal</button></form>`;
    d.addEventListener("close", () => {
      const input = d.querySelector("input");
      selesai(d.returnValue === "ya" ? (input ? Number(input.value) : true) : null);
      d.remove();
    });
    document.body.appendChild(d);
    d.showModal();
  });
}
// Grafik batang pendapatan per hari
function grafik(transaksi, jumlahHari) {
  const data = [];
  for (let i = jumlahHari - 1; i >= 0; i--) {
    const hari = new Date();
    hari.setDate(hari.getDate() - i);
    const total = transaksi.filter(t => new Date(t.tanggal).toDateString() === hari.toDateString()).reduce((n, t) => n + t.total, 0);
    data.push({ label: hari.getDate() + "/" + (hari.getMonth() + 1), total });
  }
  const maks = Math.max(1, ...data.map(d => d.total));
  document.getElementById("grafik").innerHTML = data.map(d =>
    `<div title="${d.label}: ${rupiah(d.total)}"><i style="height:${d.total / maks * 150}px"></i><small>${d.label}</small></div>`).join("");
}
// Filter kategori (tombol chip) digabung dengan pencarian jQuery
let kategoriAktif = "";
function saring(selektor) {
  const kata = $("#cari").val().toLowerCase();
  $(selektor).each(function () {
    const cocokKategori = !kategoriAktif || this.dataset.kat === kategoriAktif;
    $(this).toggle(cocokKategori && $(this).text().toLowerCase().includes(kata));
  });
}
function pasangChip(selektor) {
  const wadah = document.getElementById("chips");
  wadah.innerHTML = ["", ...KATEGORI].map(k => `<button type="button" class="chip ${k ? "" : "aktif"}" data-k="${k}">${k ? ikon(k) + " " + k : "Semua"}</button>`).join("");
  wadah.addEventListener("click", event => {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    kategoriAktif = chip.dataset.k;
    $(".chip").removeClass("aktif");
    chip.classList.add("aktif");
    saring(selektor);
  });
}
// Denah gudang: satu rak untuk setiap kategori
function tampilDenah() {
  const produk = ambilProduk();
  const denah = document.getElementById("denah");
  denah.innerHTML = KATEGORI.map((kategori, nomor) => {
    const isi = produk.filter(p => p.kategori === kategori);
    const menipis = isi.some(p => p.stok <= BATAS_MENIPIS);
    const garis = isi.map(p => `<span><em style="width:${Math.min(100, p.stok * 2)}%" class="${p.stok <= BATAS_MENIPIS ? "kritis" : ""}"></em></span>`).join("");
    return `<button type="button" class="rak ${menipis ? "waspada" : ""}" data-kategori="${kategori}">
      <small>Rak ${String.fromCharCode(65 + nomor)}</small><b>${ikon(kategori)} ${kategori}</b>${garis || "<small>Kosong</small>"}</button>`;
  }).join("");
  denah.onclick = event => {
    const rak = event.target.closest(".rak");
    if (rak) bukaRak(rak.dataset.kategori);
  };
}
function bukaRak(kategori) {
  const dialog = document.createElement("dialog");
  const isi = ambilProduk().filter(p => p.kategori === kategori);
  dialog.innerHTML = `<h2 class="h5">${ikon(kategori)} Rak ${kategori}</h2>` + (isi.map(p =>
    `<p class="d-flex align-items-center gap-2">${gambar(p)}<span class="flex-grow-1">${aman(p.nama)}<br><small>Stok ${p.stok}</small> ${labelStok(p.stok)}</span>
     <button class="btn btn-sm btn-utama" data-id="${p.id}">+ Stok</button></p>`).join("") || "<p>Belum ada barang.</p>") +
    '<button class="btn btn-outline-secondary" data-tutup>Tutup</button>';
  dialog.addEventListener("click", async event => {
    const tombol = event.target.closest("button");
    if (!tombol) return;
    dialog.close();
    dialog.remove();
    if (!tombol.dataset.id) return;
    const jumlah = await tanya("Jumlah stok masuk", true);
    if (jumlah === null) return;
    if (!Number.isInteger(jumlah) || jumlah <= 0) return notif("Jumlah harus bilangan bulat lebih dari 0.", false);
    const produk = ambilProduk();
    const barang = produk.find(p => p.id === tombol.dataset.id);
    if (!barang) return;
    barang.stok += jumlah;
    simpan(KUNCI_PRODUK, produk);
    tampilDashboard();
    notif("Stok ditambahkan.");
  });
  document.body.appendChild(dialog);
  dialog.showModal();
}
function tampilDashboard() {
  const produk = ambilProduk();
  const transaksi = ambilTransaksi();
  document.getElementById("statProduk").textContent = produk.length;
  document.getElementById("statStok").textContent = produk.reduce((t, p) => t + p.stok, 0).toLocaleString("id-ID");
  document.getElementById("statTrx").textContent = transaksi.length;
  document.getElementById("statPendapatan").textContent = rupiah(transaksi.reduce((t, x) => t + x.total, 0));
  tampilDenah();
  grafik(transaksi, 7);
  const jam = new Date().getHours();
  document.getElementById("sapaan").textContent = `Selamat ${jam < 11 ? "pagi" : jam < 15 ? "siang" : jam < 18 ? "sore" : "malam"} (◕‿◕)`;
  document.getElementById("terbaru").innerHTML = transaksi.slice(-5).reverse().map(t =>
    `<p class="d-flex justify-content-between border-bottom pb-2"><span>${formatTanggal(t.tanggal)}</span><b>${rupiah(t.total)}</b></p>`
  ).join("") || "Belum ada transaksi.";
  const menipis = produk.filter(p => p.stok <= BATAS_MENIPIS);
  document.getElementById("tabelMenipis").innerHTML = menipis.map(p =>
    `<tr><td>${p.id}</td><td>${gambar(p)} ${aman(p.nama)}</td><td>${p.stok}</td><td>${labelStok(p.stok)}</td></tr>`
  ).join("") || barisKosong(4, "Semua stok aman.");
}

document.addEventListener("DOMContentLoaded", () => {
  if (!localStorage.getItem(KUNCI_PRODUK)) simpan(KUNCI_PRODUK, DATA_AWAL);
  document.getElementById("tanggal").textContent = new Date().toLocaleDateString("id-ID", { dateStyle: "full" });
  document.getElementById("btnMenu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("buka"));
  if (document.getElementById("statProduk")) tampilDashboard();
});
