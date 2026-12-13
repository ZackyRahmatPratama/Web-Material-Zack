// Laporan dihitung dari transaksi yang tersimpan di LocalStorage
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("periode").addEventListener("change", tampilLaporan);
  document.getElementById("btnCsv").addEventListener("click", unduhCsv);
  tampilLaporan();
});
let dataPeriode = [];
function tampilLaporan() {
  const hari = Number(document.getElementById("periode").value);
  const batas = new Date();
  batas.setHours(0, 0, 0, 0);
  batas.setDate(batas.getDate() - hari + 1);
  const transaksi = ambilTransaksi().filter(t => hari === 0 || new Date(t.tanggal) >= batas);
  dataPeriode = transaksi;
  grafik(transaksi, hari || 14);
  const ringkasan = {}; // object: id produk -> { nama, jumlah, pendapatan }
  let pendapatan = 0;
  let barang = 0;

  transaksi.forEach(t => {
    for (const i of t.items) {
      if (!ringkasan[i.id]) ringkasan[i.id] = { nama: i.nama, jumlah: 0, pendapatan: 0 };
      ringkasan[i.id].jumlah += i.jumlah;
      ringkasan[i.id].pendapatan += i.subtotal;
      barang += i.jumlah;
      pendapatan += i.subtotal;
    }
  });

  document.getElementById("lapPendapatan").textContent = rupiah(pendapatan);
  document.getElementById("lapBarang").textContent = barang.toLocaleString("id-ID");
  document.getElementById("lapTrx").textContent = transaksi.length;
  document.getElementById("lapRata").textContent = rupiah(transaksi.length ? Math.round(pendapatan / transaksi.length) : 0);

  document.getElementById("tabelLaporan").innerHTML = Object.values(ringkasan)
    .sort((a, b) => b.pendapatan - a.pendapatan)
    .map(r => {
      const persen = (r.pendapatan / pendapatan * 100).toFixed(1);
      return `<tr><td>${aman(r.nama)}</td><td>${r.jumlah}</td><td>${rupiah(r.pendapatan)}</td>
        <td style="min-width:140px">${persen}%<div class="progress"><div class="progress-bar bg-warning" style="width:${persen}%"></div></div></td></tr>`;
    }).join("") || barisKosong(4, "Belum ada penjualan. Tidak ada data pada periode ini.");
}
function unduhCsv() {
  if (!dataPeriode.length) return notif("Belum ada data untuk diunduh.", false);
  // Tanda kutip digandakan; awalan rumus dinetralkan agar aman dibuka di Excel
  const sel = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const baris = [["No", "Tanggal", "Pelanggan", "Produk", "Jumlah", "Harga", "Subtotal"]];
  dataPeriode.forEach(t => t.items.forEach(i =>
    baris.push([t.id, formatTanggal(t.tanggal), t.pelanggan || "Umum", i.nama, i.jumlah, i.harga, i.subtotal])));
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(new Blob(["\ufeff" + baris.map(b => b.map(sel).join(";")).join("\n")], { type: "text/csv" }));
  tautan.download = "laporan-materialstore.csv";
  tautan.click();
  URL.revokeObjectURL(tautan.href);
}
