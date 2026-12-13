// Foto produk: URL dari form, atau berkas assets/foto/<ID>.jpg, lalu ilustrasi cadangan
function ilustrasi(p) {
  const kotak = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
  const bulat = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#555" stroke-width="3"/>`;
  const bentuk = {
    Semen: kotak(30, 18, 60, 68, "#9a958c") + kotak(30, 40, 60, 20, "#e98a55"),
    Agregat: `<path d="M10 82L60 24L110 82Z" fill="${p.nama.includes("Pasir") ? "#c9a36a" : "#777d83"}"/>` + bulat(32, 76, 8, "#999") + bulat(84, 74, 10, "#aaa"),
    Bata: [0, 1, 2].map(i => kotak(14 + (i % 2) * 12, 22 + i * 22, 80, 18, p.nama.includes("Batako") ? "#8d9095" : "#b5482f")).join(""),
    Besi: [28, 46, 64, 82].map(y => kotak(10, y, 100, 7, "#4a5058")).join(""),
    Cat: kotak(32, 30, 56, 54, "#d8dadd") + kotak(32, 46, 56, 24, "#2b7bbb") + kotak(28, 22, 64, 10, "#777"),
    Keramik: [[24, 16], [62, 16], [24, 54], [62, 54]].map(([x, y], i) => kotak(x, y, 34, 34, i % 3 ? "#cbb89a" : "#e8ddc8")).join(""),
    Pipa: bulat(42, 62, 22, "#e5e8ea") + bulat(78, 62, 22, "#e5e8ea") + bulat(60, 32, 22, "#e5e8ea"),
    Atap: [0, 1, 2, 3, 4, 5].map(i => kotak(18 + i * 15, 20, 11, 62, i % 2 ? "#b9c2ca" : "#8f9ba6")).join("")
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100"><rect width="120" height="100" fill="#fbf1e8"/>${bentuk[p.kategori] || ""}</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
function gambar(p) {
  return `<img class="thumb" src="${aman(p.foto || "assets/foto/" + p.id + ".jpg")}" data-cadangan="${ilustrasi(p)}" alt="${aman(p.nama)}">`;
}
// Fallback jika foto gagal dimuat
document.addEventListener("error", event => {
  const img = event.target;
  if (img.tagName === "IMG" && img.dataset.cadangan) {
    img.src = img.dataset.cadangan;
    delete img.dataset.cadangan;
  }
}, true);
