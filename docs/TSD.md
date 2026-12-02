# TSD — Portofolio

Catatan teknis implementasi lokal. Perilaku tetap di [FSD.md](FSD.md). Dokumen ini bukan izin rilis.

## Tumpukan

Satu proses Node.js. Halaman dirender di server. Data di SQLite (`node:sqlite`). Gambar disimpan sebagai berkas di disk, dilayani lewat jalur aplikasi, bukan sebagai halaman.

Tidak ada layanan berbayar, surel, atau admin platform.

## Menjalankan

`npm start` di folder proyek. Bawaan mendengarkan `127.0.0.1` port `4173`. `PORT` mengganti port. `HOST` hanya `127.0.0.1` atau `0.0.0.0` (dipakai container). Data di `data/`, atau `DATA_DIR`.

## Akses

Sesi memakai cookie `HttpOnly` dan `SameSite=Lax`, berakhir 12 jam setelah masuk, atau saat keluar. Sandi disimpan sebagai hash scrypt, bukan teks polos.

Setiap perubahan karya dan profil memeriksa pemilik sesi di server. Draf dan berkas draf tidak dilayani ke pengunjung. Karya orang lain di dasbor membalas halaman tidak ditemukan.

## Berkas

Hanya JPEG, PNG, dan WebP, paling besar 5 MB, dikenali dari isi berkas. SVG dan tipe lain ditolak. Nama asli tidak ditampilkan. Berkas dilayani dengan tipe gambar dan `nosniff`.

## Di luar tugas ini

Berkas Docker menyiapkan satu proses untuk Traefik, tanpa mengikat port host. Itu bukan izin rilis. Cookie tidak memakai domain `.kece.in`. Bendera `Secure` baru aktif bila permintaan datang lewat HTTPS.
