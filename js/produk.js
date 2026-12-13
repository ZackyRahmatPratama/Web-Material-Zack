// CRUD produk, pencarian (jQuery), dan manajemen stok
const el = id => document.getElementById(id);

function tampilProduk() {
  const baris = ambilProduk().map(p => `<tr data-kat="${p.kategori}">
    <td>${p.id}</td><td>${gambar(p)} ${aman(p.nama)}</td><td>${p.kategori}</td>
    <td>${rupiah(p.harga)}</td><td>${p.stok}</td><td>${labelStok(p.stok)}</td>
    <td class="text-nowrap">
      <button class="btn btn-sm btn-success" data-aksi="stok" data-id="${p.id}">+ Stok</button>
      <button class="btn btn-sm btn-utama" data-aksi="edit" data-id="${p.id}">Edit</button>
      <button class="btn btn-sm btn-outline-danger" data-aksi="hapus" data-id="${p.id}">Hapus</button>
    </td></tr>`);
  el("tabelProduk").innerHTML = baris.join("") || barisKosong(7, "Belum ada produk. Isi form di atas.");
  cariProduk();
}
const cariProduk = () => saring("#tabelProduk tr");
function resetForm() {
  el("modalProduk").close();
  el("formProduk").reset();
  el("idProduk").value = "";
  el("judulForm").textContent = "Tambah produk";
}
function validasi(data, daftar) {
  if (!data.nama || !data.kategori || el("harga").value === "" || el("stok").value === "") return "Semua kolom wajib diisi.";
  if (!Number.isInteger(data.harga) || data.harga <= 0) return "Harga harus bilangan bulat lebih dari 0.";
  if (!Number.isInteger(data.stok) || data.stok < 0) return "Stok harus bilangan bulat, minimal 0.";
  if (daftar.some(p => p.id !== data.id && p.nama.toLowerCase() === data.nama.toLowerCase())) return "Nama produk sudah ada.";
  if (data.foto && !/^(https?:\/\/|assets\/|data:image\/)/.test(data.foto)) return "URL foto harus diawali http, https, atau assets/.";
  return "";
}
function simpanProduk(event) {
  event.preventDefault();
  const daftar = ambilProduk();
  const data = {
    id: el("idProduk").value, nama: el("nama").value.trim(), kategori: el("kategori").value,
    harga: Number(el("harga").value), stok: Number(el("stok").value), foto: el("foto").value.trim()
  };
  const pesan = validasi(data, daftar);
  if (pesan) return notif(pesan, false);
  if (data.id) {
    daftar[daftar.findIndex(p => p.id === data.id)] = data;
  } else {
    // ID baru = nomor terbesar + 1
    let terbesar = 0;
    for (const p of daftar) terbesar = Math.max(terbesar, Number(p.id.slice(1)));
    data.id = "P" + String(terbesar + 1).padStart(3, "0");
    daftar.push(data);
  }
  if (!simpan(KUNCI_PRODUK, daftar)) return notif("Penyimpanan penuh. Gunakan foto lebih sedikit.", false);
  resetForm();
  tampilProduk();
  notif("Produk disimpan.");
}
async function aksiProduk(event) {
  const tombol = event.target.closest("button[data-aksi]");
  if (!tombol) return;
  const daftar = ambilProduk();
  const p = daftar.find(item => item.id === tombol.dataset.id);
  if (!p) return tampilProduk();
  switch (tombol.dataset.aksi) {
    case "edit":
      el("idProduk").value = p.id;
      ["nama", "kategori", "harga", "stok", "foto"].forEach(k => el(k).value = p[k] ?? "");
      el("judulForm").textContent = "Edit produk " + p.id;
      el("modalProduk").showModal();
      break;
    case "stok": {
      const tambah = await tanya(`Jumlah stok masuk untuk ${p.nama}`, true);
      if (tambah === null) return;
      if (!Number.isInteger(tambah) || tambah <= 0) return notif("Jumlah stok masuk harus bilangan bulat lebih dari 0.", false);
      p.stok += tambah;
      simpan(KUNCI_PRODUK, daftar);
      resetForm();
      tampilProduk();
      notif("Stok ditambahkan.");
      break;
    }
    case "hapus":
      if (!await tanya(`Hapus ${p.nama}?`)) return;
      simpan(KUNCI_PRODUK, daftar.filter(item => item.id !== p.id));
      resetForm();
      tampilProduk();
      notif("Produk dihapus.");
      break;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  el("kategori").innerHTML = '<option value="">Pilih kategori</option>' + KATEGORI.map(k => `<option>${k}</option>`).join("");
  el("formProduk").addEventListener("submit", simpanProduk);
  el("btnTambah").addEventListener("click", () => { resetForm(); el("modalProduk").showModal(); });
  el("btnBatal").addEventListener("click", resetForm);
  el("tabelProduk").addEventListener("click", aksiProduk);
  $("#cari").on("input", cariProduk); // EventListener jQuery
  pasangChip("#tabelProduk tr");
  el("berkas").addEventListener("change", unggahFoto);
  tampilProduk();
});
// Foto dari komputer diperkecil lalu disimpan sebagai teks di LocalStorage
function unggahFoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const kanvas = document.createElement("canvas");
    kanvas.width = 320;
    kanvas.height = Math.round(320 * img.height / img.width);
    kanvas.getContext("2d").drawImage(img, 0, 0, kanvas.width, kanvas.height);
    el("foto").value = kanvas.toDataURL("image/jpeg", 0.75);
    URL.revokeObjectURL(img.src);
    notif("Foto siap. Klik Simpan produk.");
  };
  img.onerror = () => notif("Berkas bukan gambar yang valid.", false);
  img.src = URL.createObjectURL(file);
}
