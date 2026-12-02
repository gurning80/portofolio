import { NASKAH, pesanTahun } from './naskah.js';
import { emailValid, httpsValid, sandiLolos, slugPola } from './teks.js';
import type { Tautan } from './data.js';

export type ModeKarya = 'draf' | 'terbit' | 'tarik';

export type TampilKarya = {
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
};

export type NilaiKarya = {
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
};

export type TampilProfil = {
  nama: string;
  slug: string;
  peran: string;
  kalimat: string;
  tentang: string;
  emailKontak: string;
  lokasi: string;
  tautan: { label: string; url: string }[];
};

export type NilaiProfil = {
  namaTampilan: string;
  slugProfil: string;
  peran: string | null;
  kalimat: string | null;
  tentang: string | null;
  emailKontak: string | null;
  lokasi: string | null;
  tautan: Tautan[];
};

function opsional(nilai: string): string | null {
  const t = nilai.trim();
  return t.length === 0 ? null : t;
}

function panjang(nilai: string | null, min: number, maks: number): boolean {
  if (nilai === null) return true;
  return nilai.length >= min && nilai.length <= maks;
}

export function validasiKarya(
  tampil: TampilKarya,
  mode: ModeKarya,
  tahunMaks: number,
): { galat: Record<string, string>; nilai: NilaiKarya | null } {
  const galat: Record<string, string> = {};
  const judul = tampil.judul.trim();
  const slug = tampil.slug.trim();
  const ringkasan = opsional(tampil.ringkasan);
  const deskripsiMentah = tampil.deskripsi.replace(/^\s+|\s+$/g, '');
  const deskripsi = deskripsiMentah.length === 0 ? null : deskripsiMentah;
  const kategori = opsional(tampil.kategori);
  const peran = opsional(tampil.peran);
  const tautanDemo = opsional(tampil.tautanDemo);
  const tautanSumber = opsional(tampil.tautanSumber);
  const tahunTeks = tampil.tahun.trim();
  let tahun: number | null = null;

  if (judul.length === 0) galat.judul = NASKAH.judulKosong;
  else if (judul.length < 3 || judul.length > 80) galat.judul = NASKAH.judulPanjang;

  if (slug.length === 0) {
    /* diisi sistem dari judul, bila hasilnya cukup panjang */
  } else if (!slugPola(slug)) galat.slug = NASKAH.slugPola;

  const terbit = mode === 'terbit';
  if (ringkasan && !panjang(ringkasan, 20, 160)) galat.ringkasan = NASKAH.ringkasanPanjang;
  else if (terbit && !ringkasan) galat.ringkasan = NASKAH.ringkasanTerbit;

  if (deskripsi && (deskripsi.length < 50 || deskripsi.length > 5000)) galat.deskripsi = NASKAH.deskripsiPanjang;
  else if (terbit && !deskripsi) galat.deskripsi = NASKAH.deskripsiTerbit;

  if (kategori && !panjang(kategori, 2, 30)) galat.kategori = NASKAH.kategoriPanjang;
  else if (terbit && !kategori) galat.kategori = NASKAH.kategoriTerbit;

  if (tahunTeks.length === 0) {
    if (terbit) galat.tahun = pesanTahun(tahunMaks);
  } else if (!/^\d+$/.test(tahunTeks)) {
    galat.tahun = pesanTahun(tahunMaks);
  } else {
    tahun = Number(tahunTeks);
    if (tahun < 1990 || tahun > tahunMaks) galat.tahun = pesanTahun(tahunMaks);
  }

  if (peran && !panjang(peran, 2, 60)) galat.peran = NASKAH.peranKarya;
  if (tautanDemo && !httpsValid(tautanDemo)) galat.tautanDemo = NASKAH.tautanHttps;
  if (tautanSumber && !httpsValid(tautanSumber)) galat.tautanSumber = NASKAH.tautanHttps;

  const nilai: NilaiKarya = {
    judul,
    slug,
    ringkasan,
    deskripsi,
    kategori,
    tahun,
    peran,
    tautanDemo,
    tautanSumber,
    unggulan: tampil.unggulan,
  };
  return { galat, nilai: Object.keys(galat).length === 0 ? nilai : null };
}

export function validasiProfil(tampil: TampilProfil): { galat: Record<string, string>; nilai: NilaiProfil | null } {
  const galat: Record<string, string> = {};
  const nama = tampil.nama.trim();
  const slug = tampil.slug.trim();
  const peran = opsional(tampil.peran);
  const kalimat = opsional(tampil.kalimat);
  const tentangMentah = tampil.tentang.replace(/^\s+|\s+$/g, '');
  const tentang = tentangMentah.length === 0 ? null : tentangMentah;
  const emailKontak = opsional(tampil.emailKontak);
  const lokasi = opsional(tampil.lokasi);

  if (nama.length < 2 || nama.length > 60) galat.nama = NASKAH.namaPanjang;
  if (slug.length === 0) galat.slug = NASKAH.slugKosong;
  else if (!slugPola(slug)) galat.slug = NASKAH.slugPola;
  if (peran && !panjang(peran, 2, 80)) galat.peran = NASKAH.peranProfil;
  if (kalimat && !panjang(kalimat, 10, 140)) galat.kalimat = NASKAH.kalimat;
  if (tentang && tentang.length > 3000) galat.tentang = NASKAH.tentang;
  if (emailKontak && !emailValid(emailKontak)) galat.emailKontak = NASKAH.emailValid;
  if (lokasi && !panjang(lokasi, 2, 60)) galat.lokasi = NASKAH.lokasi;

  const tautan: Tautan[] = [];
  const baris = tampil.tautan.slice(0, 8);
  for (let i = 0; i < baris.length; i += 1) {
    const item = baris[i];
    if (!item) continue;
    const label = item.label.trim();
    const url = item.url.trim();
    if (!label && !url) continue;
    if (label.length < 2 || label.length > 30) galat[`label${i}`] = NASKAH.labelTautan;
    if (!httpsValid(url)) galat[`url${i}`] = NASKAH.tautanHttps;
    if (!galat[`label${i}`] && !galat[`url${i}`]) tautan.push({ label, url });
  }
  if (tautan.length > 5 || tampil.tautan.filter((item) => item.label.trim() || item.url.trim()).length > 5) {
    galat.tautan = NASKAH.tautanJumlah;
  }

  const nilai: NilaiProfil = {
    namaTampilan: nama,
    slugProfil: slug,
    peran,
    kalimat,
    tentang,
    emailKontak,
    lokasi,
    tautan,
  };
  return { galat, nilai: Object.keys(galat).length === 0 ? nilai : null };
}

export function validasiDaftar(input: {
  nama: string;
  email: string;
  sandi: string;
  ulang: string;
}): Record<string, string> {
  const galat: Record<string, string> = {};
  const nama = input.nama.trim();
  if (nama.length < 2 || nama.length > 60) galat.nama = NASKAH.namaPanjang;
  if (!emailValid(input.email)) galat.email = NASKAH.emailValid;
  if (!sandiLolos(input.sandi)) galat.sandi = NASKAH.sandiAturan;
  if (input.sandi !== input.ulang) galat.ulang = NASKAH.ulangSandi;
  return galat;
}

export function validasiMasuk(input: { email: string; sandi: string }): Record<string, string> {
  const galat: Record<string, string> = {};
  if (!emailValid(input.email)) galat.email = NASKAH.emailValid;
  if (input.sandi.length === 0) galat.sandi = NASKAH.sandiKosong;
  return galat;
}
