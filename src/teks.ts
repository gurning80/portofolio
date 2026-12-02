const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function e(nilai: string): string {
  return nilai
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function keSlug(teks: string): string {
  const dasar = teks
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return dasar.slice(0, 80).replace(/-+$/g, '');
}

export function slugPola(nilai: string): boolean {
  return nilai.length >= 3 && nilai.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(nilai);
}

export function kandidatSlug(dasar: string, nomer: number | null): string {
  if (nomer === null) return dasar.slice(0, 80).replace(/-+$/g, '');
  const akhir = `-${nomer}`;
  const inti = dasar.slice(0, 80 - akhir.length).replace(/-+$/g, '');
  return `${inti}${akhir}`;
}

export function emailValid(nilai: string): boolean {
  const t = nilai.trim();
  if (t.length === 0 || t.length > 254) return false;
  if (/[\u0000-\u001f\s]/.test(t)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
}

export function emailKunci(nilai: string): string {
  return nilai.trim().toLowerCase();
}

export function sandiLolos(sandi: string): boolean {
  if (sandi.length < 10 || sandi.length > 72) return false;
  if (!/\p{L}/u.test(sandi)) return false;
  return /[0-9]/.test(sandi);
}

export function httpsValid(nilai: string): boolean {
  if (nilai.length === 0 || nilai.length > 300) return false;
  if (!nilai.startsWith('https://')) return false;
  if (/\s/.test(nilai)) return false;
  try {
    const url = new URL(nilai);
    return url.protocol === 'https:' && url.hostname.length > 0 && url.username === '' && url.password === '';
  } catch {
    return false;
  }
}

export function tahunJakarta(sekarang = new Date()): number {
  return Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', year: 'numeric' }).format(sekarang),
  );
}

export function formatWaktu(iso: string): string {
  const bagian = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const peta = Object.fromEntries(bagian.map((p) => [p.type, p.value]));
  const bulan = BULAN[Number(peta.month) - 1] ?? '';
  return `${Number(peta.day)} ${bulan} ${peta.year}, ${peta.hour}.${peta.minute}`;
}

export function lanjutAman(nilai: string | null | undefined): string | null {
  if (!nilai || nilai.length > 200) return null;
  if (!(nilai === '/dasbor' || nilai.startsWith('/dasbor/') || nilai.startsWith('/dasbor?'))) return null;
  if (/[\u0000-\u001f\\]/.test(nilai) || nilai.includes('//')) return null;
  try {
    const url = new URL(nilai, 'http://127.0.0.1');
    if (url.origin !== 'http://127.0.0.1' || url.username || url.password) return null;
    if (!(url.pathname === '/dasbor' || url.pathname.startsWith('/dasbor/'))) return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}

export function seperti(q: string): string {
  return `%${q.toLowerCase().replace(/[\\%_]/g, (h) => `\\${h}`)}%`;
}
