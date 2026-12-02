# Rencana uji — Portofolio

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
