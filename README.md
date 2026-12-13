# MaterialStore Management System
UAS Pemrograman Web 1, Toko Material Bangunan (Absen 28).

**Nama:** Zacky Rahmat Pratama

## Menjalankan
1. Ekstrak ZIP, lalu di VS Code pilih File > Open Folder > `materialstore`.
2. Pasang ekstensi **Live Server**, klik kanan `index.html` > **Open with Live Server**.
3. Perlu internet (Bootstrap, jQuery, dan font dari CDN).

Reset data: DevTools (F12) > Application > Local Storage > hapus `ms_produk` dan `ms_transaksi`.

## Publikasi (GitHub Pages)
1. Buat repository publik, unggah **isi** folder ini (index.html di root).
2. Settings > Pages > Deploy from a branch > `main` / root.

## Peta kode (untuk video penjelasan)
| Ketentuan | Lokasi |
|---|---|
| Object & array | `DATA_AWAL` (app.js), `keranjang` (transaksi.js), `ringkasan` (laporan.js) |
| Function | `rupiah`, `validasi`, `aturJumlah`, `bayar` |
| if/else dan switch | `labelStok`, `ikon`, `aksiProduk` |
| Looping | `for...of`, `forEach`, `map`, `reduce` |
| DOM & EventListener | bagian `DOMContentLoaded` tiap file |
| jQuery | `cariProduk`, `notif`, animasi keranjang |
| LocalStorage | `simpan`, `ambil` (app.js) |
| Validasi | `validasi` (produk.js), `aturJumlah` dan `bayar` (transaksi.js) |

`assets/` disediakan untuk gambar tambahan (ikon memakai emoji).

## Menambahkan foto
Simpan foto (Pexels/Unsplash) di `assets/foto/` dengan nama berikut, atau isi "URL foto" lewat Edit produk:
`banner.jpg`, `P001.jpg` semen, `P002` pasir, `P003` batu split, `P004` bata merah, `P005` batako,
`P006` besi beton, `P007` cat, `P008` keramik, `P009` pipa PVC, `P010` seng (semua .jpg).
Tanpa foto, aplikasi menampilkan ilustrasi. Berkas baru: `js/gambar.js`.

## Fitur tambahan
Filter kategori, unggah foto produk, uang bayar dan kembalian, nama pelanggan, serta unduh laporan CSV.

## Kesesuaian dengan ketentuan UAS
- 4 halaman HTML saling terhubung dengan elemen semantik (aside, nav, header, main, section, footer).
- Fitur utama: dashboard denah gudang, CRUD produk, manajemen stok, transaksi, riwayat, laporan.
- JavaScript (function, selection, looping, object), DOM, EventListener, jQuery, validasi, LocalStorage, CSS responsif.
- Pengumpulan: link GitHub, link website, video maksimal 30 menit.
