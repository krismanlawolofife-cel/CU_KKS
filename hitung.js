// Aturan CONTOH. Ganti setelah aturan resmi bunga, tenor, dan denda disepakati (tugas no. 6).
const ATURAN = { bungaPerBulan: 0.015, tenor: [6, 10, 12, 18, 24], min: 500000, maks: 20000000, ingatkanHari: 7 };

// Tambah n bulan; tanggal 31 dijepit ke akhir bulan.
function tambahBulan(tgl, n) {
  const d = new Date(tgl.getFullYear(), tgl.getMonth() + n, 1);
  const akhir = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(tgl.getDate(), akhir));
  return d;
}

// Bunga flat. Sisa pembulatan pokok masuk ke angsuran terakhir.
function jadwalAngsuran(pokok, tenor, bunga, mulai) {
  const dasar = Math.floor(pokok / tenor);
  const jasa = Math.round(pokok * bunga);
  return Array.from({ length: tenor }, (_, i) => {
    const p = i === tenor - 1 ? pokok - dasar * (tenor - 1) : dasar;
    return { ke: i + 1, jatuhTempo: tambahBulan(mulai, i + 1), pokok: p, bunga: jasa, total: p + jasa };
  });
}
if (typeof module !== 'undefined') module.exports = { ATURAN, tambahBulan, jadwalAngsuran };
