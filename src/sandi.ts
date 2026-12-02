import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
let boneka: string | null = null;

export async function hashSandi(sandi: string): Promise<string> {
  const garam = randomBytes(16);
  const hash = (await scrypt(sandi, garam, 32)) as Buffer;
  return `scrypt$${garam.toString('base64url')}$${hash.toString('base64url')}`;
}

export async function cocokSandi(sandi: string, tersimpan: string): Promise<boolean> {
  const [jenis, garamTeks, hashTeks] = tersimpan.split('$');
  if (jenis !== 'scrypt' || !garamTeks || !hashTeks) return false;
  const garam = Buffer.from(garamTeks, 'base64url');
  const harapan = Buffer.from(hashTeks, 'base64url');
  const hash = (await scrypt(sandi, garam, harapan.length)) as Buffer;
  if (hash.length !== harapan.length) return false;
  return timingSafeEqual(hash, harapan);
}

export async function hashBoneka(): Promise<string> {
  if (!boneka) boneka = await hashSandi('bukan-sandi-pengguna');
  return boneka;
}
