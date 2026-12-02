import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ekstensi, type TipeGambar } from './berkas.js';
import { kandidatSlug, slugPola } from './teks.js';

export class Bentrok extends Error {
  constructor(public bidang: 'email' | 'slug' | 'slug_profil') {
    super(bidang);
  }
}

export type Tautan = { label: string; url: string };

export type Kreator = {
  id: string;
  namaTampilan: string;
  slugProfil: string;
  email: string;
  sandiHash: string;
  peran: string | null;
  kalimat: string | null;
  tentang: string | null;
  emailKontak: string | null;
  lokasi: string | null;
  tautan: Tautan[];
  fotoId: string | null;
  dibuatPada: string;
  diubahPada: string;
};

export type Karya = {
  id: string;
  pemilikId: string;
  judul: string;
  slug: string;
  ringkasan: string | null;
  deskripsi: string | null;
  kategori: string | null;
  kategoriKunci: string | null;
  tahun: number | null;
  peran: string | null;
  tautanDemo: string | null;
  tautanSumber: string | null;
  sampulId: string | null;
  status: 'draf' | 'terbit';
  unggulan: boolean;
  urutan: number;
  waktuTerbit: string | null;
  dibuatPada: string;
  diubahPada: string;
  namaKreator: string;
  slugProfil: string;
};

export type GaleriItem = { id: string; berkasId: string; posisi: number };

export type Kilas =
  | { jenis: 'ok'; teks: string }
  | { jenis: 'galat'; baris: string[] }
  | { jenis: 'jaringan'; teks: string };

type Baris = Record<string, unknown>;

const SKEMA = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS kreator (
  id TEXT PRIMARY KEY,
  nama_tampilan TEXT NOT NULL,
  slug_profil TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  email_kunci TEXT NOT NULL UNIQUE,
  sandi_hash TEXT NOT NULL,
  peran TEXT,
  kalimat TEXT,
  tentang TEXT,
  email_kontak TEXT,
  lokasi TEXT,
  tautan_json TEXT NOT NULL DEFAULT '[]',
  foto_id TEXT,
  dibuat_pada TEXT NOT NULL,
  diubah_pada TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS kategori (
  kunci TEXT PRIMARY KEY,
  tampilan TEXT NOT NULL,
  dibuat_pada TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS berkas (
  id TEXT PRIMARY KEY,
  pemilik_id TEXT NOT NULL,
  nama_simpan TEXT NOT NULL,
  tipe TEXT NOT NULL,
  ukuran INTEGER NOT NULL,
  dibuat_pada TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS karya (
  id TEXT PRIMARY KEY,
  pemilik_id TEXT NOT NULL,
  judul TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  ringkasan TEXT,
  deskripsi TEXT,
  kategori TEXT,
  kategori_kunci TEXT,
  tahun INTEGER,
  peran TEXT,
  tautan_demo TEXT,
  tautan_sumber TEXT,
  sampul_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('draf', 'terbit')),
  unggulan INTEGER NOT NULL DEFAULT 0 CHECK (unggulan IN (0, 1)),
  urutan INTEGER NOT NULL,
  waktu_terbit TEXT,
  dibuat_pada TEXT NOT NULL,
  diubah_pada TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS karya_pemilik ON karya(pemilik_id, urutan);
CREATE INDEX IF NOT EXISTS karya_publik ON karya(status, waktu_terbit);
CREATE TABLE IF NOT EXISTS galeri (
  id TEXT PRIMARY KEY,
  karya_id TEXT NOT NULL,
  berkas_id TEXT NOT NULL,
  posisi INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sesi (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  kreator_id TEXT NOT NULL,
  csrf TEXT NOT NULL,
  berakhir_pada TEXT NOT NULL,
  kilas TEXT,
  dibuat_pada TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS gagal_masuk (
  email TEXT PRIMARY KEY,
  gagal_json TEXT NOT NULL,
  terkunci_sampai TEXT
);
`;

function teks(row: Baris, kunci: string): string {
  const nilai = row[kunci];
  if (typeof nilai !== 'string') throw new Error('data');
  return nilai;
}

function teksNull(row: Baris, kunci: string): string | null {
  const nilai = row[kunci];
  if (nilai == null) return null;
  if (typeof nilai !== 'string') throw new Error('data');
  return nilai;
}

function angkaNull(row: Baris, kunci: string): number | null {
  const nilai = row[kunci];
  if (nilai == null) return null;
  if (typeof nilai === 'number') return nilai;
  if (typeof nilai === 'bigint') return Number(nilai);
  throw new Error('data');
}

function bacaTautan(json: string): Tautan[] {
  try {
    const nilai = JSON.parse(json) as unknown;
    if (!Array.isArray(nilai)) return [];
    return nilai.filter(
      (item): item is Tautan =>
        !!item &&
        typeof item === 'object' &&
        typeof (item as Tautan).label === 'string' &&
        typeof (item as Tautan).url === 'string',
    );
  } catch {
    return [];
  }
}

function keKreator(row: Baris): Kreator {
  return {
    id: teks(row, 'id'),
    namaTampilan: teks(row, 'nama_tampilan'),
    slugProfil: teks(row, 'slug_profil'),
    email: teks(row, 'email'),
    sandiHash: teks(row, 'sandi_hash'),
    peran: teksNull(row, 'peran'),
    kalimat: teksNull(row, 'kalimat'),
    tentang: teksNull(row, 'tentang'),
    emailKontak: teksNull(row, 'email_kontak'),
    lokasi: teksNull(row, 'lokasi'),
    tautan: bacaTautan(teks(row, 'tautan_json')),
    fotoId: teksNull(row, 'foto_id'),
    dibuatPada: teks(row, 'dibuat_pada'),
    diubahPada: teks(row, 'diubah_pada'),
  };
}

function keKarya(row: Baris): Karya {
  const status = teks(row, 'status');
  if (status !== 'draf' && status !== 'terbit') throw new Error('data');
  return {
    id: teks(row, 'id'),
    pemilikId: teks(row, 'pemilik_id'),
    judul: teks(row, 'judul'),
    slug: teks(row, 'slug'),
    ringkasan: teksNull(row, 'ringkasan'),
    deskripsi: teksNull(row, 'deskripsi'),
    kategori: teksNull(row, 'kategori'),
    kategoriKunci: teksNull(row, 'kategori_kunci'),
    tahun: angkaNull(row, 'tahun'),
    peran: teksNull(row, 'peran'),
    tautanDemo: teksNull(row, 'tautan_demo'),
    tautanSumber: teksNull(row, 'tautan_sumber'),
    sampulId: teksNull(row, 'sampul_id'),
    status,
    unggulan: Number(row.unggulan) === 1,
    urutan: Number(row.urutan),
    waktuTerbit: teksNull(row, 'waktu_terbit'),
    dibuatPada: teks(row, 'dibuat_pada'),
    diubahPada: teks(row, 'diubah_pada'),
    namaKreator: teks(row, 'nama_tampilan'),
    slugProfil: teks(row, 'slug_profil'),
  };
}

const SQL_KARYA = `
SELECT karya.*, kreator.nama_tampilan, kreator.slug_profil
FROM karya JOIN kreator ON kreator.id = karya.pemilik_id
`;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('base64url');
}

function tokenAman(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length || ba.length === 0) return false;
  return timingSafeEqual(ba, bb);
}

function bentrokDari(err: unknown): Bentrok | null {
  const pesan = err instanceof Error ? err.message : '';
  if (!pesan.includes('UNIQUE constraint failed')) return null;
  if (pesan.includes('email_kunci')) return new Bentrok('email');
  if (pesan.includes('slug_profil')) return new Bentrok('slug_profil');
  if (pesan.includes('karya.slug') || pesan.endsWith('.slug')) return new Bentrok('slug');
  return new Bentrok('slug');
}

export type SimpanKarya = {
  judul: string;
  slug: string;
  ringkasan: string | null;
  deskripsi: string | null;
  kategori: string | null;
  tahun: number | null;
  peran: string | null;
  tautanDemo: string | null;
  tautanSumber: string | null;
  unggulan: boolean;
  status: 'draf' | 'terbit';
  sampulId: string | null;
  galeri: { id: string; berkasId: string }[];
};

export class Data {
  readonly db: DatabaseSync;
  readonly folderBerkas: string;

  constructor(folderData: string) {
    mkdirSync(folderData, { recursive: true });
    this.folderBerkas = join(folderData, 'berkas');
    mkdirSync(this.folderBerkas, { recursive: true });
    this.db = new DatabaseSync(join(folderData, 'portofolio.sqlite'));
    this.db.exec(SKEMA);
  }

  tutup(): void {
    this.db.close();
  }

  private semua(sql: string, ...arg: (string | number | null | bigint)[]): Baris[] {
    return this.db.prepare(sql).all(...arg) as Baris[];
  }

  private satu(sql: string, ...arg: (string | number | null | bigint)[]): Baris | undefined {
    return this.db.prepare(sql).get(...arg) as Baris | undefined;
  }

  private jalan(sql: string, ...arg: (string | number | null | bigint)[]): void {
    this.db.prepare(sql).run(...arg);
  }

  transaksi<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const hasil = fn();
      this.db.exec('COMMIT');
      return hasil;
    } catch (err) {
      try {
        this.db.exec('ROLLBACK');
      } catch {
        /* transaksi sudah tertutup */
      }
      throw err;
    }
  }

  kreatorId(id: string): Kreator | null {
    const row = this.satu('SELECT * FROM kreator WHERE id = ?', id);
    return row ? keKreator(row) : null;
  }

  kreatorEmail(kunci: string): Kreator | null {
    const row = this.satu('SELECT * FROM kreator WHERE email_kunci = ?', kunci);
    return row ? keKreator(row) : null;
  }

  kreatorSlug(slug: string): Kreator | null {
    const row = this.satu('SELECT * FROM kreator WHERE slug_profil = ?', slug);
    return row ? keKreator(row) : null;
  }

  slugProfilAda(slug: string, kecualiId?: string): boolean {
    const row = this.satu(
      'SELECT 1 AS ada FROM kreator WHERE slug_profil = ? AND id != ?',
      slug,
      kecualiId ?? '',
    );
    return !!row;
  }

  slugKaryaAda(slug: string, kecualiId?: string): boolean {
    const row = this.satu('SELECT 1 AS ada FROM karya WHERE slug = ? AND id != ?', slug, kecualiId ?? '');
    return !!row;
  }

  pilihSlug(dasar: string, sudah: (slug: string) => boolean): { slug: string } | { galat: 'pendek' | 'penuh' } {
    if (!slugPola(dasar)) return { galat: 'pendek' };
    if (!sudah(kandidatSlug(dasar, null))) return { slug: kandidatSlug(dasar, null) };
    for (let n = 2; n <= 50; n += 1) {
      const calon = kandidatSlug(dasar, n);
      if (slugPola(calon) && !sudah(calon)) return { slug: calon };
    }
    return { galat: 'penuh' };
  }

  buatKreator(input: {
    namaTampilan: string;
    slugProfil: string;
    email: string;
    emailKunci: string;
    sandiHash: string;
    sekarang: string;
  }): Kreator {
    const id = crypto.randomUUID();
    try {
      this.transaksi(() => {
        this.jalan(
          `INSERT INTO kreator (
            id, nama_tampilan, slug_profil, email, email_kunci, sandi_hash, tautan_json, dibuat_pada, diubah_pada
          ) VALUES (?, ?, ?, ?, ?, ?, '[]', ?, ?)`,
          id,
          input.namaTampilan,
          input.slugProfil,
          input.email,
          input.emailKunci,
          input.sandiHash,
          input.sekarang,
          input.sekarang,
        );
      });
    } catch (err) {
      const bentrok = bentrokDari(err);
      if (bentrok) throw bentrok;
      throw err;
    }
    const kreator = this.kreatorId(id);
    if (!kreator) throw new Error('data');
    return kreator;
  }

  simpanProfil(
    id: string,
    input: {
      namaTampilan: string;
      slugProfil: string;
      peran: string | null;
      kalimat: string | null;
      tentang: string | null;
      emailKontak: string | null;
      lokasi: string | null;
      tautan: Tautan[];
      fotoId: string | null;
      sekarang: string;
    },
  ): void {
    try {
      this.transaksi(() => {
        this.jalan(
          `UPDATE kreator SET nama_tampilan = ?, slug_profil = ?, peran = ?, kalimat = ?, tentang = ?,
           email_kontak = ?, lokasi = ?, tautan_json = ?, foto_id = ?, diubah_pada = ? WHERE id = ?`,
          input.namaTampilan,
          input.slugProfil,
          input.peran,
          input.kalimat,
          input.tentang,
          input.emailKontak,
          input.lokasi,
          JSON.stringify(input.tautan),
          input.fotoId,
          input.sekarang,
          id,
        );
      });
    } catch (err) {
      const bentrok = bentrokDari(err);
      if (bentrok) throw bentrok;
      throw err;
    }
  }

  gantiSandi(id: string, sandiHash: string, sekarang: string): void {
    this.jalan('UPDATE kreator SET sandi_hash = ?, diubah_pada = ? WHERE id = ?', sandiHash, sekarang, id);
  }

  jumlahUnggulan(pemilikId: string, kecualiId?: string): number {
    const row = this.satu(
      'SELECT COUNT(*) AS n FROM karya WHERE pemilik_id = ? AND unggulan = 1 AND id != ?',
      pemilikId,
      kecualiId ?? '',
    );
    return Number(row?.n ?? 0);
  }

  urutanBaru(pemilikId: string): number {
    const row = this.satu('SELECT MIN(urutan) AS m FROM karya WHERE pemilik_id = ?', pemilikId);
    if (row?.m == null) return 0;
    return Number(row.m) - 1;
  }

  private kanonKategori(tampilan: string | null, sekarang: string): { tampilan: string; kunci: string } | null {
    if (!tampilan) return null;
    const kunci = tampilan.trim().toLowerCase().replace(/\s+/g, ' ');
    this.jalan(
      'INSERT INTO kategori (kunci, tampilan, dibuat_pada) VALUES (?, ?, ?) ON CONFLICT(kunci) DO NOTHING',
      kunci,
      tampilan.trim(),
      sekarang,
    );
    const row = this.satu('SELECT tampilan FROM kategori WHERE kunci = ?', kunci);
    return { kunci, tampilan: row ? teks(row, 'tampilan') : tampilan.trim() };
  }

  buatKarya(pemilikId: string, input: SimpanKarya, sekarang: string): string {
    const id = crypto.randomUUID();
    try {
      this.transaksi(() => {
        const kategori = this.kanonKategori(input.kategori, sekarang);
        const urutan = this.urutanBaru(pemilikId);
        this.jalan(
          `INSERT INTO karya (
            id, pemilik_id, judul, slug, ringkasan, deskripsi, kategori, kategori_kunci, tahun, peran,
            tautan_demo, tautan_sumber, sampul_id, status, unggulan, urutan, waktu_terbit, dibuat_pada, diubah_pada
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          id,
          pemilikId,
          input.judul,
          input.slug,
          input.ringkasan,
          input.deskripsi,
          kategori?.tampilan ?? null,
          kategori?.kunci ?? null,
          input.tahun,
          input.peran,
          input.tautanDemo,
          input.tautanSumber,
          input.sampulId,
          input.status,
          input.unggulan ? 1 : 0,
          urutan,
          input.status === 'terbit' ? sekarang : null,
          sekarang,
          sekarang,
        );
        input.galeri.forEach((item, indeks) => {
          this.jalan(
            'INSERT INTO galeri (id, karya_id, berkas_id, posisi) VALUES (?, ?, ?, ?)',
            item.id,
            id,
            item.berkasId,
            indeks + 1,
          );
        });
      });
    } catch (err) {
      const bentrok = bentrokDari(err);
      if (bentrok) throw bentrok;
      throw err;
    }
    return id;
  }

  ubahKarya(id: string, pemilikId: string, input: SimpanKarya, sekarang: string): boolean {
    const lama = this.karyaMilik(id, pemilikId);
    if (!lama) return false;
    try {
      this.transaksi(() => {
        const masih = this.karyaMilik(id, pemilikId);
        if (!masih) return;
        const kategori = this.kanonKategori(input.kategori, sekarang);
        const waktuTerbit =
          input.status === 'terbit' ? (masih.waktuTerbit ?? sekarang) : masih.waktuTerbit;
        this.jalan(
          `UPDATE karya SET judul = ?, slug = ?, ringkasan = ?, deskripsi = ?, kategori = ?, kategori_kunci = ?,
           tahun = ?, peran = ?, tautan_demo = ?, tautan_sumber = ?, sampul_id = ?, status = ?, unggulan = ?,
           waktu_terbit = ?, diubah_pada = ? WHERE id = ? AND pemilik_id = ?`,
          input.judul,
          input.slug,
          input.ringkasan,
          input.deskripsi,
          kategori?.tampilan ?? null,
          kategori?.kunci ?? null,
          input.tahun,
          input.peran,
          input.tautanDemo,
          input.tautanSumber,
          input.sampulId,
          input.status,
          input.unggulan ? 1 : 0,
          waktuTerbit,
          sekarang,
          id,
          pemilikId,
        );
        this.jalan('DELETE FROM galeri WHERE karya_id = ?', id);
        input.galeri.forEach((item, indeks) => {
          this.jalan(
            'INSERT INTO galeri (id, karya_id, berkas_id, posisi) VALUES (?, ?, ?, ?)',
            item.id,
            id,
            item.berkasId,
            indeks + 1,
          );
        });
      });
    } catch (err) {
      const bentrok = bentrokDari(err);
      if (bentrok) throw bentrok;
      throw err;
    }
    return true;
  }

  karyaMilik(id: string, pemilikId: string): Karya | null {
    const row = this.satu(`${SQL_KARYA} WHERE karya.id = ? AND karya.pemilik_id = ?`, id, pemilikId);
    return row ? keKarya(row) : null;
  }

  karyaId(id: string): Karya | null {
    const row = this.satu(`${SQL_KARYA} WHERE karya.id = ?`, id);
    return row ? keKarya(row) : null;
  }

  karyaPublikSlug(slug: string): Karya | null {
    const row = this.satu(`${SQL_KARYA} WHERE karya.slug = ? AND karya.status = 'terbit'`, slug);
    return row ? keKarya(row) : null;
  }

  galeri(karyaId: string): GaleriItem[] {
    return this.semua(
      'SELECT id, berkas_id, posisi FROM galeri WHERE karya_id = ? ORDER BY posisi ASC, id ASC',
      karyaId,
    ).map((row) => ({
      id: teks(row, 'id'),
      berkasId: teks(row, 'berkas_id'),
      posisi: Number(row.posisi),
    }));
  }

  daftarPublik(kategoriKunci: string | null, offset: number): Karya[] {
    const sql = `${SQL_KARYA} WHERE karya.status = 'terbit' AND (? IS NULL OR karya.kategori_kunci = ?)
      ORDER BY karya.waktu_terbit DESC, karya.judul COLLATE NOCASE ASC LIMIT 12 OFFSET ?`;
    return this.semua(sql, kategoriKunci, kategoriKunci, offset).map(keKarya);
  }

  jumlahPublik(kategoriKunci: string | null): number {
    const row = this.satu(
      `SELECT COUNT(*) AS n FROM karya WHERE status = 'terbit' AND (? IS NULL OR kategori_kunci = ?)`,
      kategoriKunci,
      kategoriKunci,
    );
    return Number(row?.n ?? 0);
  }

  kategoriPublik(): string[] {
    return this.semua(
      `SELECT tampilan FROM kategori k
       WHERE EXISTS (SELECT 1 FROM karya WHERE status = 'terbit' AND kategori_kunci = k.kunci)
       ORDER BY k.dibuat_pada ASC, k.kunci ASC`,
    ).map((row) => teks(row, 'tampilan'));
  }

  kunciKategori(tampilan: string): string | null {
    const kunci = tampilan.trim().toLowerCase().replace(/\s+/g, ' ');
    const row = this.satu('SELECT kunci FROM kategori WHERE kunci = ?', kunci);
    return row ? teks(row, 'kunci') : null;
  }

  karyaKreator(pemilikId: string, hanyaTerbit: boolean): Karya[] {
    const sql = hanyaTerbit
      ? `${SQL_KARYA} WHERE karya.pemilik_id = ? AND karya.status = 'terbit' ORDER BY karya.urutan ASC, karya.judul ASC`
      : `${SQL_KARYA} WHERE karya.pemilik_id = ? ORDER BY karya.urutan ASC, karya.judul ASC`;
    return this.semua(sql, pemilikId).map(keKarya);
  }

  saringKarya(pemilikId: string, status: 'semua' | 'draf' | 'terbit', cari: string): Karya[] {
    const syaratStatus = status === 'semua' ? '' : ' AND karya.status = ?';
    const syaratCari = cari ? " AND LOWER(karya.judul) LIKE ? ESCAPE '\\'" : '';
    const arg: (string | number | null)[] = [pemilikId];
    if (status !== 'semua') arg.push(status);
    if (cari) arg.push(`%${cari.toLowerCase().replace(/[\\%_]/g, (h) => `\\${h}`)}%`);
    return this.semua(
      `${SQL_KARYA} WHERE karya.pemilik_id = ?${syaratStatus}${syaratCari} ORDER BY karya.urutan ASC, karya.judul ASC`,
      ...arg,
    ).map(keKarya);
  }

  hitung(pemilikId: string): { semua: number; terbit: number; draf: number; unggulan: number } {
    const row = this.satu(
      `SELECT COUNT(*) AS semua,
        SUM(CASE WHEN status = 'terbit' THEN 1 ELSE 0 END) AS terbit,
        SUM(CASE WHEN status = 'draf' THEN 1 ELSE 0 END) AS draf,
        SUM(CASE WHEN unggulan = 1 THEN 1 ELSE 0 END) AS unggulan
       FROM karya WHERE pemilik_id = ?`,
      pemilikId,
    );
    return {
      semua: Number(row?.semua ?? 0),
      terbit: Number(row?.terbit ?? 0),
      draf: Number(row?.draf ?? 0),
      unggulan: Number(row?.unggulan ?? 0),
    };
  }

  terakhirDiubah(pemilikId: string): Karya[] {
    return this.semua(
      `${SQL_KARYA} WHERE karya.pemilik_id = ? ORDER BY karya.diubah_pada DESC, karya.judul ASC LIMIT 5`,
      pemilikId,
    ).map(keKarya);
  }

  tukarUrutan(pemilikId: string, idA: string, idB: string): void {
    this.transaksi(() => {
      const a = this.karyaMilik(idA, pemilikId);
      const b = this.karyaMilik(idB, pemilikId);
      if (!a || !b) return;
      this.jalan('UPDATE karya SET urutan = ? WHERE id = ? AND pemilik_id = ?', b.urutan, a.id, pemilikId);
      this.jalan('UPDATE karya SET urutan = ? WHERE id = ? AND pemilik_id = ?', a.urutan, b.id, pemilikId);
    });
  }

  setUnggulan(pemilikId: string, id: string, nilai: boolean, sekarang: string): boolean {
    const karya = this.karyaMilik(id, pemilikId);
    if (!karya) return false;
    this.jalan(
      'UPDATE karya SET unggulan = ?, diubah_pada = ? WHERE id = ? AND pemilik_id = ?',
      nilai ? 1 : 0,
      sekarang,
      id,
      pemilikId,
    );
    return true;
  }

  setStatus(pemilikId: string, id: string, status: 'draf' | 'terbit', sekarang: string): boolean {
    const karya = this.karyaMilik(id, pemilikId);
    if (!karya) return false;
    const waktu = status === 'terbit' ? (karya.waktuTerbit ?? sekarang) : karya.waktuTerbit;
    this.jalan(
      'UPDATE karya SET status = ?, waktu_terbit = ?, diubah_pada = ? WHERE id = ? AND pemilik_id = ?',
      status,
      waktu,
      sekarang,
      id,
      pemilikId,
    );
    return true;
  }

  hapusKarya(pemilikId: string, id: string): string[] {
    const karya = this.karyaMilik(id, pemilikId);
    if (!karya) return [];
    const berkas = [
      ...this.galeri(id).map((item) => item.berkasId),
      ...(karya.sampulId ? [karya.sampulId] : []),
    ];
    const nama = berkas
      .map((berkasId) => this.infoBerkas(berkasId)?.nama)
      .filter((item): item is string => !!item);
    this.transaksi(() => {
      this.jalan('DELETE FROM galeri WHERE karya_id = ?', id);
      this.jalan('DELETE FROM karya WHERE id = ? AND pemilik_id = ?', id, pemilikId);
      for (const berkasId of berkas) this.jalan('DELETE FROM berkas WHERE id = ? AND pemilik_id = ?', berkasId, pemilikId);
    });
    for (const item of nama) this.hapusNama(item);
    return berkas;
  }

  simpanBerkas(pemilikId: string, buf: Buffer, tipe: TipeGambar, sekarang: string): string {
    const id = crypto.randomUUID();
    const nama = `${id}.${ekstensi(tipe)}`;
    const jalur = this.jalur(nama);
    if (!jalur) throw new Error('jalur');
    writeFileSync(jalur, buf);
    this.jalan(
      'INSERT INTO berkas (id, pemilik_id, nama_simpan, tipe, ukuran, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?)',
      id,
      pemilikId,
      nama,
      tipe,
      buf.length,
      sekarang,
    );
    return id;
  }

  hapusBerkas(id: string, pemilikId: string): void {
    const row = this.satu('SELECT nama_simpan FROM berkas WHERE id = ? AND pemilik_id = ?', id, pemilikId);
    this.jalan('DELETE FROM berkas WHERE id = ? AND pemilik_id = ?', id, pemilikId);
    if (row) this.hapusNama(teks(row, 'nama_simpan'));
  }

  private hapusFile(id: string): void {
    const row = this.satu('SELECT nama_simpan FROM berkas WHERE id = ?', id);
    if (!row) return;
    this.hapusNama(teks(row, 'nama_simpan'));
  }

  private hapusNama(nama: string): void {
    const jalur = this.jalur(nama);
    if (!jalur) return;
    try {
      rmSync(jalur, { force: true });
    } catch {
      /* baris sudah hilang, URL tidak lagi dilayani */
    }
  }

  infoBerkas(id: string): { pemilikId: string; nama: string; tipe: string } | null {
    const row = this.satu('SELECT pemilik_id, nama_simpan, tipe FROM berkas WHERE id = ?', id);
    if (!row) return null;
    return { pemilikId: teks(row, 'pemilik_id'), nama: teks(row, 'nama_simpan'), tipe: teks(row, 'tipe') };
  }

  berkasPublik(id: string): boolean {
    if (this.satu('SELECT 1 AS ada FROM kreator WHERE foto_id = ?', id)) return true;
    if (this.satu("SELECT 1 AS ada FROM karya WHERE sampul_id = ? AND status = 'terbit'", id)) return true;
    if (
      this.satu(
        `SELECT 1 AS ada FROM galeri g JOIN karya k ON k.id = g.karya_id
         WHERE g.berkas_id = ? AND k.status = 'terbit'`,
        id,
      )
    ) {
      return true;
    }
    return false;
  }

  jalur(nama: string): string | null {
    if (!/^[0-9a-f-]+\.(jpg|png|webp)$/i.test(nama)) return null;
    const dasar = resolve(this.folderBerkas);
    const target = resolve(join(dasar, nama));
    if (!target.startsWith(dasar + sep)) return null;
    return target;
  }

  buatSesi(kreatorId: string, sekarang: Date): { token: string; csrf: string } {
    const token = randomBytes(32).toString('base64url');
    const csrf = randomBytes(32).toString('base64url');
    const id = crypto.randomUUID();
    const berakhir = new Date(sekarang.getTime() + 12 * 60 * 60 * 1000).toISOString();
    this.jalan(
      'INSERT INTO sesi (id, token_hash, kreator_id, csrf, berakhir_pada, dibuat_pada) VALUES (?, ?, ?, ?, ?, ?)',
      id,
      hashToken(token),
      kreatorId,
      csrf,
      berakhir,
      sekarang.toISOString(),
    );
    return { token, csrf };
  }

  sesi(token: string | null, sekarang: Date): { id: string; csrf: string; kreator: Kreator } | null {
    if (!token) return null;
    const row = this.satu('SELECT * FROM sesi WHERE token_hash = ?', hashToken(token));
    if (!row) return null;
    if (Date.parse(teks(row, 'berakhir_pada')) <= sekarang.getTime()) {
      this.jalan('DELETE FROM sesi WHERE id = ?', teks(row, 'id'));
      return null;
    }
    const kreator = this.kreatorId(teks(row, 'kreator_id'));
    if (!kreator) return null;
    return { id: teks(row, 'id'), csrf: teks(row, 'csrf'), kreator };
  }

  hapusSesi(id: string): void {
    this.jalan('DELETE FROM sesi WHERE id = ?', id);
  }

  setKilas(sesiId: string, kilas: Kilas): void {
    this.jalan('UPDATE sesi SET kilas = ? WHERE id = ?', JSON.stringify(kilas), sesiId);
  }

  ambilKilas(sesiId: string): Kilas | null {
    const row = this.satu('SELECT kilas FROM sesi WHERE id = ?', sesiId);
    this.jalan('UPDATE sesi SET kilas = NULL WHERE id = ?', sesiId);
    if (!row || row.kilas == null) return null;
    return bacaKilas(teks(row, 'kilas'));
  }

  statusKunci(email: string, sekarang: Date): 'buka' | 'kunci' {
    const row = this.satu('SELECT terkunci_sampai FROM gagal_masuk WHERE email = ?', email);
    if (!row || row.terkunci_sampai == null) return 'buka';
    if (Date.parse(teks(row, 'terkunci_sampai')) > sekarang.getTime()) return 'kunci';
    return 'buka';
  }

  catatGagal(email: string, sekarang: Date): 'salah' | 'kunci' {
    const batas = sekarang.getTime() - 15 * 60 * 1000;
    const row = this.satu('SELECT gagal_json, terkunci_sampai FROM gagal_masuk WHERE email = ?', email);
    let daftar: number[] = [];
    if (row) {
      try {
        const nilai = JSON.parse(teks(row, 'gagal_json')) as unknown;
        if (Array.isArray(nilai)) daftar = nilai.filter((item): item is number => typeof item === 'number');
      } catch {
        daftar = [];
      }
    }
    daftar = daftar.filter((waktu) => waktu > batas);
    daftar.push(sekarang.getTime());
    let terkunci: string | null = null;
    let hasil: 'salah' | 'kunci' = 'salah';
    if (daftar.length >= 5) {
      const kelima = daftar[4] ?? sekarang.getTime();
      terkunci = new Date(kelima + 15 * 60 * 1000).toISOString();
      if (daftar.length > 5) hasil = 'kunci';
    }
    this.jalan(
      `INSERT INTO gagal_masuk (email, gagal_json, terkunci_sampai) VALUES (?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET gagal_json = excluded.gagal_json, terkunci_sampai = excluded.terkunci_sampai`,
      email,
      JSON.stringify(daftar),
      terkunci,
    );
    return hasil;
  }

  hapusGagal(email: string): void {
    this.jalan('DELETE FROM gagal_masuk WHERE email = ?', email);
  }

  csrfSama(harapan: string, dapat: string): boolean {
    return tokenAman(harapan, dapat);
  }
}

function bacaKilas(json: string): Kilas | null {
  try {
    const nilai = JSON.parse(json) as Kilas;
    if (!nilai || typeof nilai !== 'object') return null;
    if (nilai.jenis === 'ok' && typeof nilai.teks === 'string') return nilai;
    if (nilai.jenis === 'jaringan' && typeof nilai.teks === 'string') return nilai;
    if (nilai.jenis === 'galat' && Array.isArray(nilai.baris) && nilai.baris.every((item) => typeof item === 'string')) {
      return nilai;
    }
    return null;
  } catch {
    return null;
  }
}

export function pagarBaru(): string {
  return randomBytes(32).toString('base64url');
}
