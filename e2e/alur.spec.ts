import { expect, test } from '@playwright/test';

const sandi = 'Rahasia1234';
const judul = 'Jembatan Pagi';
const email = 'dina.e2e@contoh.test';
let jalurKarya = '';

test.describe.configure({ mode: 'serial' });

test('beranda kosong dan mockup tidak dilayani', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Karya dari para kreator.' })).toBeVisible();
  await expect(page.getByText('Belum ada karya.')).toBeVisible();
  await expect(page.getByText('Sari Wibowo')).toHaveCount(0);
  await page.goto('/docs/mockup/index.html');
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan.' })).toBeVisible();
});

test('daftar masuk ke dasbor kosong', async ({ page }) => {
  await page.goto('/daftar');
  await page.locator('#nama').fill('Dina Uji');
  await page.locator('#email').fill(email);
  await page.locator('#sandi').fill(sandi);
  await page.locator('#ulang').fill(sandi);
  await page.getByRole('button', { name: 'Daftar' }).click();
  await page.waitForURL('**/dasbor');
  await expect(page.getByText('Belum ada karya.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Buat karya pertama.' })).toBeVisible();
  const sesi = (await page.context().cookies()).find((kuki) => kuki.name === 'sesi');
  expect(sesi?.httpOnly).toBe(true);
  expect(sesi?.secure).toBe(false);
});

test('email yang sama ditolak', async ({ page }) => {
  await page.goto('/daftar');
  await page.locator('#nama').fill('Dina Lain');
  await page.locator('#email').fill(email);
  await page.locator('#sandi').fill(sandi);
  await page.locator('#ulang').fill(sandi);
  await page.getByRole('button', { name: 'Daftar' }).click();
  await expect(page.getByText('Email ini sudah dipakai.')).toBeVisible();
});

test('draf tidak tampil di beranda', async ({ page }) => {
  await page.goto('/masuk');
  await page.locator('#email').fill(email);
  await page.locator('#kata_sandi').fill(sandi);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await page.waitForURL('**/dasbor');
  await page.goto('/dasbor/karya/baru');
  await page.locator('#judul').fill(judul);
  await page.locator('#slug').fill('jembatan-pagi');
  await page.getByRole('button', { name: 'Simpan draf' }).click();
  await page.waitForURL('**/dasbor/karya');
  await expect(page.getByText('Karya disimpan.')).toBeVisible();
  jalurKarya = new URL(page.url()).pathname;
  const href = await page.getByRole('link', { name: judul }).getAttribute('href');
  expect(href).toBeTruthy();
  jalurKarya = href!;
  await page.goto('/');
  await expect(page.getByText(judul)).toHaveCount(0);
});

test('terbit tampil, email akun tidak tampil', async ({ page }) => {
  await page.goto('/masuk');
  await page.locator('#email').fill(email);
  await page.locator('#kata_sandi').fill(sandi);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await page.waitForURL('**/dasbor');
  await page.goto(jalurKarya);
  await page.locator('#ringkasan').fill('Ringkasan untuk uji browser.');
  await page.locator('#deskripsi').fill('Deskripsi karya uji browser. Jalur digambar dengan warna yang sama di setiap kota.');
  await page.locator('#kategori').fill('Web');
  await page.locator('#tahun').fill('2026');
  await page.locator('#peran').fill('Desainer');
  await page.locator('#tautan_demo').fill('https://contoh.test/demo');
  await page.locator('#sampul').setInputFiles({
    name: 'sampul.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64',
    ),
  });
  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByText('Perubahan disimpan.')).toBeVisible();
  await expect(page.getByText('Status: Terbit')).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('link', { name: judul }).first()).toBeVisible();
  await page.getByRole('link', { name: 'Dina Uji' }).first().click();
  await expect(page.getByRole('heading', { name: 'Dina Uji' })).toBeVisible();
  await expect(page.getByText(email)).toHaveCount(0);
});

test('kreator lain tidak membuka karya itu', async ({ browser }) => {
  const konteks = await browser.newContext();
  const page = await konteks.newPage();
  await page.goto('/daftar');
  await page.locator('#nama').fill('Bima Uji');
  await page.locator('#email').fill('bima.e2e@contoh.test');
  await page.locator('#sandi').fill(sandi);
  await page.locator('#ulang').fill(sandi);
  await page.getByRole('button', { name: 'Daftar' }).click();
  await page.waitForURL('**/dasbor');
  await page.goto(jalurKarya);
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan.' })).toBeVisible();
  await konteks.close();
});

test('batal tidak menghapus, konfirmasi menghapus', async ({ page }) => {
  await page.goto('/masuk');
  await page.locator('#email').fill(email);
  await page.locator('#kata_sandi').fill(sandi);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await page.waitForURL('**/dasbor');
  await page.goto('/dasbor/karya');
  await page.getByRole('link', { name: 'Hapus' }).click();
  await expect(page.getByRole('dialog')).toContainText(`Hapus karya «${judul}»?`);
  await page.getByRole('link', { name: 'Batal' }).click();
  await expect(page.getByRole('link', { name: judul })).toBeVisible();
  await page.getByRole('link', { name: 'Hapus' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus' }).click();
  await expect(page.getByRole('link', { name: judul })).toHaveCount(0);
  await page.goto('/');
  await expect(page.getByText(judul)).toHaveCount(0);
});

test('keluar dan sandi salah', async ({ page }) => {
  await page.goto('/masuk');
  await page.locator('#email').fill(email);
  await page.locator('#kata_sandi').fill(sandi);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await page.waitForURL('**/dasbor');
  await page.getByRole('button', { name: 'Keluar' }).click();
  await page.waitForURL('**/');
  await page.goto('/dasbor');
  await expect(page).toHaveURL(/\/masuk/);
  await page.locator('#email').fill(email);
  await page.locator('#kata_sandi').fill('bukan-sandi-1');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByText('Email atau kata sandi salah.')).toBeVisible();
});

test('gagal simpan saat permintaan putus', async ({ page }) => {
  await page.goto('/masuk');
  await page.route('**/masuk', (rute) => rute.abort());
  await page.locator('#email').fill(email);
  await page.locator('#kata_sandi').fill(sandi);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByRole('alert')).toContainText('Tidak tersimpan. Periksa koneksi lalu coba lagi.');
  await expect(page.locator('#email')).toHaveValue(email);
});
