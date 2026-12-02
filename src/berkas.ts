export const BATAS_BYTE = 5 * 1024 * 1024;

export type TipeGambar = 'image/jpeg' | 'image/png' | 'image/webp';

export function sniff(buf: Buffer): TipeGambar | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

export function ekstensi(tipe: TipeGambar): string {
  if (tipe === 'image/png') return 'png';
  if (tipe === 'image/webp') return 'webp';
  return 'jpg';
}
