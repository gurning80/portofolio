import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { BATAS_BYTE } from '../src/berkas.ts';
import { buatAplikasi } from '../src/aplikasi.ts';
import { NASKAH } from '../src/naskah.ts';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

function jpeg(): File {
  return new File([Buffer.from([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x43, 0x00, 0xff, 0xd9])], 'sampul.jpg', {
    type: 'image/jpeg',
  });
}

function png(nama = 'gambar.png'): File {
  return new File([PNG], nama, { type: 'image/png' });
}

function webp(): File {
  const buf = Buffer.alloc(12);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(4, 4);
  buf.write('WEBP', 8);
  return new File([buf], 'gambar.webp', { type: 'image/webp' });
}

const RINGKAS = 'Ringkasan karya yang cukup panjang.';
const DESKRIPSI = 'Deskripsi karya ini menjelaskan proses, bahan, dan hasil dengan cukup rinci untuk terbit.';

function buka() {
  const dir = mkdtempSync(join(tmpdir(), 'porto-'));
  let now = Date.parse('2026-12-02T02:00:00.000Z');
  const { app, data, tutup } = buatAplikasi({ folderData: dir, sekarang: () => new Date(now) });
  const jar = new Map<string, string>();
  async function minta(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    if (jar.size > 0) headers.set('cookie', [...jar].map(([k, v]) => `${k}=${v}`).join('; '));
    const res = await app.request(path, { ...init, headers });
    const daftar = res.headers.getSetCookie?.() ?? [];
    for (const kuki of daftar) {
      const [pair] = kuki.split(';');
      const batas = pair.indexOf('=');
      const nama = pair.slice(0, batas);
      const nilai = pair.slice(batas + 1);
      if (/Max-Age=0/i.test(kuki)) jar.delete(nama);
      else jar.set(nama, nilai);
    }
    return { status: res.status, html: await res.text(), res };
  }
  function csrf(html: string): string {
    const cocok = html.match(/name="csrf" value="([^"]+)"/);
    assert.ok(cocok, 'token formulir hilang');
    return cocok[1];
  }
  async function ikuti(hasil: { status: number; res: Response; html: string }) {
    assert.equal(hasil.status, 303);
    const lokasi = hasil.res.headers.get('location');
    assert.ok(lokasi);
    return minta(lokasi);
  }
  async function daftarAkun(nama: string, email: string, sandi = 'Rahasia1234') {
    const halaman = await minta('/daftar');
    const body = new FormData();
    body.set('csrf', csrf(halaman.html));
    body.set('nama_tampilan', nama);
    body.set('email', email);
    body.set('kata_sandi', sandi);
    body.set('ulang_sandi', sandi);
    return ikuti(await minta('/daftar', { method: 'POST', body }));
  }
  async function masuk(email: string, sandi: string, lanjut = '') {
    const halaman = await minta(lanjut ? `/masuk?lanjut=${encodeURIComponent(lanjut)}` : '/masuk');
    const body = new FormData();
    body.set('csrf', csrf(halaman.html));
    body.set('email', email);
    body.set('kata_sandi', sandi);
    body.set('lanjut', lanjut);
    return minta('/masuk', { method: 'POST', body });
  }
  async function simpanKarya(path: string, bidang: Record<string, string>, berkas?: { sampul?: File; galeri?: File[] }, aksi = 'draf') {
    const halaman = await minta(path);
    const body = new FormData();
    body.set('csrf', csrf(halaman.html));
    body.set('aksi', aksi);
    for (const [kunci, nilai] of Object.entries(bidang)) body.set(kunci, nilai);
    if (berkas?.sampul) body.set('sampul', berkas.sampul);
    for (const file of berkas?.galeri ?? []) body.append('galeri', file);
    return minta(path, { method: 'POST', body });
  }
  async function mintaPolos(path: string) {
    const res = await app.request(path);
    return { status: res.status, html: await res.text(), res };
  }
  return { dir, data, tutup, minta, mintaPolos, csrf, ikuti, daftarAkun, masuk, simpanKarya, maju: (ms: number) => { now += ms; } };
}

describe('perilaku portofolio', { concurrency: 1 }, () => {
  const ruang: { tutup: () => void; dir: string }[] = [];
  after(() => {
    for (const item of ruang) {
      item.tutup();
      rmSync(item.dir, { recursive: true, force: true });
    }
  });

  function mulai() {
    const app = buka();
    ruang.push(app);
    return app;
  }

  it('spek terkunci tidak berubah', () => {
    const akar = join(import.meta.dirname, '..', 'docs');
    const harapan: Record<string, string> = {
      'BRD.md': '34b452083589047daf270a2e67fe5f18e81eba7c5302b5cf4495d5bcbf46d063',
      'PRD.md': 'e0b5e47f1741e199da6b2fafacd3b51745cb92bd4403b06c81831895cd451800',
      'FSD.md': '84b02615ed3b709a352de01caf57dbb6b8c2a99bdbd3a3b37c92a52431fd0808',
      'TASKS.md': 'c5d215f4cfececfcd7e258b9580c265d3e2188bffcb7118134131092596405f4',
      'DESIGN.md': '5e6ad91f65fabb5c20ca793a8293dc3715bdafbd2b512be8653d8d081835ebc2',
    };
    for (const [nama, sidik] of Object.entries(harapan)) {
      const isi = readFileSync(join(akar, nama));
      assert.equal(createHash('sha256').update(isi).digest('hex'), sidik);
    }
  });

  it('beranda kosong dan tanpa cookie pelacak', async () => {
    const { minta } = mulai();
    const halaman = await minta('/');
    assert.equal(halaman.status, 200);
    assert.match(halaman.html, /Karya dari para kreator\./);
    assert.match(halaman.html, new RegExp(NASKAH.belumAdaKarya));
    assert.equal(halaman.html.includes('Unggulan'), false);
    assert.equal(halaman.res.headers.get('set-cookie'), null);
    assert.match(halaman.html, /lang="id"/);
  });

  it('daftar, bentrok email, sandi ditolak, dan slug kedua', async () => {
    const { minta, daftarAkun, csrf } = mulai();
    const kosong = await daftarAkun('Sari Wibowo', 'sari@contoh.test');
    assert.match(kosong.html, /Dasbor/);
    assert.match(kosong.html, /Buat karya pertama\./);
    assert.equal(kosong.html.includes('sari@contoh.test'), false);
    await minta('/keluar', { method: 'POST', body: formulir(csrf(kosong.html)) });

    const kedua = await minta('/daftar');
    const body = new FormData();
    body.set('csrf', csrf(kedua.html));
    body.set('nama_tampilan', 'Sari Lain');
    body.set('email', 'Sari@Contoh.test');
    body.set('kata_sandi', 'Rahasia1234');
    body.set('ulang_sandi', 'Rahasia1234');
    const bentrok = await minta('/daftar', { method: 'POST', body });
    assert.equal(bentrok.status, 422);
    assert.match(bentrok.html, new RegExp(NASKAH.emailDipakai));

    const lemah = await minta('/daftar');
    const buruk = new FormData();
    buruk.set('csrf', csrf(lemah.html));
    buruk.set('nama_tampilan', 'Bima Santoso');
    buruk.set('email', 'bima@contoh.test');
    buruk.set('kata_sandi', 'pendek');
    buruk.set('ulang_sandi', 'pendek');
    const tolak = await minta('/daftar', { method: 'POST', body: buruk });
    assert.match(tolak.html, new RegExp(NASKAH.sandiAturan));

    const pendek = await minta('/daftar');
    const nama = new FormData();
    nama.set('csrf', csrf(pendek.html));
    nama.set('nama_tampilan', 'Bo');
    nama.set('email', 'bo@contoh.test');
    nama.set('kata_sandi', 'Rahasia1234');
    nama.set('ulang_sandi', 'Rahasia1234');
    const slug = await minta('/daftar', { method: 'POST', body: nama });
    assert.match(slug.html, new RegExp(NASKAH.slugPendek));

    const akun2 = await daftarAkun('Sari Wibowo', 'sari2@contoh.test');
    assert.match(akun2.html, /Dasbor/);
    const publik = await minta('/kreator/sari-wibowo-2');
    assert.equal(publik.status, 200);
    assert.match(publik.html, /Sari Wibowo/);
  });

  it('masuk, kunci, path kembali, dan sesi 12 jam', async () => {
    const { minta, daftarAkun, masuk, csrf, maju } = mulai();
    await daftarAkun('Laras Putri', 'laras@contoh.test');
    await minta('/keluar', { method: 'POST', body: formulir(csrf((await minta('/dasbor')).html)) });
    const salah = await masuk('laras@contoh.test', 'bukan-sandi-1');
    assert.equal(salah.status, 401);
    assert.match(salah.html, new RegExp(NASKAH.sandiSalah));
    assert.equal(salah.html.includes('aria-invalid'), false);
    for (let i = 0; i < 4; i += 1) await masuk('laras@contoh.test', `bukan-sandi-${i}`);
    const kunci = await masuk('laras@contoh.test', 'Rahasia1234');
    assert.equal(kunci.status, 429);
    assert.match(kunci.html, new RegExp(NASKAH.terkunci));
    maju(15 * 60 * 1000);
    const lagi = await masuk('laras@contoh.test', 'Rahasia1234');
    assert.equal(lagi.status, 303);
    assert.equal(lagi.res.headers.get('location'), '/dasbor');
    assert.match(lagi.res.headers.get('set-cookie') ?? '', /HttpOnly/);
    await minta('/keluar', { method: 'POST', body: formulir(csrf((await minta(lagi.res.headers.get('location')!)).html)) });

    const tamu = await minta('/dasbor/profil');
    assert.equal(tamu.status, 303);
    assert.match(tamu.res.headers.get('location') ?? '', /lanjut=%2Fdasbor%2Fprofil/);
    const luar = await masuk('laras@contoh.test', 'Rahasia1234', 'https://jahat.example/ambil');
    assert.equal(luar.res.headers.get('location'), '/dasbor');
    const dalam = await minta('/keluar', { method: 'POST', body: formulir(csrf((await minta('/dasbor')).html)) });
    assert.equal(dalam.status, 303);
    const kembali = await masuk('laras@contoh.test', 'Rahasia1234', '/dasbor/profil');
    assert.equal(kembali.res.headers.get('location'), '/dasbor/profil');

    maju(12 * 60 * 60 * 1000 + 1000);
    const habis = await minta('/dasbor');
    assert.equal(habis.status, 303);
    assert.match(habis.res.headers.get('location') ?? '', /^\/masuk/);
  });

  it('draf, terbit, publik, tarik, sunting, dan hapus', async () => {
    const { minta, daftarAkun, simpanKarya, ikuti, csrf } = mulai();
    await daftarAkun('Bima Santoso', 'bima@contoh.test');
    const kosong = await simpanKarya('/dasbor/karya/baru', { judul: '   ', slug: '' });
    assert.match(kosong.html, new RegExp(NASKAH.judulKosong));
    const draf = await ikuti(
      await simpanKarya('/dasbor/karya/baru', { judul: 'Catatan Studio', slug: 'catatan-studio' }),
    );
    assert.match(draf.html, new RegExp(NASKAH.karyaDisimpan));
    assert.match(draf.html, /Catatan Studio/);
    const publik = await minta('/karya');
    assert.equal(publik.html.includes('Catatan Studio'), false);
    assert.match(publik.html, new RegExp(NASKAH.belumAdaKarya));
    const rahasia = await minta('/karya/catatan-studio');
    assert.equal(rahasia.status, 404);
    assert.match(rahasia.html, new RegExp(NASKAH.tidakDitemukan));
    assert.equal(rahasia.html.includes('Catatan Studio'), false);

    const id = idKarya(draf.html, 'Catatan Studio');
    const kurang = await simpanKarya(`/dasbor/karya/${id}`, { judul: 'Catatan Studio', slug: 'catatan-studio' }, {}, 'terbit');
    assert.match(kurang.html, new RegExp(NASKAH.sampulTerbit));
    assert.match(await minta('/karya/catatan-studio').then((h) => h.html), /Halaman tidak ditemukan/);

    const terbit = await ikuti(
      await simpanKarya(
        `/dasbor/karya/${id}`,
        {
          judul: 'Catatan Studio',
          slug: 'catatan-studio',
          ringkasan: RINGKAS,
          deskripsi: DESKRIPSI,
          kategori: 'Foto',
          tahun: '2024',
          peran: 'Fotografer',
          tautan_demo: 'https://contoh.test/demo',
          unggulan: 'on',
        },
        { sampul: jpeg(), galeri: [png(), webp()] },
        'terbit',
      ),
    );
    assert.match(terbit.html, new RegExp(NASKAH.perubahanDisimpan));
    const daftar = await minta('/karya');
    assert.match(daftar.html, /Catatan Studio/);
    assert.match(daftar.html, /Bima Santoso/);
    assert.match(daftar.html, /Foto/);
    const detail = await minta('/karya/catatan-studio');
    assert.match(detail.html, /Fotografer/);
    assert.match(detail.html, /target="_blank"/);
    assert.match(detail.html, /rel="noopener noreferrer"/);
    assert.match(detail.html, /galeri 1/);
    assert.match(detail.html, new RegExp(`${DESKRIPSI.split(' ').slice(0, 3).join(' ')}`));
    const beranda = await minta('/');
    assert.equal(beranda.html.includes('>Unggulan<'), false);
    assert.match(beranda.html, /Lihat semua karya/);

    const ubah = await ikuti(
      await simpanKarya(
        `/dasbor/karya/${id}`,
        {
          judul: 'Catatan Studio',
          slug: 'catatan-studio',
          ringkasan: 'Ringkasan baru yang sudah diganti di publik.',
          deskripsi: DESKRIPSI,
          kategori: 'Foto',
          tahun: '2024',
        },
        {},
        'simpan',
      ),
    );
    assert.match(ubah.html, new RegExp(NASKAH.perubahanDisimpan));
    assert.match((await minta('/karya')).html, /Ringkasan baru yang sudah diganti di publik\./);

    const ditarik = await ikuti(await simpanKarya(`/dasbor/karya/${id}`, {
      judul: 'Catatan Studio',
      slug: 'catatan-baru',
      ringkasan: 'Ringkasan baru yang sudah diganti di publik.',
      deskripsi: DESKRIPSI,
      kategori: 'Foto',
      tahun: '2024',
    }, {}, 'tarik'));
    assert.match(ditarik.html, /Draf/);
    const lama = await minta('/karya/catatan-studio');
    assert.equal(lama.status, 404);
    const baru = await minta('/karya/catatan-baru');
    assert.equal(baru.status, 404);

    const sampulDraf = ditarik.html.match(/\/berkas\/[0-9a-f-]+/)?.[0];
    const batal = await minta(`/dasbor/karya?hapus=${id}`);
    assert.match(batal.html, /Hapus karya «Catatan Studio»\?/);
    assert.match(batal.html, /Kembali ke karyaku|Batal/);
    const tetap = await minta('/dasbor/karya');
    assert.match(tetap.html, /Catatan Studio/);
    const hapus = await minta('/dasbor/karya/hapus', {
      method: 'POST',
      body: formulir(csrf(batal.html), { id }),
    });
    assert.equal(hapus.status, 303);
    const sesudah = await minta('/dasbor/karya');
    assert.equal(sesudah.html.includes('Catatan Studio'), false);
    if (sampulDraf) assert.equal((await minta(sampulDraf)).status, 404);
  });

  it('menolak svg, berkas besar, dan galeri kesembilan', async () => {
    const { daftarAkun, simpanKarya, ikuti, minta, mintaPolos, csrf } = mulai();
    await daftarAkun('Dian Kusuma', 'dian@contoh.test');
    const svg = new File(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], 'berkas.jpg', { type: 'image/jpeg' });
    const ditolak = await simpanKarya('/dasbor/karya/baru', { judul: 'Gambar Rusak', slug: 'gambar-rusak' }, { sampul: svg });
    assert.match(ditolak.html, new RegExp(NASKAH.sampulTipe));
    const besarBuf = Buffer.alloc(BATAS_BYTE + 1);
    besarBuf[0] = 0xff;
    besarBuf[1] = 0xd8;
    besarBuf[2] = 0xff;
    const besar = await simpanKarya(
      '/dasbor/karya/baru',
      { judul: 'Gambar Rusak', slug: 'gambar-rusak' },
      { sampul: new File([besarBuf], 'besar.jpg', { type: 'image/jpeg' }) },
    );
    assert.match(besar.html, new RegExp(NASKAH.berkasUkuran));
    const banyak = await simpanKarya(
      '/dasbor/karya/baru',
      { judul: 'Gambar Rusak', slug: 'gambar-rusak' },
      { galeri: Array.from({ length: 9 }, (_, i) => png(`g${i}.png`)) },
    );
    assert.match(banyak.html, new RegExp(NASKAH.galeriJumlah));
    const drafSampul = await ikuti(
      await simpanKarya('/dasbor/karya/baru', { judul: 'Sampul Draf', slug: 'sampul-draf' }, { sampul: png() }),
    );
    const rahasia = drafSampul.html.match(/\/berkas\/[0-9a-f-]+/)?.[0];
    assert.ok(rahasia);
    assert.equal((await minta(rahasia)).status, 200);
    assert.equal((await mintaPolos(rahasia)).status, 404);
    const jadi = await ikuti(
      await simpanKarya(
        '/dasbor/karya/baru',
        { judul: 'Gambar Rusak', slug: 'gambar-rusak', ringkasan: RINGKAS, deskripsi: DESKRIPSI, kategori: 'Web', tahun: '2025' },
        { sampul: png() },
        'terbit',
      ),
    );
    const src = jadi.html.match(/\/berkas\/[0-9a-f-]+/)?.[0];
    assert.ok(src);
    const berkas = await minta(src);
    assert.equal(berkas.status, 200);
    assert.equal(berkas.res.headers.get('content-type'), 'image/png');
    assert.equal(berkas.res.headers.get('x-content-type-options'), 'nosniff');
    await minta('/keluar', { method: 'POST', body: formulir(csrf(jadi.html)) });
    const tamu = await minta(src);
    assert.equal(tamu.status, 200);
  });

  it('isolasi, unggulan, profil, dan sandi', async () => {
    const { minta, daftarAkun, simpanKarya, ikuti, csrf, masuk } = mulai();
    await daftarAkun('Sari Wibowo', 'sari@contoh.test');
    const sari = await ikuti(
      await simpanKarya(
        '/dasbor/karya/baru',
        { judul: 'Peta Pasar', slug: 'peta-pasar', ringkasan: RINGKAS, deskripsi: DESKRIPSI, kategori: 'Web', tahun: '2025', unggulan: 'on' },
        { sampul: jpeg() },
        'terbit',
      ),
    );
    const idSari = idKarya(await minta('/dasbor/karya').then((h) => h.html), 'Peta Pasar');
    await minta('/keluar', { method: 'POST', body: formulir(csrf(sari.html)) });
    await daftarAkun('Bima Santoso', 'bima@contoh.test');
    const orang = await minta(`/dasbor/karya/${idSari}`);
    assert.equal(orang.status, 404);
    assert.match(orang.html, /Kembali ke karyaku/);
    assert.equal(orang.html.includes('Peta Pasar'), false);
    const curi = await minta(`/dasbor/karya/${idSari}`, {
      method: 'POST',
      body: formulir(csrf(orang.html), { aksi: 'draf', judul: 'Dicuri', slug: 'dicuri' }),
    });
    assert.equal(curi.status, 404);
    const tetap = await minta('/karya/peta-pasar');
    assert.match(tetap.html, /Peta Pasar/);
    assert.equal(tetap.html.includes('Dicuri'), false);

    for (let i = 1; i <= 3; i += 1) {
      await ikuti(
        await simpanKarya(
          '/dasbor/karya/baru',
          { judul: `Karya ${i} milik Bima`, slug: `karya-${i}-bima`, unggulan: 'on' },
        ),
      );
    }
    const keempat = await simpanKarya('/dasbor/karya/baru', { judul: 'Karya empat Bima', slug: 'karya-empat-bima', unggulan: 'on' });
    assert.match(keempat.html, new RegExp(NASKAH.unggulan));
    const daftar = await minta('/dasbor/karya?status=draf&q=empat');
    assert.match(daftar.html, new RegExp(NASKAH.saringanDasbor));
    const profil = await minta('/kreator/sari-wibowo');
    assert.match(profil.html, /Peta Pasar/);
    assert.match(profil.html, />Unggulan</);
    assert.equal(profil.html.includes('Karya 1 milik Bima'), false);
    assert.match(profil.html, new RegExp(NASKAH.belumAdaInformasi));
    assert.match(profil.html, new RegExp(NASKAH.kontakKosong));
    assert.equal(profil.html.includes('sari@contoh.test'), false);

    const saya = await minta('/dasbor/profil');
    const profilBody = new FormData();
    profilBody.set('csrf', csrf(saya.html));
    profilBody.set('aksi', 'simpan');
    profilBody.set('nama_tampilan', 'Bima Santoso');
    profilBody.set('slug_profil', 'bima-santoso');
    profilBody.set('email_kontak', 'kontak@contoh.test');
    profilBody.set('tentang', 'Saya membuat foto pasar.');
    profilBody.set('tautan_label', 'Situs');
    profilBody.set('tautan_url', 'https://contoh.test/bima');
    const simpan = await ikuti(await minta('/dasbor/profil', { method: 'POST', body: profilBody }));
    assert.match(simpan.html, new RegExp(NASKAH.profilDisimpan));
    const publik = await minta('/kreator/bima-santoso');
    assert.match(publik.html, /kontak@contoh.test/);
    assert.match(publik.html, /mailto:kontak@contoh.test/);
    assert.equal(publik.html.includes('bima@contoh.test'), false);

    const sandiHal = await minta('/dasbor/sandi');
    const sandi = new FormData();
    sandi.set('csrf', csrf(sandiHal.html));
    sandi.set('sandi_saat_ini', 'Rahasia1234');
    sandi.set('sandi_baru', 'Rahasia5678');
    sandi.set('ulang_sandi', 'Rahasia5678');
    const ganti = await ikuti(await minta('/dasbor/sandi', { method: 'POST', body: sandi }));
    assert.match(ganti.html, new RegExp(NASKAH.sandiDiganti));
    assert.equal(ganti.html.includes('Rahasia5678'), false);
    await minta('/keluar', { method: 'POST', body: formulir(csrf(ganti.html)) });
    const lama = await masuk('bima@contoh.test', 'Rahasia1234');
    assert.equal(lama.status, 401);
    const baru = await masuk('bima@contoh.test', 'Rahasia5678');
    assert.equal(baru.status, 303);
  });

  it('urutan, kategori, dan teks tidak menjadi html', async () => {
    const { minta, daftarAkun, simpanKarya, ikuti, csrf } = mulai();
    await daftarAkun('Laras Putri', 'laras@contoh.test');
    await ikuti(await simpanKarya('/dasbor/karya/baru', { judul: 'Huruf Kota', slug: 'huruf-kota' }));
    await ikuti(
      await simpanKarya('/dasbor/karya/baru', {
        judul: '<script>alert(1)</script>',
        slug: 'skrip-kota',
        ringkasan: RINGKAS,
        deskripsi: DESKRIPSI,
        kategori: 'web',
        tahun: '2023',
      }, { sampul: jpeg() }, 'terbit'),
    );
    const daftar = await minta('/dasbor/karya');
    const naik = await minta('/dasbor/karya/naik', {
      method: 'POST',
      body: formulir(csrf(daftar.html), { id: idDariBaris(daftar.html, 1), status: 'semua', q: '' }),
    });
    assert.equal(naik.status, 303);
    const publik = await minta('/karya/skrip-kota');
    assert.equal(publik.html.includes('<script>alert(1)</script>'), false);
    assert.match(publik.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    await minta('/keluar', { method: 'POST', body: formulir(csrf(daftar.html)) });
    await daftarAkun('Bima Santoso', 'bima@contoh.test');
    await ikuti(
      await simpanKarya(
        '/dasbor/karya/baru',
        { judul: 'Jendela Pagi', slug: 'jendela-pagi', ringkasan: RINGKAS, deskripsi: DESKRIPSI, kategori: 'Web', tahun: '2024' },
        { sampul: png() },
        'terbit',
      ),
    );
    const katalog = await minta('/karya');
    const tombol = katalog.html.match(/class="chip"/g) ?? [];
    assert.equal(tombol.length, 2);
    assert.match(katalog.html, />web</);
    assert.equal(katalog.html.includes('>Web<'), false);
  });

  it('pesan sukses tetap terbaca setelah simpan dari peramban', async () => {
    const { daftarAkun, minta, csrf } = mulai();
    await daftarAkun('Uji Pesan', 'pesan@contoh.test');
    const halaman = await minta('/dasbor/karya/baru');
    const body = new FormData();
    body.set('csrf', csrf(halaman.html));
    body.set('aksi', 'draf');
    body.set('judul', 'Pesan Tersimpan');
    body.set('slug', 'pesan-tersimpan');
    const hasil = await minta('/dasbor/karya/baru', {
      method: 'POST',
      body,
      headers: { accept: 'application/json' },
    });
    assert.equal(hasil.status, 200);
    const json = JSON.parse(hasil.html) as { pindah: string };
    assert.equal(json.pindah, '/dasbor/karya');
    const daftar = await minta(json.pindah);
    assert.match(daftar.html, new RegExp(NASKAH.karyaDisimpan));
    assert.match(daftar.html, /Pesan Tersimpan/);
  });
});

function formulir(token: string, bidang: Record<string, string> = {}): FormData {
  const body = new FormData();
  body.set('csrf', token);
  for (const [kunci, nilai] of Object.entries(bidang)) body.set(kunci, nilai);
  return body;
}

function idKarya(html: string, judul: string): string {
  const cocok = html.match(new RegExp(`/dasbor/karya/([0-9a-f-]{36})">${judul.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.ok(cocok, `id untuk ${judul} hilang`);
  return cocok[1];
}

function idDariBaris(html: string, indeks: number): string {
  const semua = [...html.matchAll(/name="id" value="([0-9a-f-]{36})"/g)].map((item) => item[1]);
  const id = semua[indeks];
  assert.ok(id);
  return id;
}
