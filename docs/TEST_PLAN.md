# Rencana uji — Portofolio

Keputusan 2 Desember 2026, uji browser Playwright: **Lulus**. 9 lulus, 0 gagal, 0 terlewat. Bukan situs tayang.

Perintah `npm run test:e2e` memakai Chrome yang sudah terpasang di komputer ini. Server uji di `http://127.0.0.1:4183`, basis data sementara di luar folder proyek, lalu dihapus. Akun dan karya fiktif.

Yang dilalui peramban: beranda kosong, mockup tidak dilayani, daftar, email bentrok, draf tidak tampil, terbit dengan sampul tampil, email akun tidak tampil di profil, kreator lain mendapat halaman tidak ditemukan, batal hapus, hapus terkonfirmasi, keluar, sandi salah, dan gagal simpan saat permintaan diputus. Cookie sesi HttpOnly. Bendera Secure mati karena alamat uji memakai HTTP.

`npm test` diulang: 9 lulus, 0 gagal, 0 terlewat. CI belum menjalankan uji browser ini. Tidak ada skrip lint.

## Siap produksi tanpa data contoh

Keputusan 2 Desember 2026, siap produksi tanpa data contoh: **Lulus** untuk aplikasi yang jalan. Bukan situs tayang.

`npm run typecheck` lulus. `npm test` 9 lulus, 0 gagal, 0 terlewat. `npm run build` lulus. Tidak ada skrip lint.

Beranda pada basis data kosong menampilkan “Belum ada karya.” Tidak ada nama Sari, mockup, atau karya contoh. Permintaan `/docs/mockup/index.html` menjawab halaman tidak ditemukan milik aplikasi. Image hanya menyalin `src` hasil bangun, `public`, dan paket. Berkas `docs` tidak ikut. Basis data lokal: 0 kreator, 0 karya, 0 berkas, 0 sesi.

Arsip desain `docs/mockup` tetap ada di repo, 15 berkas, dan tidak dilayani. Nama contoh hanya ada di uji dan dokumen desain. Hostname di compose adalah slug zimmy-gurning yang sudah dikonfirmasi, bukan isi katalog.

`src/tampil.ts` dan `public/aplikasi.js` berubah di pohon kerja dan belum di-commit: kalimat gagal simpan dibaca dari halaman, bukan ditanam kedua kali di skrip. Saya tidak mengubah kode fitur itu.

## Cek build sebelumnya

Keputusan 2 Desember 2026, cek build untuk deploy: **Lulus** untuk kode di cabang main. Situs belum tayang.

`npm test` diulang: 9 lulus, 0 gagal, 0 terlewat, termasuk `spek terkunci tidak berubah`. `npm run typecheck` lulus. `npm run build` lulus. Tidak ada skrip lint di package.json, jadi lint tidak dijalankan.

CI GitHub pada push ke main sukses. Workflow Deploy pada push yang sama berstatus dilewati, karena deploy otomatis tidak dinyalakan. Tiga alamat `web-zimmy-gurning.kece.in`, `cms-zimmy-gurning.kece.in`, dan `api-zimmy-gurning.kece.in` membalas 404 teks polos, bukan halaman aplikasi. Saya tidak menekan Run workflow.

Daftar secret di GitHub tidak bisa dibaca dari sini. Perilaku penerimaan putaran sebelumnya tidak diulang. Bagian terbuka di bawah tetap terbuka, termasuk bendera Secure pada HTTPS karena situs belum terpasang.

## Putaran sebelumnya

Keputusan 2 Desember 2026, putaran 1: **Lulus**. Bukan rilis.

`npm test` diulang: 9 lulus, 0 gagal, termasuk `spek terkunci tidak berubah`. Putaran sebelumnya gagal hanya karena sidik `docs/TASKS.md`. Naskah itu sudah dikembalikan. Perilaku aplikasi tidak diubah pada putaran ini.

Perilaku penerimaan di FSD bagian 11 dari pemeriksaan sebelumnya tetap berlaku. Bagian terbuka di bawah belum diulang.

## Perintah

- `npm test` putaran 1: 9 lulus, 0 gagal
- Pemeriksaan sebelumnya: `npx tsc --noEmit` lulus, `npx tsc` lulus, `npm test` saat itu 8 lulus 1 gagal
- `npx tsc --noEmit`: lulus
- `npx tsc`: lulus
- `npm start`, lalu http://127.0.0.1:4173

Tidak ada perintah lint. Tidak ada deploy.

## Skenario yang dijalankan

Data uji fiktif, dibuat lewat aplikasi, lalu dihapus.

Di server lokal: daftar kosong, kartu dua kreator, detail dengan baris baru, saringan kategori, profil, akun, draf, batas berkas, galeri ke-9, terbit, sunting, tarik, batal hapus, hapus gambar, unggulan, isolasi, angka dasbor, ganti sandi, kunci setelah 5 gagal, halaman 12 kartu, dan cap waktu Jakarta (`2 Des 2026`).

Di peramban: saringan Web, simpan draf lewat Tab lalu Enter, dan gagal simpan saat permintaan putus. Isian tetap. Setelah dimuat ulang, data server tidak berubah.

Di uji otomatis, dengan jam aplikasi dimajukan, bukan ditunggu: sesi 12 jam dan kunci yang terbuka lagi setelah 15 menit. Cookie server hidup 12 jam.

## Terbuka

- Kecepatan 12 kartu pada koneksi yang diperlambat. Localhost menjawab seketika.
- Kalimat gagal memuat saat koneksi putus sebelum server menjawab.
- Klik ganda daftar atau terbit.
- Bendera Secure cookie. Lokal memakai HTTP. Cookie yang terlihat HttpOnly.
