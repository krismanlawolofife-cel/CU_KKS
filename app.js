const $ = s => document.querySelector(s);
const rp = n => (n < 0 ? '-' : '') + 'Rp ' + Math.abs(n).toLocaleString('id-ID');
const tg = d => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const jumlah = a => a.reduce((s, x) => s + x, 0);
const simpan = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };
const baca = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };

let masuk = ANGGOTA.find(a => a.no === baca('no')) || null;
let lihat = true, saring = 'semua';
const pengajuan = {};

function ringkas(a) {
  const s = { pokok: 0, wajib: 0, sukarela: 0 };
  a.simpanan.forEach(t => s[t.jenis] += t.jumlah);
  const p = a.pinjaman;
  const jadwal = jadwalAngsuran(p.pokok, p.tenor, ATURAN.bungaPerBulan, p.mulai);
  const belum = jadwal.slice(p.terbayar);
  const selisih = j => Math.round((j.jatuhTempo - HARI_INI) / 864e5);
  // tagihan = yang sudah lewat, atau jatuh tempo dalam N hari
  const tagihan = belum.filter(j => selisih(j) <= ATURAN.ingatkanHari).map(j => ({ ...j, hari: selisih(j) }));
  return { s, total: s.pokok + s.wajib + s.sukarela, jadwal, belum, tagihan,
    sisaPokok: jumlah(belum.map(j => j.pokok)), sisaBayar: jumlah(belum.map(j => j.total)) };
}
const uang = n => lihat ? rp(n) : 'Rp ••••••';

function mutasi(a, r) {
  const bayar = r.jadwal.slice(0, a.pinjaman.terbayar).map(j =>
    ({ tgl: j.jatuhTempo, jenis: 'pinjaman', jumlah: -j.total, ket: 'Bayar angsuran ke-' + j.ke }));
  const cair = { tgl: a.pinjaman.mulai, jenis: 'pinjaman', jumlah: a.pinjaman.pokok, ket: 'Pencairan pinjaman' };
  return [...a.simpanan, cair, ...bayar].sort((x, y) => y.tgl - x.tgl);
}

const baris = t => `<li><div><b>${t.ket}</b><small>${tg(t.tgl)}</small></div>
  <span class="${t.jumlah > 0 ? 'plus' : 'minus'}">${t.jumlah > 0 ? '+' : ''}${rp(t.jumlah)}</span></li>`;

const kartuTagihan = r => r.tagihan.map(j => `<a class="tagihan ${j.hari < 0 ? 'telat' : ''}" href="#pinjaman">
  <b>${j.hari < 0 ? 'Terlambat ' + -j.hari + ' hari' : j.hari === 0 ? 'Jatuh tempo hari ini' : 'Jatuh tempo ' + j.hari + ' hari lagi'}</b>
  <span>Angsuran ke-${j.ke} · ${rp(j.total)} · ${tg(j.jatuhTempo)}</span></a>`).join('');

const simulasi = () => `<section class="kartu">
  <h2>Simulasi angsuran</h2>
  <label>Jumlah pinjaman (Rp)<input id="jml" type="number" inputmode="numeric" value="5000000" min="${ATURAN.min}" max="${ATURAN.maks}" step="100000"></label>
  <label>Lama (bulan)<select id="tenor">${ATURAN.tenor.map(t => `<option ${t === 12 ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <div id="hasil"></div>
  <p class="catatan">Contoh saja: bunga flat ${(ATURAN.bungaPerBulan * 100).toLocaleString('id-ID')}% per bulan. Aturan resmi mengikuti ketentuan CU.</p>
</section>`;

const ALAMAT = 'Jl. Nilam, Kompleks Tabita, Kelurahan Ilir, Kota Gunungsitoli';
const STRUKTUR = [
  ['Pengurus', [['Ketua', 'Onesimus Arianto Ndraha'], ['Sekretaris', 'Desnawati Zebua'], ['Bendahara', 'Roselina Wernidar Sarumaha'],
    ['Wakil Ketua Bidang Kredit', 'Martianus Lase, S.E'], ['Wakil Ketua Bidang Pendidikan & Pelatihan', 'Sr. Hyasintha Dhey, ALMA'],
    ['Anggota Bidang Kredit', 'Antonius Gulo<br>Yesterman Lase'], ['Anggota Bidang Diklat', 'Ingatan Sihura, S.Ag<br>Yupeli Gea, S.Pd']]],
  ['Penasehat', [['Penasehat', 'Pastor Michael To, Pr<br>Pastor Rantinus Simanalu, Pr']]],
  ['Pengawas', [['Ketua', 'Roy Dorman Marbun, S.E'], ['Sekretaris', 'Firman Halawa, S.Ag'], ['Anggota', 'Karolina Noor, A.Md']]],
  ['Manajemen', [['Kepala Kantor', 'Nolinia Lase, S.E'], ['Staf Kredit', 'Serius Hulu<br>Nofanius Hulu'], ['Staf Diklat', 'Alvarido Zalukhu, S.Ag'], ['Kasir', 'Sepwisna Lase']]]
];

const G = {
  rumah: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  koin: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  berkas: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
  tukar: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  mata: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'
};
const ikon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${G[k]}</svg>`;
const inisial = n => n.split(',')[0].replace(/^(Sr\.|Pastor) /, '').split(' ').slice(0, 2).map(w => w[0]).join('');
const orang = ([jabatan, nama]) => nama.split('<br>').map(n => `<li class="org"><i>${inisial(n)}</i><div><b>${n}</b><small>${jabatan}</small></div></li>`).join('');

const HALAMAN = {
  beranda: () => `
    <section class="hero"><div class="cincin"><img src="gambar/logo.jpg" alt="Logo CU Karya Kasih Sejahtera"></div>
      <span class="label">Bersama Memberdayakan</span>
      <h1>Credit Union<br><em>Karya Kasih Sejahtera</em></h1>
      <p>Koperasi Simpan Pinjam · Gunungsitoli</p>
      <div class="aksi"><a class="tombol emas" href="#${masuk ? 'akun' : 'masuk'}">${masuk ? 'Buka akun saya' : 'Masuk anggota'}</a>
      <a class="tombol kaca" href="#daftar">Jadi anggota</a></div></section>
    <section class="statistik"><div><b>542</b><small>Anggota (Nov 2026)</small></div><div><b>2016</b><small>Berdiri 2 Nov</small></div><div><b>10</b><small>Tahun melayani</small></div></section>
    <h2 class="judul">Layanan kami</h2>
    <section class="layanan">
      <div><img src="gambar/simpanan.png" alt=""><b>Simpanan</b><small>Pokok, wajib, sukarela</small></div>
      <a href="#${masuk ? 'pinjaman' : 'simulasi'}"><img src="gambar/pinjaman.png" alt=""><b>Pinjaman</b><small class="ajak">Hitung angsuran →</small></a>
      <div><img src="gambar/pelayanan.png" alt=""><b>Pelayanan</b><small>Di kantor CU</small></div>
    </section>
    <h2 class="judul">Tentang CU</h2>
    <section class="kartu visi"><span class="bulat">${ikon('mata')}</span><h2>Visi</h2><p>Menjadi credit union yang sehat, terpercaya dan berkelanjutan dengan penerapan tata kelola yang standar, berbasis komunitas dan didukung teknologi.</p></section>
    <section class="kartu"><span class="bulat">${ikon('target')}</span><h2>Misi</h2><p>Meningkatkan kualitas hidup anggota melalui pelayanan keuangan, pendidikan, pemberdayaan, solidaritas, dan teknologi.</p></section>
    <section class="kartu"><h2>Nilai-nilai inti</h2><div class="chip">${['Jujur', 'Saling percaya', 'Solidaritas', 'Cinta kasih', 'Ramah lingkungan'].map(n => `<span>${n}</span>`).join('')}</div>
      <p class="catatan">Bekerja jujur, saling percaya, dengan semangat solidaritas dan cinta kasih serta berperilaku ramah lingkungan.</p></section>
    <h2 class="judul">Struktur organisasi</h2>
    ${STRUKTUR.map(([nama, isi], i) => `<details class="kartu" ${i ? '' : 'open'}><summary><span>${nama}</span></summary><ul>${isi.map(orang).join('')}</ul></details>`).join('')}
    <h2 class="judul">Kunjungi kami</h2>
    <section class="kartu kantor"><span class="bulat">${ikon('pin')}</span><h2>Kantor CU</h2><p>${ALAMAT}</p>
      <a class="tombol" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ALAMAT)}">Cari di peta</a>
      <p class="catatan">Badan hukum: 002483/BH/M.KUKM.2/XI2016</p></section>`,

  simulasi: () => simulasi() + `<p class="bawahan"><a href="#beranda">← Kembali ke profil</a></p>`,

  daftar: () => `<section class="kartu"><h2>Cara jadi anggota</h2>
    <ol><li>Datang langsung ke kantor CU: ${ALAMAT}.</li><li>Isi data pendaftaran bersama petugas.</li><li>Setor simpanan awal.</li><li>Terima nomor anggota dan PIN.</li></ol>
    <p class="catatan">Syarat dan setoran awal menunggu konfirmasi CU.</p></section>`,

  masuk: () => `<form class="kartu" id="formMasuk"><h2>Masuk anggota</h2>
    <label>Nomor anggota<input id="no" placeholder="CU-0001" autocomplete="off" required></label>
    <label>PIN<input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></label>
    <p id="salah" role="alert"></p>
    <button class="tombol">Masuk</button>
    <p class="catatan">Akun demo: <b>CU-0001</b> (lancar) atau <b>CU-0002</b> (menunggak), PIN <b>123456</b>. Jangan memakai PIN asli.</p></form>`,

  akun: (a, r) => `
    <section class="saldo"><small>Halo, ${a.nama}</small><small>No. anggota ${a.no}</small>
      <span>Total simpanan</span><strong>${uang(r.total)}</strong>
      <button id="mata" type="button">${lihat ? 'Sembunyikan' : 'Tampilkan'} saldo</button></section>
    <section class="cepat">${MENU.slice(1, 4).map(([k, n, i]) => `<a href="#${k}"><span class="bulat">${ikon(i)}</span>${n}</a>`).join('')}</section>
    ${kartuTagihan(r)}
    <section class="kartu dua"><div><small>Sisa pokok pinjaman</small><b>${uang(r.sisaPokok)}</b></div>
      <div><small>Angsuran terbayar</small><b>${a.pinjaman.terbayar} dari ${a.pinjaman.tenor}</b></div><progress value="${a.pinjaman.terbayar}" max="${a.pinjaman.tenor}">${a.pinjaman.terbayar} dari ${a.pinjaman.tenor}</progress></section>
    <section class="kartu"><h2>Transaksi terakhir</h2><ul>${mutasi(a, r).slice(0, 4).map(baris).join('')}</ul>
      <a href="#mutasi">Lihat semua mutasi →</a></section>`,

  simpanan: (a, r) => `<section class="saldo"><span>Total simpanan</span><strong>${uang(r.total)}</strong></section>
    ${['pokok', 'wajib', 'sukarela'].map(k => `<details class="kartu"><summary><span>Simpanan ${k}</span><b>${uang(r.s[k])}</b></summary>
      <ul>${a.simpanan.filter(t => t.jenis === k).sort((x, y) => y.tgl - x.tgl).map(baris).join('')}</ul></details>`).join('')}`,

  pinjaman: (a, r) => `<section class="saldo"><span>Sisa yang harus dibayar</span><strong>${uang(r.sisaBayar)}</strong>
      <small>Pokok ${uang(r.sisaPokok)} dari ${uang(a.pinjaman.pokok)}</small></section>
    ${kartuTagihan(r)}
    <section class="kartu"><h2>Jadwal angsuran</h2><ul>${r.jadwal.map(j => {
      const lunas = j.ke <= a.pinjaman.terbayar;
      const st = lunas ? 'Lunas' : j.jatuhTempo < HARI_INI ? 'Menunggak' : 'Belum';
      return `<li><div><b>Ke-${j.ke} · ${rp(j.total)}</b><small>${tg(j.jatuhTempo)} · pokok ${rp(j.pokok)} + bunga ${rp(j.bunga)}</small></div><span class="status ${st}">${st}</span></li>`;
    }).join('')}</ul></section>
    ${simulasi()}
    <section class="kartu">${pengajuan[a.no]
      ? `<h2>Pengajuan terkirim (demo)</h2><p>${rp(pengajuan[a.no].jml)} selama ${pengajuan[a.no].tenor} bulan · <span class="status Belum">Menunggu</span></p>`
      : '<button class="tombol" id="ajukan" type="button">Ajukan sesuai simulasi</button>'}</section>`,

  mutasi: (a, r) => {
    const list = mutasi(a, r).filter(t => saring === 'semua' || (saring === 'pinjaman') === (t.jenis === 'pinjaman'));
    return `<div class="saring">${['semua', 'simpanan', 'pinjaman'].map(f => `<button type="button" data-f="${f}" class="${f === saring ? 'aktif' : ''}">${f}</button>`).join('')}</div>
      ${saring === 'simpanan' ? '' : kartuTagihan(r)}<section class="kartu"><ul>${list.map(baris).join('')}</ul></section>`;
  },

  profil: a => `<section class="kartu"><h2>Data saya</h2><dl>
      <dt>Nama</dt><dd>${a.nama}</dd><dt>Nomor anggota</dt><dd>${a.no}</dd>
      <dt>Alamat</dt><dd>${a.alamat}</dd><dt>Kode pos</dt><dd>${a.kodePos}</dd></dl>
      <p class="catatan">Ada data yang salah? Laporkan ke petugas di kantor CU.</p></section>
    <button class="tombol garis" id="keluar" type="button">Keluar</button>`
};

const PRIVAT = ['akun', 'simpanan', 'pinjaman', 'mutasi', 'profil'];
const MENU = [['akun', 'Akun', 'rumah'], ['simpanan', 'Simpanan', 'koin'], ['pinjaman', 'Pinjaman', 'berkas'], ['mutasi', 'Mutasi', 'tukar'], ['profil', 'Profil', 'orang']];

function hitungSimulasi() {
  if (!$('#hasil')) return null;
  const jml = Number($('#jml').value), tenor = Number($('#tenor').value);
  const sah = Number.isInteger(jml) && jml >= ATURAN.min && jml <= ATURAN.maks;
  if ($('#ajukan')) $('#ajukan').disabled = !sah;
  if (!sah) { $('#hasil').innerHTML = `<p class="galat">Isi antara ${rp(ATURAN.min)} dan ${rp(ATURAN.maks)}.</p>`; return null; }
  const j = jadwalAngsuran(jml, tenor, ATURAN.bungaPerBulan, HARI_INI);
  const akhir = j[j.length - 1].total;
  $('#hasil').innerHTML = `<div class="kotak"><small>Angsuran per bulan</small><strong>${rp(j[0].total)}</strong>
    ${akhir !== j[0].total ? `<small>Angsuran terakhir ${rp(akhir)}</small>` : ''}<small>Total bayar ${rp(jumlah(j.map(x => x.total)))}</small></div>`;
  return { jml, tenor };
}

function tampil() {
  let h = location.hash.slice(1) || 'beranda';
  if (!HALAMAN[h]) h = 'beranda';
  if (PRIVAT.includes(h) && !masuk) h = 'masuk';
  if (h === 'masuk' && masuk) h = 'akun';
  $('#atas').innerHTML = `<a class="merek" href="#beranda"><img src="gambar/logo.jpg" alt=""><span>CU Karya Kasih<br>Sejahtera</span></a>
    <a class="pil" href="#${masuk ? 'akun' : 'masuk'}">${masuk ? 'Akun' : 'Masuk'}</a>`;
  $('#isi').innerHTML = HALAMAN[h](masuk, masuk && ringkas(masuk));
  $('#bawah').hidden = !masuk;
  $('#bawah').innerHTML = MENU.map(([k, n, i]) => `<a href="#${k}" class="${k === h ? 'aktif' : ''}"><span>${ikon(i)}</span>${n}</a>`).join('');
  hitungSimulasi();
}

document.addEventListener('input', e => { if (e.target.matches('#jml, #tenor')) hitungSimulasi(); });
document.addEventListener('submit', e => {
  e.preventDefault();
  const a = ANGGOTA.find(x => x.no === $('#no').value.trim().toUpperCase() && x.pin === $('#pin').value);
  if (!a) { $('#salah').textContent = 'Nomor anggota atau PIN salah.'; return; }
  masuk = a; simpan('no', a.no); location.hash = 'akun';
});
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'mata') { lihat = !lihat; tampil(); }
  if (t.dataset.f) { saring = t.dataset.f; tampil(); }
  if (t.id === 'keluar') { masuk = null; lihat = true; simpan('no', null); location.hash = 'beranda'; }
  if (t.id === 'ajukan') { const s = hitungSimulasi(); if (s) { pengajuan[masuk.no] = s; tampil(); } }
});
window.addEventListener('hashchange', () => { tampil(); window.scrollTo(0, 0); });
tampil();
