import { NASKAH, pesanHapus } from './naskah.js';
import { e, formatWaktu } from './teks.js';
import type { GaleriItem, Karya, Kilas, Kreator } from './data.js';

export type HalamanAktif = 'beranda' | 'karya' | 'dasbor' | 'lain';
export type SubAktif = 'dasbor' | 'karya' | 'profil' | 'sandi';

type Rangka = {
  judul: string;
  masuk: boolean;
  halaman: HalamanAktif;
  sub?: SubAktif;
  noindex: boolean;
  csrf: string;
  isi: string;
  dialog?: string;
};

function nav(aktif: HalamanAktif, masuk: boolean): string {
  const item = (hal: HalamanAktif, href: string, label: string) =>
    `<a href="${href}"${aktif === hal ? ' aria-current="page"' : ''}>${label}</a>`;
  const dasbor = masuk ? item('dasbor', '/dasbor', 'Dasbor') : '';
  return `<nav class="nav" aria-label="Utama">${item('beranda', '/', 'Beranda')}${item('karya', '/karya', 'Karya')}${dasbor}</nav>`;
}

function aksiHeader(masuk: boolean, csrf: string): string {
  if (!masuk) {
    return `<div class="header-actions"><a class="btn btn-ghost" href="/masuk">Masuk</a><a class="btn btn-primary" href="/daftar">Daftar</a></div>`;
  }
  return `<div class="header-actions"><form method="post" action="/keluar" data-jaga><input type="hidden" name="csrf" value="${e(csrf)}"><button class="btn btn-ghost" type="submit">Keluar</button></form></div>`;
}

function subnav(aktif: SubAktif): string {
  const item = (id: SubAktif, href: string, label: string) =>
    `<a href="${href}"${aktif === id ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<nav class="subnav" aria-label="Dasbor">${item('dasbor', '/dasbor', 'Dasbor')}${item('karya', '/dasbor/karya', 'Karyaku')}${item('profil', '/dasbor/profil', 'Profil')}${item('sandi', '/dasbor/sandi', 'Kata sandi')}</nav>`;
}

export function kerangka(r: Rangka): string {
  const robot = r.noindex ? '<meta name="robots" content="noindex">' : '';
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${robot}
<title>${e(r.judul)}</title>
<link rel="stylesheet" href="/gaya.css">
</head>
<body data-simpan-gagal="${e(NASKAH.simpanGagal)}">
<a class="skip" href="#isi">Loncat ke isi</a>
<header class="site-header"><a class="brand" href="/">Portofolio</a>${nav(r.halaman, r.masuk)}${aksiHeader(r.masuk, r.csrf)}</header>
${r.sub ? subnav(r.sub) : ''}
<main id="isi" class="wrap">${r.isi}</main>
${r.dialog ?? ''}
<footer class="site-footer"><p>Portofolio</p></footer>
<script src="/aplikasi.js"></script>
</body>
</html>`;
}

export function kotak(jenis: 'ok' | 'galat' | 'jaringan', baris: string[], fokus = false): string {
  if (baris.length === 0) return '';
  const kelas = jenis === 'ok' ? 'alert-ok' : jenis === 'jaringan' ? 'alert-net' : 'alert-error';
  const isi = baris.map((b) => `<p>${e(b)}</p>`).join('');
  return `<div class="alert ${kelas}" role="alert"${fokus ? ' tabindex="-1" autofocus' : ''}>${isi}</div>`;
}

export function dariKilas(kilas: Kilas | null): string {
  if (!kilas) return '';
  if (kilas.jenis === 'galat') return kotak('galat', kilas.baris, true);
  return kotak(kilas.jenis === 'ok' ? 'ok' : 'jaringan', [kilas.teks], true);
}

function ringkasGalat(galat: Record<string, string>): string {
  const n = Object.keys(galat).length;
  if (n < 2) return '';
  return kotak('galat', [NASKAH.periksaIsian], true);
}

function bidang(o: {
  id: string;
  nama: string;
  label: string;
  tipe: string;
  nilai?: string;
  wajib?: boolean;
  bantuan?: string;
  galat?: string;
  fokus?: boolean;
  ekstra?: string;
  banyak?: boolean;
}): string {
  const bantuanId = `${o.id}-bantuan`;
  const galatId = `${o.id}-galat`;
  const described = [o.bantuan ? bantuanId : '', o.galat ? galatId : ''].filter(Boolean).join(' ');
  const nilai = o.tipe === 'password' || o.tipe === 'file' ? '' : ` value="${e(o.nilai ?? '')}"`;
  const invalid = o.galat ? ' aria-invalid="true"' : '';
  const fokus = o.fokus ? ' autofocus' : '';
  const banyak = o.banyak ? ' multiple' : '';
  const accept = o.tipe === 'file' ? ' accept="image/jpeg,image/png,image/webp"' : '';
  return `<div class="field${o.galat ? ' error' : ''}">
<label for="${o.id}">${e(o.label)}${o.wajib ? ' <span class="req">wajib</span>' : ''}</label>
<input id="${o.id}" name="${o.nama}" type="${o.tipe}"${nilai}${described ? ` aria-describedby="${described}"` : ''}${invalid}${fokus}${banyak}${accept}${o.ekstra ?? ''}>
${o.bantuan ? `<p class="hint" id="${bantuanId}">${e(o.bantuan)}</p>` : ''}
${o.galat ? `<p class="err" id="${galatId}">${e(o.galat)}</p>` : ''}
</div>`;
}

function area(o: {
  id: string;
  nama: string;
  label: string;
  nilai: string;
  bantuan?: string;
  galat?: string;
  fokus?: boolean;
}): string {
  const bantuanId = `${o.id}-bantuan`;
  const galatId = `${o.id}-galat`;
  const described = [o.bantuan ? bantuanId : '', o.galat ? galatId : ''].filter(Boolean).join(' ');
  return `<div class="field${o.galat ? ' error' : ''}">
<label for="${o.id}">${e(o.label)}</label>
<textarea id="${o.id}" name="${o.nama}" rows="6"${described ? ` aria-describedby="${described}"` : ''}${o.galat ? ' aria-invalid="true"' : ''}${o.fokus ? ' autofocus' : ''}>${e(o.nilai)}</textarea>
${o.bantuan ? `<p class="hint" id="${bantuanId}">${e(o.bantuan)}</p>` : ''}
${o.galat ? `<p class="err" id="${galatId}">${e(o.galat)}</p>` : ''}
</div>`;
}

function satuFokus(galat: Record<string, string>, kunci: string): boolean {
  const daftar = Object.keys(galat);
  return daftar.length === 1 && daftar[0] === kunci;
}

export function kartuPublik(k: Karya): string {
  const sampul = k.sampulId
    ? `<a class="cover" href="/karya/${e(k.slug)}"><img src="/berkas/${e(k.sampulId)}" alt="${e(k.judul)}"></a>`
    : '';
  return `<article class="card">${sampul}<div class="card-body"><h3><a href="/karya/${e(k.slug)}">${e(k.judul)}</a></h3><p class="meta"><a class="creator" href="/kreator/${e(k.slugProfil)}">${e(k.namaKreator)}</a>${k.kategori ? ` · ${e(k.kategori)}` : ''}${k.tahun ? ` · ${k.tahun}` : ''}</p><p class="summary">${e(k.ringkasan ?? '')}</p></div></article>`;
}

function kisi(karya: Karya[]): string {
  return `<div class="grid">${karya.map(kartuPublik).join('')}</div>`;
}

export function halamanBeranda(karya: Karya[], masuk: boolean, csrf: string): string {
  const isi =
    karya.length === 0
      ? `<h1 class="page-title">Karya dari para kreator.</h1><p class="empty">${e(NASKAH.belumAdaKarya)}</p>`
      : `<h1 class="page-title">Karya dari para kreator.</h1>${kisi(karya)}<p class="pager"><a href="/karya">${e(NASKAH.lihatSemua)}</a></p>`;
  return kerangka({ judul: 'Portofolio', masuk, halaman: 'beranda', noindex: false, csrf, isi });
}

export function halamanDaftar(o: {
  karya: Karya[];
  kategori: { tampilan: string; kunci: string }[];
  aktif: string | null;
  halaman: number;
  jumlah: number;
  masuk: boolean;
  csrf: string;
}): string {
  const kosongTotal = o.jumlah === 0 && !o.aktif;
  const saringan = ['<a class="chip" href="/karya" aria-pressed="' + (o.aktif ? 'false' : 'true') + '">Semua</a>']
    .concat(
      o.kategori.map((k) => {
        const href = `/karya?kategori=${encodeURIComponent(k.tampilan)}`;
        const tekan = o.aktif === k.kunci ? 'true' : 'false';
        return `<a class="chip" href="${href}" aria-pressed="${tekan}">${e(k.tampilan)}</a>`;
      }),
    )
    .join('');
  let tubuh = '';
  if (kosongTotal) tubuh = `<p class="empty">${e(NASKAH.belumAdaKarya)}</p>`;
  else if (o.karya.length === 0) tubuh = `<p class="empty">${e(NASKAH.saringanPublik)}</p>`;
  else tubuh = kisi(o.karya);
  const halamanMaks = Math.max(1, Math.ceil(o.jumlah / 12));
  let pager = '';
  if (o.jumlah > 0) {
    const href = (n: number) => {
      const p = new URLSearchParams();
      const tampilan = o.kategori.find((k) => k.kunci === o.aktif)?.tampilan;
      if (tampilan) p.set('kategori', tampilan);
      if (n > 1) p.set('halaman', String(n));
      const s = p.toString();
      return s ? `/karya?${s}` : '/karya';
    };
    const sebelum =
      o.halaman <= 1
        ? '<span class="btn btn-ghost" aria-disabled="true">Sebelumnya</span>'
        : `<a class="btn btn-ghost" href="${href(o.halaman - 1)}">Sebelumnya</a>`;
    const berikut =
      o.halaman >= halamanMaks
        ? '<span class="btn btn-ghost" aria-disabled="true">Berikutnya</span>'
        : `<a class="btn btn-ghost" href="${href(o.halaman + 1)}">Berikutnya</a>`;
    pager = `<nav class="pager" aria-label="Halaman">${sebelum}<p>Halaman ${o.halaman}</p>${berikut}</nav>`;
  }
  const isi = `<h1 class="page-title">Karya</h1><div class="filters" role="group" aria-label="Saringan kategori">${saringan}</div>${tubuh}${pager}`;
  return kerangka({ judul: 'Karya — Portofolio', masuk: o.masuk, halaman: 'karya', noindex: false, csrf: o.csrf, isi });
}

function tautanBaru(href: string, label: string): string {
  return `<a href="${e(href)}" target="_blank" rel="noopener noreferrer">${e(label)} <span class="sr-only">membuka tab baru</span></a>`;
}

export function halamanDetail(k: Karya, galeri: GaleriItem[], masuk: boolean, csrf: string): string {
  const sampul = k.sampulId
    ? `<img class="detail-cover" src="/berkas/${e(k.sampulId)}" alt="${e(k.judul)}">`
    : '';
  const peran = k.peran ? `<p class="meta">Peran: ${e(k.peran)}</p>` : '';
  const tautan = [
    k.tautanDemo ? tautanBaru(k.tautanDemo, 'Demo') : '',
    k.tautanSumber ? tautanBaru(k.tautanSumber, 'Sumber') : '',
  ]
    .filter(Boolean)
    .join('');
  const gambar =
    galeri.length === 0
      ? ''
      : `<ul class="gallery">${galeri
          .map(
            (item, i) =>
              `<li><img src="/berkas/${e(item.berkasId)}" alt="${e(k.judul)}, galeri ${i + 1}"></li>`,
          )
          .join('')}</ul>`;
  const isi = `${sampul}<h1 class="page-title">${e(k.judul)}</h1><p class="meta"><a class="creator" href="/kreator/${e(k.slugProfil)}">${e(k.namaKreator)}</a>${k.kategori ? ` · ${e(k.kategori)}` : ''}${k.tahun ? ` · ${k.tahun}` : ''}</p><p class="lead">${e(k.ringkasan ?? '')}</p><div class="prose">${e(k.deskripsi ?? '')}</div>${peran}${tautan ? `<div class="link-row">${tautan}</div>` : ''}${gambar}`;
  return kerangka({
    judul: `${k.judul} — ${k.namaKreator}`,
    masuk,
    halaman: 'lain',
    noindex: false,
    csrf,
    isi,
  });
}

export function halamanProfilPublik(kreator: Kreator, karya: Karya[], masuk: boolean, csrf: string): string {
  const foto = kreator.fotoId
    ? `<img class="avatar" src="/berkas/${e(kreator.fotoId)}" alt="${e(kreator.namaTampilan)}">`
    : '';
  const peran = kreator.peran ? `<p class="meta">${e(kreator.peran)}</p>` : '';
  const kalimat = kreator.kalimat ? `<p>${e(kreator.kalimat)}</p>` : '';
  const tentang = kreator.tentang
    ? `<div class="prose">${e(kreator.tentang)}</div>`
    : `<p class="empty">${e(NASKAH.belumAdaInformasi)}</p>`;
  const kontak: string[] = [];
  if (kreator.emailKontak) kontak.push(`<li><a href="mailto:${e(kreator.emailKontak)}">${e(kreator.emailKontak)}</a></li>`);
  if (kreator.lokasi) kontak.push(`<li>${e(kreator.lokasi)}</li>`);
  for (const tautan of kreator.tautan) {
    kontak.push(`<li>${tautanBaru(tautan.url, tautan.label)}</li>`);
  }
  const blokKontak =
    kontak.length === 0
      ? `<p class="empty">${e(NASKAH.kontakKosong)}</p>`
      : `<ul class="contact">${kontak.join('')}</ul>`;
  const unggulan = karya.filter((k) => k.unggulan).slice(0, 3);
  const idUnggulan = new Set(unggulan.map((k) => k.id));
  const lain = karya.filter((k) => !idUnggulan.has(k.id));
  let blokKarya = '';
  if (karya.length === 0) blokKarya = `<h2 class="section-title">Karya</h2><p class="empty">${e(NASKAH.belumAdaKarya)}</p>`;
  else if (unggulan.length === 0) blokKarya = `<h2 class="section-title">Karya</h2>${kisi(karya)}`;
  else {
    blokKarya = `<h2 class="section-title">Unggulan</h2>${kisi(unggulan)}`;
    if (lain.length > 0) blokKarya += `<h2 class="section-title">Karya lain</h2>${kisi(lain)}`;
  }
  const isi = `<div class="profile-head">${foto}<div><h1 class="page-title">${e(kreator.namaTampilan)}</h1>${peran}${kalimat}</div></div><h2 class="section-title">Tentang</h2>${tentang}<h2 class="section-title">Kontak</h2>${blokKontak}${blokKarya}`;
  return kerangka({
    judul: `${kreator.namaTampilan} — Portofolio`,
    masuk,
    halaman: 'lain',
    noindex: false,
    csrf,
    isi,
  });
}

export function halamanTidakAda(masuk: boolean, csrf: string, dasbor: boolean): string {
  const tautan = dasbor
    ? `<p><a href="/dasbor/karya">${e(NASKAH.kembaliKaryaku)}</a></p>`
    : `<p><a href="/">${e(NASKAH.kembaliBeranda)}</a></p>`;
  const isi = `<h1 class="page-title">${e(NASKAH.tidakDitemukan)}</h1>${tautan}`;
  return kerangka({
    judul: 'Halaman tidak ditemukan — Portofolio',
    masuk,
    halaman: dasbor ? 'dasbor' : 'lain',
    sub: dasbor ? 'karya' : undefined,
    noindex: dasbor,
    csrf,
    isi,
  });
}

export function halamanMuatGagal(dasbor: boolean): string {
  const isi = kotak('jaringan', [NASKAH.muatGagal], true);
  return kerangka({
    judul: 'Portofolio',
    masuk: false,
    halaman: 'lain',
    noindex: dasbor,
    csrf: '',
    isi,
  });
}

export function halamanMasuk(o: {
  email: string;
  lanjut: string;
  galat: Record<string, string>;
  umum: string | null;
  jaringan: boolean;
  csrf: string;
}): string {
  const banyak = Object.keys(o.galat).length > 1;
  const atas = [
    o.jaringan ? kotak('jaringan', [NASKAH.simpanGagal], !banyak && !o.umum) : '',
    o.umum ? kotak('galat', [o.umum], Object.keys(o.galat).length === 0) : '',
    ringkasGalat(o.galat),
  ].join('');
  const isi = `<div class="wrap-form"><h1 class="page-title">Masuk</h1><form class="form" method="post" action="/masuk" data-jaga>${atas}
<input type="hidden" name="csrf" value="${e(o.csrf)}"><input type="hidden" name="lanjut" value="${e(o.lanjut)}">
${bidang({ id: 'email', nama: 'email', label: 'Email', tipe: 'email', nilai: o.email, wajib: true, galat: o.galat.email, fokus: satuFokus(o.galat, 'email'), ekstra: ' autocomplete="username" maxlength="254"' })}
${bidang({ id: 'kata_sandi', nama: 'kata_sandi', label: 'Kata sandi', tipe: 'password', wajib: true, galat: o.galat.sandi, fokus: satuFokus(o.galat, 'sandi'), ekstra: ' autocomplete="current-password"' })}
<div class="actions"><button class="btn btn-primary" type="submit">Masuk</button></div>
<p><a href="/daftar">Buat akun</a></p></form></div>`;
  return kerangka({ judul: 'Masuk — Portofolio', masuk: false, halaman: 'lain', noindex: true, csrf: o.csrf, isi });
}

export function halamanAkun(o: {
  nama: string;
  email: string;
  galat: Record<string, string>;
  jaringan: boolean;
  csrf: string;
}): string {
  const isi = `<div class="wrap-form"><h1 class="page-title">Daftar</h1><form class="form" method="post" action="/daftar" data-jaga>
${o.jaringan ? kotak('jaringan', [NASKAH.simpanGagal], Object.keys(o.galat).length === 0) : ''}${ringkasGalat(o.galat)}
<input type="hidden" name="csrf" value="${e(o.csrf)}">
${bidang({ id: 'nama', nama: 'nama_tampilan', label: 'Nama tampilan', tipe: 'text', nilai: o.nama, wajib: true, galat: o.galat.nama, fokus: satuFokus(o.galat, 'nama'), ekstra: ' maxlength="60"' })}
${bidang({ id: 'email', nama: 'email', label: 'Email', tipe: 'email', nilai: o.email, wajib: true, galat: o.galat.email, fokus: satuFokus(o.galat, 'email'), ekstra: ' autocomplete="username" maxlength="254"' })}
${bidang({ id: 'sandi', nama: 'kata_sandi', label: 'Kata sandi', tipe: 'password', wajib: true, bantuan: '10–72 karakter, memuat huruf dan angka.', galat: o.galat.sandi, fokus: satuFokus(o.galat, 'sandi'), ekstra: ' autocomplete="new-password"' })}
${bidang({ id: 'ulang', nama: 'ulang_sandi', label: 'Ulangi kata sandi', tipe: 'password', wajib: true, galat: o.galat.ulang, fokus: satuFokus(o.galat, 'ulang'), ekstra: ' autocomplete="new-password"' })}
<div class="actions"><button class="btn btn-primary" type="submit">Daftar</button></div></form></div>`;
  return kerangka({ judul: 'Daftar — Portofolio', masuk: false, halaman: 'lain', noindex: true, csrf: o.csrf, isi });
}

export function halamanDasbor(o: {
  hitung: { semua: number; terbit: number; draf: number; unggulan: number };
  terakhir: Karya[];
  csrf: string;
  kilas: Kilas | null;
}): string {
  const angka = [
    ['Semua karya', o.hitung.semua],
    ['Terbit', o.hitung.terbit],
    ['Draf', o.hitung.draf],
    ['Unggulan', o.hitung.unggulan],
  ]
    .map(([label, n]) => `<article class="stat"><b>${n}</b><span>${label}</span></article>`)
    .join('');
  const kosong =
    o.hitung.semua === 0
      ? `<p class="empty">${e(NASKAH.belumAdaKarya)} <a href="/dasbor/karya/baru">${e(NASKAH.buatPertama)}</a></p>`
      : '';
  const daftar =
    o.terakhir.length === 0
      ? ''
      : `<h2 class="section-title">Terakhir diubah</h2><ul class="recent">${o.terakhir
          .map(
            (k) =>
              `<li><a href="/dasbor/karya/${e(k.id)}">${e(k.judul)}</a><span class="status ${k.status === 'terbit' ? 'status-terbit' : 'status-draf'}">${k.status === 'terbit' ? 'Terbit' : 'Draf'}</span><span>${e(formatWaktu(k.diubahPada))}</span></li>`,
          )
          .join('')}</ul>`;
  const isi = `<h1 class="page-title">Dasbor</h1>${dariKilas(o.kilas)}<div class="stats">${angka}</div>${kosong}${daftar}`;
  return kerangka({
    judul: 'Dasbor — Portofolio',
    masuk: true,
    halaman: 'dasbor',
    sub: 'dasbor',
    noindex: true,
    csrf: o.csrf,
    isi,
  });
}

function queryKarya(status: string, q: string, hapus?: string): string {
  const p = new URLSearchParams();
  if (status !== 'semua') p.set('status', status);
  if (q) p.set('q', q);
  if (hapus) p.set('hapus', hapus);
  const s = p.toString();
  return s ? `?${s}` : '';
}

export function halamanKaryaku(o: {
  karya: Karya[];
  adaKarya: boolean;
  status: 'semua' | 'draf' | 'terbit';
  q: string;
  csrf: string;
  kilas: Kilas | null;
  hapus: Karya | null;
}): string {
  const chip = (id: 'semua' | 'draf' | 'terbit', label: string) => {
    const href = `/dasbor/karya${queryKarya(id, o.q)}`;
    return `<a class="chip" href="${href}" aria-pressed="${o.status === id ? 'true' : 'false'}">${label}</a>`;
  };
  const baris = o.karya
    .map((k, indeks) => {
      const sampul = k.sampulId
        ? `<img class="thumb" src="/berkas/${e(k.sampulId)}" alt="${e(k.judul)}">`
        : '<div class="thumb"></div>';
      const dasar = (aksi: string, label: string, primer = false) =>
        `<form method="post" action="/dasbor/karya/${aksi}" data-jaga><input type="hidden" name="csrf" value="${e(o.csrf)}"><input type="hidden" name="id" value="${e(k.id)}"><input type="hidden" name="status" value="${e(o.status)}"><input type="hidden" name="q" value="${e(o.q)}"><button class="btn btn-small ${primer ? 'btn-primary' : 'btn-ghost'}" type="submit">${label}</button></form>`;
      const naik =
        indeks === 0
          ? '<button class="btn btn-small btn-ghost" type="button" disabled>Naik</button>'
          : dasar('naik', 'Naik');
      const turun =
        indeks === o.karya.length - 1
          ? '<button class="btn btn-small btn-ghost" type="button" disabled>Turun</button>'
          : dasar('turun', 'Turun');
      const unggul = k.unggulan ? dasar('unggulan', 'Cabut') : dasar('unggulan', 'Jadikan unggulan');
      const terbit = k.status === 'terbit' ? dasar('tarik', 'Tarik') : dasar('terbit', 'Terbitkan', true);
      const hapusHref = `/dasbor/karya${queryKarya(o.status, o.q, k.id)}`;
      return `<article class="row">${sampul}<div><h3><a href="/dasbor/karya/${e(k.id)}">${e(k.judul)}</a></h3><dl class="facts"><div><dt>Kategori</dt><dd>${e(k.kategori ?? '')}</dd></div><div><dt>Status</dt><dd><span class="status ${k.status === 'terbit' ? 'status-terbit' : 'status-draf'}">${k.status === 'terbit' ? 'Terbit' : 'Draf'}</span></dd></div><div><dt>Unggulan</dt><dd>${k.unggulan ? 'Ya' : 'Tidak'}</dd></div><div><dt>Diperbarui</dt><dd>${e(formatWaktu(k.diubahPada))}</dd></div></dl><div class="actions"><a class="btn btn-small btn-ghost" href="/dasbor/karya/${e(k.id)}">Ubah</a>${naik}${turun}${unggulanForm(unggul)}${terbit}<a class="btn btn-small btn-danger" href="${hapusHref}">Hapus</a></div></div></article>`;
    })
    .join('');
  const kosong = !o.adaKarya
    ? `<p class="empty">${e(NASKAH.belumAdaKarya)}</p>`
    : o.karya.length === 0
      ? `<p class="empty">${e(NASKAH.saringanDasbor)}</p>`
      : `<div class="stack">${baris}</div>`;
  const isi = `<h1 class="page-title">Karyaku</h1>${dariKilas(o.kilas)}<form class="toolbar" method="get" action="/dasbor/karya" role="search"><div class="filters" role="group" aria-label="Saringan status">${chip('semua', 'Semua')}${chip('draf', 'Draf')}${chip('terbit', 'Terbit')}</div><div class="field"><label for="q">Cari judul</label><input id="q" name="q" type="search" value="${e(o.q)}">${o.status !== 'semua' ? `<input type="hidden" name="status" value="${e(o.status)}">` : ''}</div></form><p><a class="btn btn-primary" href="/dasbor/karya/baru">Karya baru</a></p>${kosong}`;
  const dialog = o.hapus
    ? `<div class="dialog-layer"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="hapus-judul"><h3 id="hapus-judul">${e(pesanHapus(o.hapus.judul))}</h3><div class="actions"><a class="btn btn-ghost" id="batal-hapus" href="/dasbor/karya${queryKarya(o.status, o.q)}" autofocus>Batal</a><form method="post" action="/dasbor/karya/hapus" data-jaga><input type="hidden" name="csrf" value="${e(o.csrf)}"><input type="hidden" name="id" value="${e(o.hapus.id)}"><input type="hidden" name="status" value="${e(o.status)}"><input type="hidden" name="q" value="${e(o.q)}"><button class="btn btn-danger" type="submit">Hapus</button></form></div></div></div>`
    : '';
  return kerangka({
    judul: 'Karyaku — Portofolio',
    masuk: true,
    halaman: 'dasbor',
    sub: 'karya',
    noindex: true,
    csrf: o.csrf,
    isi,
    dialog,
  });
}

function unggulanForm(html: string): string {
  return html;
}

export type FormKarya = {
  baru: boolean;
  status: 'draf' | 'terbit';
  judul: string;
  slug: string;
  ringkasan: string;
  deskripsi: string;
  kategori: string;
  tahun: string;
  peran: string;
  tautanDemo: string;
  tautanSumber: string;
  unggulan: boolean;
  sampulId: string | null;
  galeri: GaleriItem[];
  galat: Record<string, string>;
  jaringan: boolean;
  kilas: Kilas | null;
  csrf: string;
  id: string | null;
};

export function halamanForm(f: FormKarya): string {
  const aksi = f.baru ? '/dasbor/karya/baru' : `/dasbor/karya/${e(f.id ?? '')}`;
  const judulHal = f.baru ? 'Karya baru' : 'Ubah karya';
  const sampul = f.sampulId
    ? `<img class="thumb" src="/berkas/${e(f.sampulId)}" alt="${e(f.judul || 'Sampul')}"><button class="btn btn-small btn-ghost" name="aksi" value="keluarkan-sampul" type="submit">Keluarkan</button>`
    : '';
  const galeri = f.galeri
    .map(
      (item, i) =>
        `<li><img src="/berkas/${e(item.berkasId)}" alt="${e(f.judul || 'Karya')}, galeri ${i + 1}"><button class="btn btn-small btn-ghost" name="aksi" value="keluarkan-galeri:${e(item.id)}" type="submit">Keluarkan</button></li>`,
    )
    .join('');
  const tombol =
    f.status === 'terbit'
      ? '<button class="btn btn-ghost" name="aksi" value="tarik" type="submit">Tarik</button><button class="btn btn-primary" name="aksi" value="simpan" type="submit">Simpan</button>'
      : '<button class="btn btn-primary" name="aksi" value="draf" type="submit">Simpan draf</button><button class="btn btn-ghost" name="aksi" value="terbit" type="submit">Terbitkan</button>';
  const isi = `<div class="wrap-form"><h1 class="page-title">${judulHal}</h1><form class="form" method="post" action="${aksi}" enctype="multipart/form-data" data-jaga>
${f.jaringan ? kotak('jaringan', [NASKAH.simpanGagal], Object.keys(f.galat).length === 0) : ''}${dariKilas(f.kilas)}${ringkasGalat(f.galat)}
<input type="hidden" name="csrf" value="${e(f.csrf)}">
<p class="meta">Status: ${f.status === 'terbit' ? 'Terbit' : 'Draf'}</p>
${bidang({ id: 'judul', nama: 'judul', label: 'Judul', tipe: 'text', nilai: f.judul, wajib: true, bantuan: '3–80 karakter.', galat: f.galat.judul, fokus: satuFokus(f.galat, 'judul') })}
${bidang({ id: 'slug', nama: 'slug', label: 'Slug', tipe: 'text', nilai: f.slug, wajib: true, bantuan: 'Mengubah alamat membuat tautan lama tidak ditemukan.', galat: f.galat.slug, fokus: satuFokus(f.galat, 'slug') })}
${bidang({ id: 'ringkasan', nama: 'ringkasan', label: 'Ringkasan', tipe: 'text', nilai: f.ringkasan, bantuan: 'Wajib saat terbit. 20–160 karakter.', galat: f.galat.ringkasan, fokus: satuFokus(f.galat, 'ringkasan') })}
${area({ id: 'deskripsi', nama: 'deskripsi', label: 'Deskripsi', nilai: f.deskripsi, bantuan: 'Wajib saat terbit. 50–5000 karakter. Baris baru disimpan.', galat: f.galat.deskripsi, fokus: satuFokus(f.galat, 'deskripsi') })}
${bidang({ id: 'kategori', nama: 'kategori', label: 'Kategori', tipe: 'text', nilai: f.kategori, bantuan: 'Wajib saat terbit. 2–30 karakter. Satu nilai.', galat: f.galat.kategori, fokus: satuFokus(f.galat, 'kategori') })}
${bidang({ id: 'tahun', nama: 'tahun', label: 'Tahun', tipe: 'number', nilai: f.tahun, bantuan: 'Wajib saat terbit. 1990 sampai tahun depan.', galat: f.galat.tahun, fokus: satuFokus(f.galat, 'tahun') })}
${bidang({ id: 'peran', nama: 'peran', label: 'Peran', tipe: 'text', nilai: f.peran, bantuan: 'Boleh kosong, atau 2–60 karakter.', galat: f.galat.peran, fokus: satuFokus(f.galat, 'peran') })}
${bidang({ id: 'tautan_demo', nama: 'tautan_demo', label: 'Tautan demo', tipe: 'url', nilai: f.tautanDemo, bantuan: 'Boleh kosong. Harus diawali https://', galat: f.galat.tautanDemo, fokus: satuFokus(f.galat, 'tautanDemo') })}
${bidang({ id: 'tautan_sumber', nama: 'tautan_sumber', label: 'Tautan sumber', tipe: 'url', nilai: f.tautanSumber, bantuan: 'Boleh kosong. Harus diawali https://', galat: f.galat.tautanSumber, fokus: satuFokus(f.galat, 'tautanSumber') })}
${bidang({ id: 'sampul', nama: 'sampul', label: 'Sampul', tipe: 'file', bantuan: 'JPG, PNG, atau WebP. Maksimal 5 MB.', galat: f.galat.sampul, fokus: satuFokus(f.galat, 'sampul') })}
${sampul}
${bidang({ id: 'galeri', nama: 'galeri', label: 'Galeri', tipe: 'file', banyak: true, bantuan: 'Paling banyak 8 gambar. JPG, PNG, atau WebP. Maksimal 5 MB.', galat: f.galat.galeri, fokus: satuFokus(f.galat, 'galeri') })}
${galeri ? `<ul class="gallery">${galeri}</ul>` : ''}
<div class="checkline"><input id="unggulan" name="unggulan" type="checkbox"${f.unggulan ? ' checked' : ''}${satuFokus(f.galat, 'unggulan') ? ' autofocus' : ''}><label for="unggulan">Jadikan unggulan</label></div>
${f.galat.unggulan ? `<p class="err">${e(f.galat.unggulan)}</p>` : ''}
<p class="hint">Untuk menerbitkan, lengkapi ringkasan, deskripsi, kategori, tahun, dan sampul.</p>
<div class="actions">${tombol}<a class="btn btn-ghost" href="/dasbor/karya">Batal</a></div>
</form></div>`;
  return kerangka({
    judul: `${judulHal} — Portofolio`,
    masuk: true,
    halaman: 'dasbor',
    sub: 'karya',
    noindex: true,
    csrf: f.csrf,
    isi,
  });
}

export type BarisTautan = { label: string; url: string };

export function halamanProfilSaya(o: {
  emailAkun: string;
  nama: string;
  slug: string;
  peran: string;
  kalimat: string;
  tentang: string;
  emailKontak: string;
  lokasi: string;
  tautan: BarisTautan[];
  fotoId: string | null;
  galat: Record<string, string>;
  jaringan: boolean;
  kilas: Kilas | null;
  csrf: string;
}): string {
  const foto = o.fotoId
    ? `<img class="thumb avatar" src="/berkas/${e(o.fotoId)}" alt="${e(o.nama)}"><button class="btn btn-small btn-ghost" name="aksi" value="keluarkan-foto" type="submit">Keluarkan</button>`
    : '';
  const baris = o.tautan
    .map(
      (item, i) => `<div class="split">
${bidang({ id: `label${i}`, nama: 'tautan_label', label: i === 0 ? 'Label tautan' : `Label tautan ${i + 1}`, tipe: 'text', nilai: item.label, bantuan: '2–30 karakter.', galat: o.galat[`label${i}`], fokus: satuFokus(o.galat, `label${i}`) })}
${bidang({ id: `url${i}`, nama: 'tautan_url', label: i === 0 ? 'URL' : `URL ${i + 1}`, tipe: 'url', nilai: item.url, bantuan: 'Harus diawali https://', galat: o.galat[`url${i}`], fokus: satuFokus(o.galat, `url${i}`) })}
<button class="btn btn-small btn-ghost" name="aksi" value="hapus-tautan:${i}" type="submit">Hapus tautan</button>
</div>`,
    )
    .join('');
  const tambah =
    o.tautan.length >= 5
      ? '<button class="btn btn-ghost" type="button" disabled>Tambah tautan</button>'
      : '<button class="btn btn-ghost" name="aksi" value="tambah" type="submit">Tambah tautan</button>';
  const isi = `<div class="wrap-form"><h1 class="page-title">Profil saya</h1><form class="form" method="post" action="/dasbor/profil" enctype="multipart/form-data" data-jaga>
${o.jaringan ? kotak('jaringan', [NASKAH.simpanGagal], Object.keys(o.galat).length === 0) : ''}${dariKilas(o.kilas)}${ringkasGalat(o.galat)}
${o.galat.tautan ? `<p class="err">${e(o.galat.tautan)}</p>` : ''}
<input type="hidden" name="csrf" value="${e(o.csrf)}">
${bidang({ id: 'nama', nama: 'nama_tampilan', label: 'Nama tampilan', tipe: 'text', nilai: o.nama, wajib: true, galat: o.galat.nama, fokus: satuFokus(o.galat, 'nama') })}
${bidang({ id: 'slug', nama: 'slug_profil', label: 'Slug profil', tipe: 'text', nilai: o.slug, wajib: true, bantuan: 'Mengubah alamat membuat tautan lama tidak ditemukan.', galat: o.galat.slug, fokus: satuFokus(o.galat, 'slug') })}
<div class="field readonly"><label for="email_akun">Email akun</label><input id="email_akun" value="${e(o.emailAkun)}" readonly><p class="hint">Email akun tidak dapat diubah.</p></div>
${bidang({ id: 'peran', nama: 'peran', label: 'Peran', tipe: 'text', nilai: o.peran, bantuan: 'Boleh kosong, atau 2–80 karakter.', galat: o.galat.peran, fokus: satuFokus(o.galat, 'peran') })}
${bidang({ id: 'kalimat', nama: 'kalimat', label: 'Kalimat pengantar', tipe: 'text', nilai: o.kalimat, bantuan: 'Boleh kosong, atau 10–140 karakter.', galat: o.galat.kalimat, fokus: satuFokus(o.galat, 'kalimat') })}
${area({ id: 'tentang', nama: 'tentang', label: 'Tentang', nilai: o.tentang, bantuan: 'Boleh kosong. Maksimal 3000 karakter.', galat: o.galat.tentang, fokus: satuFokus(o.galat, 'tentang') })}
${bidang({ id: 'email_kontak', nama: 'email_kontak', label: 'Email kontak', tipe: 'email', nilai: o.emailKontak, bantuan: 'Boleh kosong. Boleh tampil di profil publik.', galat: o.galat.emailKontak, fokus: satuFokus(o.galat, 'emailKontak') })}
${bidang({ id: 'lokasi', nama: 'lokasi', label: 'Lokasi', tipe: 'text', nilai: o.lokasi, bantuan: 'Boleh kosong, atau 2–60 karakter.', galat: o.galat.lokasi, fokus: satuFokus(o.galat, 'lokasi') })}
${bidang({ id: 'foto', nama: 'foto', label: 'Foto', tipe: 'file', bantuan: 'JPG, PNG, atau WebP. Maksimal 5 MB.', galat: o.galat.foto, fokus: satuFokus(o.galat, 'foto') })}
${foto}
<h2 class="section-title">Tautan</h2>
${baris}
<div class="actions">${tambah}</div>
<div class="actions"><button class="btn btn-primary" name="aksi" value="simpan" type="submit">Simpan</button></div>
</form></div>`;
  return kerangka({
    judul: 'Profil saya — Portofolio',
    masuk: true,
    halaman: 'dasbor',
    sub: 'profil',
    noindex: true,
    csrf: o.csrf,
    isi,
  });
}

export function halamanSandi(o: {
  galat: Record<string, string>;
  jaringan: boolean;
  kilas: Kilas | null;
  csrf: string;
}): string {
  const isi = `<div class="wrap-form"><h1 class="page-title">Kata sandi</h1><form class="form" method="post" action="/dasbor/sandi" data-jaga>
${o.jaringan ? kotak('jaringan', [NASKAH.simpanGagal], Object.keys(o.galat).length === 0) : ''}${dariKilas(o.kilas)}${ringkasGalat(o.galat)}
<input type="hidden" name="csrf" value="${e(o.csrf)}">
${bidang({ id: 'saat', nama: 'sandi_saat_ini', label: 'Kata sandi saat ini', tipe: 'password', wajib: true, galat: o.galat.saat, fokus: satuFokus(o.galat, 'saat'), ekstra: ' autocomplete="current-password"' })}
${bidang({ id: 'baru', nama: 'sandi_baru', label: 'Kata sandi baru', tipe: 'password', wajib: true, bantuan: '10–72 karakter, memuat huruf dan angka.', galat: o.galat.baru, fokus: satuFokus(o.galat, 'baru'), ekstra: ' autocomplete="new-password"' })}
${bidang({ id: 'ulang', nama: 'ulang_sandi', label: 'Ulangi kata sandi baru', tipe: 'password', wajib: true, galat: o.galat.ulang, fokus: satuFokus(o.galat, 'ulang'), ekstra: ' autocomplete="new-password"' })}
<div class="actions"><button class="btn btn-primary" type="submit">Ganti kata sandi</button></div>
</form></div>`;
  return kerangka({
    judul: 'Kata sandi — Portofolio',
    masuk: true,
    halaman: 'dasbor',
    sub: 'sandi',
    noindex: true,
    csrf: o.csrf,
    isi,
  });
}

export function dariKarya(k: Karya): FormKarya {
  return {
    baru: false,
    status: k.status,
    judul: k.judul,
    slug: k.slug,
    ringkasan: k.ringkasan ?? '',
    deskripsi: k.deskripsi ?? '',
    kategori: k.kategori ?? '',
    tahun: k.tahun == null ? '' : String(k.tahun),
    peran: k.peran ?? '',
    tautanDemo: k.tautanDemo ?? '',
    tautanSumber: k.tautanSumber ?? '',
    unggulan: k.unggulan,
    sampulId: k.sampulId,
    galeri: [],
    galat: {},
    jaringan: false,
    kilas: null,
    csrf: '',
    id: k.id,
  };
}

export function formKosong(csrf: string): FormKarya {
  return {
    baru: true,
    status: 'draf',
    judul: '',
    slug: '',
    ringkasan: '',
    deskripsi: '',
    kategori: '',
    tahun: '',
    peran: '',
    tautanDemo: '',
    tautanSumber: '',
    unggulan: false,
    sampulId: null,
    galeri: [],
    galat: {},
    jaringan: false,
    kilas: null,
    csrf,
    id: null,
  };
}
