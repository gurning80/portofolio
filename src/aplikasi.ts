import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Hono } from 'hono';
import { BATAS_BYTE, sniff, type TipeGambar } from './berkas.js';
import { Bentrok, Data, pagarBaru, type Karya, type Kilas } from './data.js';
import { NASKAH, pesanTahun } from './naskah.js';
import { cocokSandi, hashBoneka, hashSandi } from './sandi.js';
import {
  dariKarya,
  formKosong,
  halamanBeranda,
  halamanAkun,
  halamanDaftar,
  halamanDasbor,
  halamanDetail,
  halamanForm,
  halamanKaryaku,
  halamanMasuk,
  halamanMuatGagal,
  halamanProfilPublik,
  halamanProfilSaya,
  halamanSandi,
  halamanTidakAda,
  type FormKarya,
} from './tampil.js';
import { emailKunci, keSlug, lanjutAman, sandiLolos, tahunJakarta } from './teks.js';
import { validasiDaftar, validasiKarya, validasiMasuk, validasiProfil, type ModeKarya } from './validasi.js';

const akar = join(dirname(fileURLToPath(import.meta.url)), '..');
const gaya = readFileSync(join(akar, 'public', 'gaya.css'));
const skrip = readFileSync(join(akar, 'public', 'aplikasi.js'));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Badan = Record<string, unknown>;
type SesiAktif = NonNullable<ReturnType<Data['sesi']>>;
type Ctx = { sesi: SesiAktif | null; kuki: string[]; pagar: string };

function field(body: Badan, nama: string): string {
  const nilai = body[nama];
  if (typeof nilai === 'string') return nilai;
  if (Array.isArray(nilai)) {
    const teks = nilai.find((item) => typeof item === 'string');
    return typeof teks === 'string' ? teks : '';
  }
  return '';
}

function fields(body: Badan, nama: string): string[] {
  const nilai = body[nama];
  if (typeof nilai === 'string') return [nilai];
  if (!Array.isArray(nilai)) return [];
  return nilai.filter((item): item is string => typeof item === 'string');
}

function files(body: Badan, nama: string): File[] {
  const nilai = body[nama];
  const daftar = Array.isArray(nilai) ? nilai : nilai == null ? [] : [nilai];
  return daftar.filter((item): item is File => item instanceof File && item.size > 0);
}

function kukiMap(header: string | undefined): Record<string, string> {
  const peta: Record<string, string> = {};
  if (!header) return peta;
  for (const bagian of header.split(';')) {
    const [nama, ...sisa] = bagian.trim().split('=');
    if (!nama) continue;
    try {
      peta[nama] = decodeURIComponent(sisa.join('='));
    } catch {
      peta[nama] = sisa.join('=');
    }
  }
  return peta;
}

function setKuki(nama: string, nilai: string, umur: number, aman: boolean): string {
  return `${nama}=${nilai}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${umur}${aman ? '; Secure' : ''}`;
}

function protokolAman(url: string, forwarded: string | undefined): boolean {
  return url.startsWith('https:') || forwarded === 'https';
}

function html(isi: string, status: number, kuki: string[]): Response {
  const header = new Headers({
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'x-frame-options': 'DENY',
    'content-security-policy':
      "default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; form-action 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
  });
  for (const item of kuki) header.append('set-cookie', item);
  return new Response(isi, { status, headers: header });
}

function pindah(lokasi: string, kuki: string[]): Response {
  const header = new Headers({ location: lokasi, 'cache-control': 'no-store' });
  for (const item of kuki) header.append('set-cookie', item);
  return new Response(null, { status: 303, headers: header });
}

function selesai(lokasi: string, kuki: string[], accept: string | undefined): Response {
  if ((accept ?? '').includes('application/json')) {
    const header = new Headers({
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    });
    for (const item of kuki) header.append('set-cookie', item);
    return new Response(JSON.stringify({ pindah: lokasi }), { status: 200, headers: header });
  }
  return pindah(lokasi, kuki);
}

function statusSaring(nilai: string): 'semua' | 'draf' | 'terbit' {
  if (nilai === 'draf' || nilai === 'terbit') return nilai;
  return 'semua';
}

function queryList(status: string, q: string): string {
  const p = new URLSearchParams();
  if (status !== 'semua') p.set('status', status);
  if (q) p.set('q', q);
  const s = p.toString();
  return s ? `?${s}` : '';
}

async function bacaGambar(
  file: File,
  pesanTipe: string,
): Promise<{ galat: string } | { buf: Buffer; tipe: TipeGambar }> {
  if (file.size > BATAS_BYTE) return { galat: NASKAH.berkasUkuran };
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > BATAS_BYTE) return { galat: NASKAH.berkasUkuran };
  const tipe = sniff(buf);
  if (!tipe) return { galat: pesanTipe };
  return { buf, tipe };
}

function syaratTerbit(karya: Karya, tahunMaks: number): string[] {
  const baris: string[] = [];
  if (!karya.ringkasan) baris.push(NASKAH.ringkasanTerbit);
  else if (karya.ringkasan.length < 20 || karya.ringkasan.length > 160) baris.push(NASKAH.ringkasanPanjang);
  if (!karya.deskripsi) baris.push(NASKAH.deskripsiTerbit);
  else if (karya.deskripsi.length < 50 || karya.deskripsi.length > 5000) baris.push(NASKAH.deskripsiPanjang);
  if (!karya.kategori) baris.push(NASKAH.kategoriTerbit);
  else if (karya.kategori.length < 2 || karya.kategori.length > 30) baris.push(NASKAH.kategoriPanjang);
  if (karya.tahun == null || karya.tahun < 1990 || karya.tahun > tahunMaks) baris.push(pesanTahun(tahunMaks));
  if (!karya.sampulId) baris.push(NASKAH.sampulTerbit);
  return baris;
}

export function buatAplikasi(opsi: { folderData: string; sekarang?: () => Date }): {
  app: Hono;
  data: Data;
  tutup: () => void;
} {
  const data = new Data(opsi.folderData);
  const sekarang = () => opsi.sekarang?.() ?? new Date();
  const app = new Hono();

  const muat = (c: { req: { header: (n: string) => string | undefined; url: string } }): Ctx => {
    const jar = kukiMap(c.req.header('cookie'));
    const sesi = data.sesi(jar.sesi ?? null, sekarang());
    const kuki: string[] = [];
    const aman = protokolAman(c.req.url, c.req.header('x-forwarded-proto'));
    const path = new URL(c.req.url).pathname;
    let pagar = jar.pagar ?? '';
    if (!sesi && !pagar && (path === '/masuk' || path === '/daftar')) {
      pagar = pagarBaru();
      kuki.push(setKuki('pagar', pagar, 12 * 60 * 60, aman));
    }
    if (jar.sesi && !sesi) kuki.push(setKuki('sesi', '', 0, aman));
    return { sesi, kuki, pagar };
  };

  const csrfOk = (ctx: Ctx, body: Badan) => {
    const dapat = field(body, 'csrf');
    if (ctx.sesi) return data.csrfSama(ctx.sesi.csrf, dapat);
    return data.csrfSama(ctx.pagar, dapat);
  };

  const keMasuk = (c: { req: { url: string } }, ctx: Ctx) => {
    const url = new URL(c.req.url);
    const aman = lanjutAman(url.pathname + url.search) ?? '/dasbor';
    return pindah(`/masuk?lanjut=${encodeURIComponent(aman)}`, ctx.kuki);
  };

  const wajib = (c: { req: { url: string } }, ctx: Ctx) => {
    if (!ctx.sesi) return keMasuk(c, ctx);
    return null;
  };

  const tidakAda = (ctx: Ctx, dasbor: boolean, status = 404) =>
    html(halamanTidakAda(!!ctx.sesi, ctx.sesi?.csrf ?? ctx.pagar, dasbor), status, ctx.kuki);

  app.use('*', async (c, next) => {
    const panjang = Number(c.req.header('content-length') ?? '0');
    if (Number.isFinite(panjang) && panjang > 48 * 1024 * 1024) {
      return html(halamanMuatGagal(false).replace(NASKAH.muatGagal, NASKAH.simpanGagal), 413, []);
    }
    await next();
  });

  app.get('/gaya.css', (c) =>
    c.body(gaya, 200, { 'content-type': 'text/css; charset=utf-8', 'cache-control': 'no-cache' }),
  );
  app.get('/aplikasi.js', (c) =>
    c.body(skrip, 200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' }),
  );
  app.get('/robots.txt', () =>
    new Response('User-agent: *\nDisallow: /dasbor\nDisallow: /masuk\nDisallow: /daftar\n', {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    }),
  );

  app.get('/berkas/:id', (c) => {
    const info = data.infoBerkas(c.req.param('id'));
    if (!info || (info.tipe !== 'image/jpeg' && info.tipe !== 'image/png' && info.tipe !== 'image/webp')) {
      return new Response(null, { status: 404, headers: { 'x-content-type-options': 'nosniff' } });
    }
    const ctx = muat(c);
    if (!data.berkasPublik(c.req.param('id')) && ctx.sesi?.kreator.id !== info.pemilikId) {
      return new Response(null, { status: 404, headers: { 'x-content-type-options': 'nosniff' } });
    }
    const jalur = data.jalur(info.nama);
    if (!jalur || !existsSync(jalur)) return new Response(null, { status: 404 });
    return new Response(readFileSync(jalur), {
      headers: {
        'content-type': info.tipe,
        'x-content-type-options': 'nosniff',
        'content-disposition': 'inline',
        'cache-control': 'private, no-store',
      },
    });
  });

  app.get('/', (c) => {
    const ctx = muat(c);
    const karya = data.daftarPublik(null, 0);
    return html(halamanBeranda(karya, !!ctx.sesi, ctx.sesi?.csrf ?? ctx.pagar), 200, ctx.kuki);
  });

  app.get('/karya', (c) => {
    const ctx = muat(c);
    const kategori = data.kategoriPublik().map((tampilan) => ({
      tampilan,
      kunci: tampilan.trim().toLowerCase().replace(/\s+/g, ' '),
    }));
    const mentah = c.req.query('kategori') ?? '';
    const aktif = mentah ? mentah.trim().toLowerCase().replace(/\s+/g, ' ') : null;
    const kunci = aktif && kategori.some((item) => item.kunci === aktif) ? aktif : aktif ? '__tidak__' : null;
    const jumlah = data.jumlahPublik(kunci);
    const minta = Number(c.req.query('halaman') ?? '1');
    const maks = Math.max(1, Math.ceil(jumlah / 12));
    const halaman = Number.isInteger(minta) && minta > 0 ? Math.min(minta, jumlah === 0 ? 1 : maks) : 1;
    const karya = data.daftarPublik(kunci, (halaman - 1) * 12);
    return html(
      halamanDaftar({
        karya,
        kategori,
        aktif: kunci === '__tidak__' ? aktif : kunci,
        halaman,
        jumlah,
        masuk: !!ctx.sesi,
        csrf: ctx.sesi?.csrf ?? ctx.pagar,
      }),
      200,
      ctx.kuki,
    );
  });

  app.get('/karya/:slug', (c) => {
    const ctx = muat(c);
    const slug = c.req.param('slug');
    const karya = slug.length <= 80 ? data.karyaPublikSlug(slug) : null;
    if (!karya) return tidakAda(ctx, false);
    return html(
      halamanDetail(karya, data.galeri(karya.id), !!ctx.sesi, ctx.sesi?.csrf ?? ctx.pagar),
      200,
      ctx.kuki,
    );
  });

  app.get('/kreator/:slug', (c) => {
    const ctx = muat(c);
    const slug = c.req.param('slug');
    const kreator = slug.length <= 80 ? data.kreatorSlug(slug) : null;
    if (!kreator) return tidakAda(ctx, false);
    const karya = data.karyaKreator(kreator.id, true);
    return html(halamanProfilPublik(kreator, karya, !!ctx.sesi, ctx.sesi?.csrf ?? ctx.pagar), 200, ctx.kuki);
  });

  app.get('/masuk', (c) => {
    const ctx = muat(c);
    if (ctx.sesi) return pindah('/dasbor', ctx.kuki);
    const lanjut = lanjutAman(c.req.query('lanjut')) ?? '/dasbor';
    return html(
      halamanMasuk({ email: '', lanjut, galat: {}, umum: null, jaringan: false, csrf: ctx.pagar }),
      200,
      ctx.kuki,
    );
  });

  app.post('/masuk', async (c) => {
    const ctx = muat(c);
    if (ctx.sesi) return pindah('/dasbor', ctx.kuki);
    const body = (await c.req.parseBody()) as Badan;
    const email = field(body, 'email');
    const sandi = field(body, 'kata_sandi');
    const lanjut = lanjutAman(field(body, 'lanjut')) ?? '/dasbor';
    const gambar = (umum: string | null, galat: Record<string, string>, status: number, jaringan = false) =>
      html(halamanMasuk({ email, lanjut, galat, umum, jaringan, csrf: ctx.pagar }), status, ctx.kuki);
    if (!csrfOk(ctx, body)) return gambar(null, {}, 403, true);
    const galat = validasiMasuk({ email, sandi });
    if (Object.keys(galat).length > 0) return gambar(null, galat, 422);
    const kunci = emailKunci(email);
    if (data.statusKunci(kunci, sekarang()) === 'kunci') return gambar(NASKAH.terkunci, {}, 429);
    const kreator = data.kreatorEmail(kunci);
    const cocok = await cocokSandi(sandi, kreator?.sandiHash ?? (await hashBoneka()));
    if (!kreator || !cocok) {
      const hasil = data.catatGagal(kunci, sekarang());
      return gambar(hasil === 'kunci' ? NASKAH.terkunci : NASKAH.sandiSalah, {}, hasil === 'kunci' ? 429 : 401);
    }
    data.hapusGagal(kunci);
    const sesi = data.buatSesi(kreator.id, sekarang());
    const aman = protokolAman(c.req.url, c.req.header('x-forwarded-proto'));
    return selesai(lanjut, [...ctx.kuki, setKuki('sesi', sesi.token, 12 * 60 * 60, aman)], c.req.header('accept'));
  });

  app.get('/daftar', (c) => {
    const ctx = muat(c);
    if (ctx.sesi) return pindah('/dasbor', ctx.kuki);
    return html(halamanAkun({ nama: '', email: '', galat: {}, jaringan: false, csrf: ctx.pagar }), 200, ctx.kuki);
  });

  app.post('/daftar', async (c) => {
    const ctx = muat(c);
    if (ctx.sesi) return pindah('/dasbor', ctx.kuki);
    const body = (await c.req.parseBody()) as Badan;
    const nama = field(body, 'nama_tampilan');
    const email = field(body, 'email');
    const sandi = field(body, 'kata_sandi');
    const ulang = field(body, 'ulang_sandi');
    const gambar = (galat: Record<string, string>, status: number, jaringan = false) =>
      html(halamanAkun({ nama, email, galat, jaringan, csrf: ctx.pagar }), status, ctx.kuki);
    if (!csrfOk(ctx, body)) return gambar({}, 403, true);
    const galat = validasiDaftar({ nama, email, sandi, ulang });
    let slug = '';
    if (!galat.nama) {
      const dasar = keSlug(nama);
      const pilih = data.pilihSlug(dasar, (calon) => data.slugProfilAda(calon));
      if ('galat' in pilih) galat.nama = pilih.galat === 'pendek' ? NASKAH.slugPendek : NASKAH.slugPenuh;
      else slug = pilih.slug;
    }
    if (!galat.email && data.kreatorEmail(emailKunci(email))) galat.email = NASKAH.emailDipakai;
    if (Object.keys(galat).length > 0) return gambar(galat, 422);
    const buat = async (slugProfil: string) =>
      data.buatKreator({
        namaTampilan: nama.trim(),
        slugProfil,
        email: email.trim(),
        emailKunci: emailKunci(email),
        sandiHash: await hashSandi(sandi),
        sekarang: sekarang().toISOString(),
      });
    try {
      let kreator;
      try {
        kreator = await buat(slug);
      } catch (err) {
        if (!(err instanceof Bentrok)) throw err;
        if (err.bidang === 'email') return gambar({ email: NASKAH.emailDipakai }, 422);
        const lagi = data.pilihSlug(keSlug(nama), (calon) => data.slugProfilAda(calon));
        if ('galat' in lagi) return gambar({ nama: NASKAH.slugPenuh }, 422);
        kreator = await buat(lagi.slug);
      }
      const sesi = data.buatSesi(kreator.id, sekarang());
      const aman = protokolAman(c.req.url, c.req.header('x-forwarded-proto'));
      return selesai('/dasbor', [...ctx.kuki, setKuki('sesi', sesi.token, 12 * 60 * 60, aman)], c.req.header('accept'));
    } catch (err) {
      if (err instanceof Bentrok && err.bidang === 'email') return gambar({ email: NASKAH.emailDipakai }, 422);
      if (err instanceof Bentrok) return gambar({ nama: NASKAH.slugPenuh }, 422);
      throw err;
    }
  });

  app.post('/keluar', async (c) => {
    const ctx = muat(c);
    const body = (await c.req.parseBody()) as Badan;
    if (!ctx.sesi || !csrfOk(ctx, body)) return html(halamanMuatGagal(false), 403, ctx.kuki);
    data.hapusSesi(ctx.sesi.id);
    const aman = protokolAman(c.req.url, c.req.header('x-forwarded-proto'));
    return selesai('/', [...ctx.kuki, setKuki('sesi', '', 0, aman)], c.req.header('accept'));
  });

  app.get('/dasbor', (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const id = ctx.sesi!.kreator.id;
    return html(
      halamanDasbor({
        hitung: data.hitung(id),
        terakhir: data.terakhirDiubah(id),
        csrf: ctx.sesi!.csrf,
        kilas: data.ambilKilas(ctx.sesi!.id),
      }),
      200,
      ctx.kuki,
    );
  });

  app.get('/dasbor/karya', (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const sesi = ctx.sesi!;
    const status = statusSaring(c.req.query('status') ?? '');
    const q = (c.req.query('q') ?? '').slice(0, 80);
    const hapusId = c.req.query('hapus') ?? '';
    if (hapusId && !data.karyaMilik(hapusId, sesi.kreator.id)) return tidakAda(ctx, true);
    const semua = data.hitung(sesi.kreator.id).semua;
    return html(
      halamanKaryaku({
        karya: data.saringKarya(sesi.kreator.id, status, q.trim()),
        adaKarya: semua > 0,
        status,
        q,
        csrf: sesi.csrf,
        kilas: data.ambilKilas(sesi.id),
        hapus: hapusId ? data.karyaMilik(hapusId, sesi.kreator.id) : null,
      }),
      200,
      ctx.kuki,
    );
  });

  const kembaliList = async (c: { req: { url: string; parseBody: () => Promise<unknown>; header: (n: string) => string | undefined } }, aksi: (id: string, sesi: SesiAktif, body: Badan) => void) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const body = (await c.req.parseBody()) as Badan;
    const status = statusSaring(field(body, 'status'));
    const q = field(body, 'q').slice(0, 80);
    const sesi = ctx.sesi!;
    if (!csrfOk(ctx, body)) {
      data.setKilas(sesi.id, { jenis: 'jaringan', teks: NASKAH.simpanGagal });
      return selesai(`/dasbor/karya${queryList(status, q)}`, ctx.kuki, c.req.header('accept'));
    }
    const id = field(body, 'id');
    if (!data.karyaMilik(id, sesi.kreator.id)) return tidakAda(ctx, true);
    aksi(id, sesi, body);
    return selesai(`/dasbor/karya${queryList(status, q)}`, ctx.kuki, c.req.header('accept'));
  };

  app.post('/dasbor/karya/naik', (c) =>
    kembaliList(c, (id, sesi, body) => {
      const daftar = data.saringKarya(sesi.kreator.id, statusSaring(field(body, 'status')), field(body, 'q').trim());
      const indeks = daftar.findIndex((item) => item.id === id);
      const tetangga = daftar[indeks - 1];
      if (indeks > 0 && tetangga) data.tukarUrutan(sesi.kreator.id, id, tetangga.id);
    }),
  );
  app.post('/dasbor/karya/turun', (c) =>
    kembaliList(c, (id, sesi, body) => {
      const daftar = data.saringKarya(sesi.kreator.id, statusSaring(field(body, 'status')), field(body, 'q').trim());
      const indeks = daftar.findIndex((item) => item.id === id);
      const tetangga = daftar[indeks + 1];
      if (tetangga) data.tukarUrutan(sesi.kreator.id, id, tetangga.id);
    }),
  );
  app.post('/dasbor/karya/unggulan', (c) =>
    kembaliList(c, (id, sesi) => {
      const karya = data.karyaMilik(id, sesi.kreator.id);
      if (!karya) return;
      if (karya.unggulan) data.setUnggulan(sesi.kreator.id, id, false, sekarang().toISOString());
      else if (data.jumlahUnggulan(sesi.kreator.id, id) >= 3) {
        data.setKilas(sesi.id, { jenis: 'galat', baris: [NASKAH.unggulan] });
      } else data.setUnggulan(sesi.kreator.id, id, true, sekarang().toISOString());
    }),
  );
  app.post('/dasbor/karya/terbit', (c) =>
    kembaliList(c, (id, sesi) => {
      const karya = data.karyaMilik(id, sesi.kreator.id);
      if (!karya || karya.status === 'terbit') return;
      const kurang = syaratTerbit(karya, tahunJakarta(sekarang()) + 1);
      if (kurang.length > 0) data.setKilas(sesi.id, { jenis: 'galat', baris: kurang });
      else data.setStatus(sesi.kreator.id, id, 'terbit', sekarang().toISOString());
    }),
  );
  app.post('/dasbor/karya/tarik', (c) =>
    kembaliList(c, (id, sesi) => {
      const karya = data.karyaMilik(id, sesi.kreator.id);
      if (!karya || karya.status === 'draf') return;
      data.setStatus(sesi.kreator.id, id, 'draf', sekarang().toISOString());
    }),
  );
  app.post('/dasbor/karya/hapus', (c) =>
    kembaliList(c, (id, sesi) => {
      data.hapusKarya(sesi.kreator.id, id);
    }),
  );

  const gambarForm = (ctx: Ctx, form: FormKarya, status: number) =>
    html(halamanForm({ ...form, csrf: ctx.sesi?.csrf ?? ctx.pagar }), status, ctx.kuki);

  const simpanForm = async (c: { req: { url: string; parseBody: (o?: { all: boolean }) => Promise<unknown>; header: (n: string) => string | undefined; param: (n: string) => string } }, id: string | null) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const sesi = ctx.sesi!;
    const ada = id ? data.karyaMilik(id, sesi.kreator.id) : null;
    if (id && !ada) return tidakAda(ctx, true);
    const body = (await c.req.parseBody({ all: true })) as Badan;
    const tampil: FormKarya = {
      ...(ada ? { ...dariKarya(ada), galeri: data.galeri(ada.id) } : formKosong(sesi.csrf)),
      judul: field(body, 'judul'),
      slug: field(body, 'slug'),
      ringkasan: field(body, 'ringkasan'),
      deskripsi: field(body, 'deskripsi'),
      kategori: field(body, 'kategori'),
      tahun: field(body, 'tahun'),
      peran: field(body, 'peran'),
      tautanDemo: field(body, 'tautan_demo'),
      tautanSumber: field(body, 'tautan_sumber'),
      unggulan: body.unggulan === 'on' || body.unggulan === '1',
      csrf: sesi.csrf,
      baru: !ada,
      status: ada?.status ?? 'draf',
      id: ada?.id ?? null,
      sampulId: ada?.sampulId ?? null,
      galeri: ada ? data.galeri(ada.id) : [],
      galat: {},
      jaringan: false,
      kilas: null,
    };
    if (!csrfOk(ctx, body)) return gambarForm(ctx, { ...tampil, jaringan: true }, 403);
    const aksi = field(body, 'aksi');
    const mode = modeAksi(aksi, tampil.status);
    if (!mode) return gambarForm(ctx, { ...tampil, jaringan: true }, 400);
    const tahunMaks = tahunJakarta(sekarang()) + 1;
    const hasil = validasiKarya(
      {
        judul: tampil.judul,
        slug: tampil.slug,
        ringkasan: tampil.ringkasan,
        deskripsi: tampil.deskripsi,
        kategori: tampil.kategori,
        tahun: tampil.tahun,
        peran: tampil.peran,
        tautanDemo: tampil.tautanDemo,
        tautanSumber: tampil.tautanSumber,
        unggulan: tampil.unggulan,
      },
      mode,
      tahunMaks,
    );
    const galat = { ...hasil.galat };
    let slug = tampil.slug.trim();
    if (!galat.judul && !galat.slug) {
      if (!slug) {
        const pilih = data.pilihSlug(keSlug(tampil.judul), (calon) => data.slugKaryaAda(calon, ada?.id));
        if ('galat' in pilih) galat.slug = pilih.galat === 'pendek' ? NASKAH.slugKosong : NASKAH.slugDipakai;
        else slug = pilih.slug;
      } else if (data.slugKaryaAda(slug, ada?.id)) galat.slug = NASKAH.slugDipakai;
    }
    if (!slug && !galat.slug) galat.slug = NASKAH.slugKosong;

    const buangSampul = aksi === 'keluarkan-sampul';
    const idGaleri = aksi.startsWith('keluarkan-galeri:') ? aksi.slice('keluarkan-galeri:'.length) : '';
    const buangGaleri = UUID.test(idGaleri) ? idGaleri : '';
    const sampulFile = files(body, 'sampul')[0];
    const galeriFile = files(body, 'galeri');
    let sampulSiap: { buf: Buffer; tipe: TipeGambar } | null = null;
    if (sampulFile) {
      const cek = await bacaGambar(sampulFile, NASKAH.sampulTipe);
      if ('galat' in cek) galat.sampul = cek.galat;
      else sampulSiap = cek;
    } else if (mode === 'terbit' && (buangSampul || !ada?.sampulId)) galat.sampul = NASKAH.sampulTerbit;

    const galeriSiap: { buf: Buffer; tipe: TipeGambar }[] = [];
    const semula = ada ? data.galeri(ada.id) : [];
    const tetap = semula.filter((item) => item.id !== buangGaleri);
    for (const file of galeriFile) {
      const cek = await bacaGambar(file, NASKAH.galeriTipe);
      if ('galat' in cek) {
        galat.galeri = cek.galat;
        break;
      }
      galeriSiap.push(cek);
    }
    if (!galat.galeri && tetap.length + galeriSiap.length > 8) galat.galeri = NASKAH.galeriJumlah;
    if (tampil.unggulan && data.jumlahUnggulan(sesi.kreator.id, ada?.id) >= 3) galat.unggulan = NASKAH.unggulan;

    if (Object.keys(galat).length > 0 || !hasil.nilai) {
      return gambarForm(ctx, { ...tampil, galat }, 422);
    }
    const nilai = hasil.nilai;
    const baru: string[] = [];
    try {
      let sampulId = ada?.sampulId ?? null;
      if (sampulSiap) {
        sampulId = data.simpanBerkas(sesi.kreator.id, sampulSiap.buf, sampulSiap.tipe, sekarang().toISOString());
        baru.push(sampulId);
      } else if (buangSampul) sampulId = null;
      const galeri = tetap.map((item) => ({ id: item.id, berkasId: item.berkasId }));
      for (const siap of galeriSiap) {
        const berkasId = data.simpanBerkas(sesi.kreator.id, siap.buf, siap.tipe, sekarang().toISOString());
        baru.push(berkasId);
        galeri.push({ id: crypto.randomUUID(), berkasId });
      }
      const simpan = {
        ...nilai,
        slug,
        status: mode === 'terbit' ? ('terbit' as const) : ('draf' as const),
        sampulId,
        galeri,
      };
      if (!ada) data.buatKarya(sesi.kreator.id, simpan, sekarang().toISOString());
      else data.ubahKarya(ada.id, sesi.kreator.id, simpan, sekarang().toISOString());
      const buang = new Set<string>();
      if (ada?.sampulId && ada.sampulId !== sampulId) buang.add(ada.sampulId);
      for (const item of semula) {
        if (!galeri.some((tetapItem) => tetapItem.berkasId === item.berkasId)) buang.add(item.berkasId);
      }
      for (const berkasId of buang) data.hapusBerkas(berkasId, sesi.kreator.id);
      if (!ada) {
        data.setKilas(sesi.id, { jenis: 'ok', teks: NASKAH.karyaDisimpan });
        return selesai('/dasbor/karya', ctx.kuki, c.req.header('accept'));
      }
      data.setKilas(sesi.id, { jenis: 'ok', teks: NASKAH.perubahanDisimpan });
      return selesai(`/dasbor/karya/${ada.id}`, ctx.kuki, c.req.header('accept'));
    } catch (err) {
      for (const berkasId of baru) data.hapusBerkas(berkasId, sesi.kreator.id);
      if (err instanceof Bentrok) return gambarForm(ctx, { ...tampil, galat: { slug: NASKAH.slugDipakai } }, 422);
      throw err;
    }
  };

  app.get('/dasbor/karya/baru', (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    return gambarForm(ctx, { ...formKosong(ctx.sesi!.csrf), kilas: data.ambilKilas(ctx.sesi!.id) }, 200);
  });
  app.post('/dasbor/karya/baru', (c) => simpanForm(c, null));
  app.get('/dasbor/karya/:id', (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const id = c.req.param('id');
    if (!UUID.test(id)) return tidakAda(ctx, true);
    const karya = data.karyaMilik(id, ctx.sesi!.kreator.id);
    if (!karya) return tidakAda(ctx, true);
    const form = dariKarya(karya);
    form.galeri = data.galeri(karya.id);
    form.csrf = ctx.sesi!.csrf;
    form.kilas = data.ambilKilas(ctx.sesi!.id);
    return gambarForm(ctx, form, 200);
  });
  app.post('/dasbor/karya/:id', (c) => {
    const id = c.req.param('id');
    if (!UUID.test(id)) {
      const ctx = muat(c);
      const tolak = wajib(c, ctx);
      if (tolak) return tolak;
      return tidakAda(ctx, true);
    }
    return simpanForm(c, id);
  });

  const profilTampil = (kreator: SesiAktif['kreator'], tautan = kreator.tautan) => ({
    emailAkun: kreator.email,
    nama: kreator.namaTampilan,
    slug: kreator.slugProfil,
    peran: kreator.peran ?? '',
    kalimat: kreator.kalimat ?? '',
    tentang: kreator.tentang ?? '',
    emailKontak: kreator.emailKontak ?? '',
    lokasi: kreator.lokasi ?? '',
    tautan: tautan.length > 0 ? tautan : [{ label: '', url: '' }],
    fotoId: kreator.fotoId,
  });

  app.get('/dasbor/profil', (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const segar = data.kreatorId(ctx.sesi!.kreator.id)!;
    return html(
      halamanProfilSaya({
        ...profilTampil(segar),
        galat: {},
        jaringan: false,
        kilas: data.ambilKilas(ctx.sesi!.id),
        csrf: ctx.sesi!.csrf,
      }),
      200,
      ctx.kuki,
    );
  });

  app.post('/dasbor/profil', async (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const sesi = ctx.sesi!;
    const body = (await c.req.parseBody({ all: true })) as Badan;
    const label = fields(body, 'tautan_label');
    const url = fields(body, 'tautan_url');
    let tautan = (label.length > 0 ? label : ['']).map((item, i) => ({ label: item, url: url[i] ?? '' }));
    const dasar = {
      emailAkun: sesi.kreator.email,
      nama: field(body, 'nama_tampilan'),
      slug: field(body, 'slug_profil'),
      peran: field(body, 'peran'),
      kalimat: field(body, 'kalimat'),
      tentang: field(body, 'tentang'),
      emailKontak: field(body, 'email_kontak'),
      lokasi: field(body, 'lokasi'),
      tautan,
      fotoId: data.kreatorId(sesi.kreator.id)?.fotoId ?? null,
      galat: {} as Record<string, string>,
      jaringan: false,
      kilas: null as Kilas | null,
      csrf: sesi.csrf,
    };
    const gambar = (tambahan: Partial<typeof dasar>, status: number) =>
      html(halamanProfilSaya({ ...dasar, ...tambahan }), status, ctx.kuki);
    if (!csrfOk(ctx, body)) return gambar({ jaringan: true }, 403);
    const aksi = field(body, 'aksi') || 'simpan';
    if (aksi === 'tambah') {
      if (tautan.length < 5) tautan = [...tautan, { label: '', url: '' }];
      return gambar({ tautan }, 200);
    }
    if (aksi.startsWith('hapus-tautan:')) {
      const indeks = Number(aksi.slice('hapus-tautan:'.length));
      if (Number.isInteger(indeks) && indeks >= 0 && indeks < tautan.length) tautan.splice(indeks, 1);
      if (tautan.length === 0) tautan = [{ label: '', url: '' }];
      return gambar({ tautan }, 200);
    }
    const hasil = validasiProfil({
      nama: dasar.nama,
      slug: dasar.slug,
      peran: dasar.peran,
      kalimat: dasar.kalimat,
      tentang: dasar.tentang,
      emailKontak: dasar.emailKontak,
      lokasi: dasar.lokasi,
      tautan,
    });
    const galat = { ...hasil.galat };
    if (hasil.nilai && data.slugProfilAda(hasil.nilai.slugProfil, sesi.kreator.id)) galat.slug = NASKAH.slugDipakai;
    const foto = files(body, 'foto')[0];
    let fotoSiap: { buf: Buffer; tipe: TipeGambar } | null = null;
    if (foto) {
      const cek = await bacaGambar(foto, NASKAH.sampulTipe);
      if ('galat' in cek) galat.foto = cek.galat;
      else fotoSiap = cek;
    }
    if (Object.keys(galat).length > 0 || !hasil.nilai) return gambar({ galat, tautan }, 422);
    const lama = data.kreatorId(sesi.kreator.id);
    let fotoId = lama?.fotoId ?? null;
    const baru: string[] = [];
    try {
      if (fotoSiap) {
        fotoId = data.simpanBerkas(sesi.kreator.id, fotoSiap.buf, fotoSiap.tipe, sekarang().toISOString());
        baru.push(fotoId);
      } else if (aksi === 'keluarkan-foto') fotoId = null;
      data.simpanProfil(sesi.kreator.id, { ...hasil.nilai, fotoId, sekarang: sekarang().toISOString() });
      if (lama?.fotoId && lama.fotoId !== fotoId) data.hapusBerkas(lama.fotoId, sesi.kreator.id);
      data.setKilas(sesi.id, { jenis: 'ok', teks: NASKAH.profilDisimpan });
      return selesai('/dasbor/profil', ctx.kuki, c.req.header('accept'));
    } catch (err) {
      for (const berkasId of baru) data.hapusBerkas(berkasId, sesi.kreator.id);
      if (err instanceof Bentrok) return gambar({ galat: { slug: NASKAH.slugDipakai }, tautan }, 422);
      throw err;
    }
  });

  app.get('/dasbor/sandi', (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    return html(
      halamanSandi({ galat: {}, jaringan: false, kilas: data.ambilKilas(ctx.sesi!.id), csrf: ctx.sesi!.csrf }),
      200,
      ctx.kuki,
    );
  });

  app.post('/dasbor/sandi', async (c) => {
    const ctx = muat(c);
    const tolak = wajib(c, ctx);
    if (tolak) return tolak;
    const body = (await c.req.parseBody()) as Badan;
    const saat = field(body, 'sandi_saat_ini');
    const baru = field(body, 'sandi_baru');
    const ulang = field(body, 'ulang_sandi');
    const gambar = (galat: Record<string, string>, status: number, jaringan = false) =>
      html(halamanSandi({ galat, jaringan, kilas: null, csrf: ctx.sesi!.csrf }), status, ctx.kuki);
    if (!csrfOk(ctx, body)) return gambar({}, 403, true);
    const kreator = data.kreatorId(ctx.sesi!.kreator.id);
    if (!kreator) return tidakAda(ctx, true);
    const galat: Record<string, string> = {};
    const cocok = await cocokSandi(saat, kreator.sandiHash);
    if (!cocok) galat.saat = NASKAH.sandiSaatIni;
    if (!sandiLolos(baru)) galat.baru = NASKAH.sandiBaruAturan;
    else if (cocok && baru === saat) galat.baru = NASKAH.sandiBaruBeda;
    if (baru !== ulang) galat.ulang = NASKAH.ulangSandi;
    if (Object.keys(galat).length > 0) return gambar(galat, 422);
    data.gantiSandi(kreator.id, await hashSandi(baru), sekarang().toISOString());
    data.setKilas(ctx.sesi!.id, { jenis: 'ok', teks: NASKAH.sandiDiganti });
    return selesai('/dasbor/sandi', ctx.kuki, c.req.header('accept'));
  });

  app.notFound((c) => {
    const ctx = muat(c);
    const path = new URL(c.req.url).pathname;
    if (path === '/dasbor' || path.startsWith('/dasbor/')) {
      if (!ctx.sesi) return keMasuk(c, ctx);
      return tidakAda(ctx, true);
    }
    return tidakAda(ctx, false);
  });

  app.onError((err, c) => {
    console.error('galat', err instanceof Error ? err.name : 'galat');
    const path = new URL(c.req.url).pathname;
    return html(halamanMuatGagal(path.startsWith('/dasbor')), 500, []);
  });

  return { app, data, tutup: () => data.tutup() };
}

function modeAksi(aksi: string, status: 'draf' | 'terbit'): ModeKarya | null {
  if (aksi === 'draf' && status === 'draf') return 'draf';
  if (aksi === 'terbit') return 'terbit';
  if (aksi === 'simpan' && status === 'terbit') return 'terbit';
  if (aksi === 'tarik' && status === 'terbit') return 'tarik';
  if (aksi === 'keluarkan-sampul' || aksi.startsWith('keluarkan-galeri:')) return status === 'terbit' ? 'terbit' : 'draf';
  return null;
}
