// Keranjang, pembayaran, struk, dan riwayat transaksi
const el = id => document.getElementById(id);
let keranjang = []; // array of object: { id, jumlah }

function tampilKatalog() {
  el("katalog").innerHTML = ambilProduk().map(p => `<button type="button" data-kat="${p.kategori}" data-id="${p.id}" ${p.stok === 0 ? "disabled" : ""}>
    ${gambar(p)}<b>${aman(p.nama)}</b><span>${rupiah(p.harga)}</span><small>Stok ${p.stok}</small></button>`).join("");
  cariBarang();
}
const cariBarang = () => saring("#katalog button");
// Gabungkan isi keranjang dengan data produk terbaru
function rincian() {
  const produk = ambilProduk();
  keranjang = keranjang.filter(k => produk.some(p => p.id === k.id));
  return keranjang.map(k => {
    const p = produk.find(item => item.id === k.id);
    return { foto: p.foto, kategori: p.kategori, id: p.id, nama: p.nama, harga: p.harga, stok: p.stok, jumlah: k.jumlah, subtotal: p.harga * k.jumlah };
  });
}
const hitungTotal = items => items.reduce((total, i) => total + i.subtotal, 0);

function tampilKeranjang() {
  const items = rincian();
  el("tabelKeranjang").innerHTML = items.map(i => `<tr>
    <td>${gambar(i)} ${aman(i.nama)}</td><td>${rupiah(i.harga)}</td>
    <td><input type="number" class="form-control" style="width:100px" value="${i.jumlah}" data-id="${i.id}" aria-label="Jumlah"></td>
    <td>${rupiah(i.subtotal)}</td>
    <td><button class="btn btn-sm btn-outline-danger" data-hapus="${i.id}">Hapus</button></td></tr>`
  ).join("") || barisKosong(5, "Keranjang kosong. Pilih barang di atas.");
  el("total").textContent = rupiah(hitungTotal(items));
  el("btnBayar").disabled = items.length === 0;
  hitungKembalian();
}
// Mengatur jumlah satu produk di keranjang, dengan validasi stok
function aturJumlah(id, jumlah) {
  const p = ambilProduk().find(item => item.id === id);
  if (!p) return notif("Pilih produk terlebih dahulu.", false);
  if (!Number.isInteger(jumlah) || jumlah <= 0) return notif("Jumlah harus bilangan bulat lebih dari 0.", false);
  if (jumlah > p.stok) return notif(`Stok ${p.nama} hanya ${p.stok}.`, false);
  const item = keranjang.find(k => k.id === id);
  if (item) item.jumlah = jumlah;
  else keranjang.push({ id, jumlah });
  return true;
}
function hitungKembalian() {
  el("kembalian").textContent = rupiah(Math.max(0, Number(el("uang").value) - hitungTotal(rincian())));
}
function bayar() {
  const items = rincian();
  if (items.length === 0) return notif("Keranjang masih kosong.", false);
  const kurang = items.find(i => i.jumlah > i.stok);
  if (kurang) return notif(`Stok ${kurang.nama} tinggal ${kurang.stok}. Ubah jumlahnya.`, false);
  const uang = Number(el("uang").value);
  if (uang < hitungTotal(items)) return notif("Uang dibayar masih kurang.", false);
  const produk = ambilProduk();
  items.forEach(i => produk.find(p => p.id === i.id).stok -= i.jumlah);
  const transaksi = {
    id: "TRX" + Date.now(), tanggal: new Date().toISOString(),
    items: items.map(({ id, nama, harga, jumlah, subtotal }) => ({ id, nama, harga, jumlah, subtotal })),
    total: hitungTotal(items), bayar: uang,
    pelanggan: el("pelanggan").value.trim() || "Umum"
  };
  simpan(KUNCI_PRODUK, produk);
  simpan(KUNCI_TRANSAKSI, [...ambilTransaksi(), transaksi]);
  keranjang = [];
  el("uang").value = el("pelanggan").value = "";
  tampilKatalog();
  tampilKeranjang();
  tampilRiwayat();
  notif("Pembayaran berhasil.");
  tampilStruk(transaksi);
}
function tampilStruk(t) {
  el("isiStruk").innerHTML = `<h2 class="h5">🏗️ MaterialStore</h2><p>${t.id}<br>${formatTanggal(t.tanggal)}<br>Kasir: Zacky R. P.<br>Pelanggan: ${aman(t.pelanggan || "Umum")}</p>
    <table class="table table-sm">${t.items.map(i =>
      `<tr><td>${aman(i.nama)}<br><small>${i.jumlah} x ${rupiah(i.harga)}</small></td><td class="text-end">${rupiah(i.subtotal)}</td></tr>`).join("")}
    <tr><th>Total</th><th class="text-end">${rupiah(t.total)}</th></tr>
    <tr><td>Dibayar</td><td class="text-end">${rupiah(t.bayar ?? t.total)}</td></tr>
    <tr><td>Kembalian</td><td class="text-end">${rupiah((t.bayar ?? t.total) - t.total)}</td></tr></table><p class="text-center">Terima kasih sudah berbelanja</p><div class="stempel">LUNAS</div>`;
  el("struk").showModal();
}
function tampilRiwayat() {
  el("tabelRiwayat").innerHTML = ambilTransaksi().reverse().map(t => `<tr>
    <td>${t.id}<br><small>${aman(t.pelanggan || "Umum")}</small></td><td>${formatTanggal(t.tanggal)}</td><td>${t.items.reduce((n, i) => n + i.jumlah, 0)}</td>
    <td>${rupiah(t.total)}</td><td><button class="btn btn-sm btn-utama" data-detail="${t.id}">Detail</button></td></tr>`
  ).join("") || barisKosong(5, "Belum ada transaksi.");
}

document.addEventListener("DOMContentLoaded", () => {
  el("katalog").addEventListener("click", event => {
    const tombol = event.target.closest("button[data-id]");
    if (!tombol) return;
    const id = tombol.dataset.id;
    const ada = keranjang.find(k => k.id === id);
    if (aturJumlah(id, ada ? ada.jumlah + 1 : 1) === true) {
      tampilKeranjang();
      $("#tabelKeranjang").hide().fadeIn(300);
    }
  });
  $("#cari").on("input", cariBarang);
  el("tabelKeranjang").addEventListener("change", event => {
    aturJumlah(event.target.dataset.id, Number(event.target.value));
    tampilKeranjang();
  });
  el("tabelKeranjang").addEventListener("click", event => {
    const id = event.target.dataset.hapus;
    if (!id) return;
    keranjang = keranjang.filter(k => k.id !== id);
    tampilKeranjang();
  });
  el("tabelRiwayat").addEventListener("click", event => {
    const t = ambilTransaksi().find(x => x.id === event.target.dataset.detail);
    if (t) tampilStruk(t);
  });
  el("uang").addEventListener("input", hitungKembalian);
  el("btnPas").addEventListener("click", () => { el("uang").value = hitungTotal(rincian()); hitungKembalian(); });
  pasangChip("#katalog button");
  el("btnBayar").addEventListener("click", bayar);
  el("btnCetak").addEventListener("click", () => window.print());
  el("btnTutup").addEventListener("click", () => el("struk").close());
  tampilKatalog();
  tampilKeranjang();
  tampilRiwayat();
});
