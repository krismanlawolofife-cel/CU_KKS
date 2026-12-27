// DATA CONTOH (fiktif). Jangan isi data anggota asli saat pengembangan.
// Tanggal dibuat relatif terhadap hari ini agar demo selalu relevan.
const HARI_INI = new Date(new Date().setHours(0, 0, 0, 0));
const geser = (bulan, hari = 0) => {
  const d = new Date(HARI_INI.getFullYear(), HARI_INI.getMonth() + bulan, HARI_INI.getDate() + hari);
  return d;
};
function simpananContoh(bulan, sukarela) {
  const t = [{ tgl: geser(-bulan), jenis: 'pokok', jumlah: 250000, ket: 'Simpanan pokok' }];
  for (let i = bulan - 1; i >= 0; i--) t.push({ tgl: geser(-i, -2), jenis: 'wajib', jumlah: 50000, ket: 'Simpanan wajib' });
  sukarela.forEach(([b, j]) => t.push({ tgl: geser(-b, -4), jenis: 'sukarela', jumlah: j, ket: j > 0 ? 'Setoran sukarela' : 'Penarikan sukarela' }));
  return t;
}
const ANGGOTA = [
  { no: 'CU-0001', pin: '123456', nama: 'Anggota Contoh Satu', alamat: 'Jl. Contoh No. 1, Gunungsitoli', kodePos: '22800',
    simpanan: simpananContoh(14, [[9, 500000], [5, 750000], [2, -200000], [1, 300000]]),
    // jatuh tempo berikutnya 5 hari lagi
    pinjaman: { pokok: 6000000, tenor: 12, mulai: geser(-5, 5), terbayar: 4 } },
  { no: 'CU-0002', pin: '123456', nama: 'Anggota Contoh Dua', alamat: 'Jl. Contoh No. 2, Gunungsitoli', kodePos: '22800',
    simpanan: simpananContoh(8, [[3, 400000]]),
    // menunggak
    pinjaman: { pokok: 3000000, tenor: 10, mulai: geser(-4, -10), terbayar: 2 } }
];
