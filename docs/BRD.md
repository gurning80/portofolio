# BRD — Portofolio

Dokumen kebutuhan bisnis. Perilaku produk ada di [PRD.md](PRD.md). Perilaku tiap layar ada di [FSD.md](FSD.md).

| Item | Nilai |
| --- | --- |
| Proyek | Portofolio |
| Versi | 0.2 |
| Status | Disetujui untuk desain, 1 Desember 2026 |
| Folder target | `/Users/zimmy.gurning/Downloads/openBot/portofolio` |

Versi 0.1 mengunci satu pemilik. Pada jawaban yang sama, pengguna memilih banyak kreator dan menyetujui spek untuk lanjut desain. Dua hal itu tidak bisa berlaku bersama, jadi 0.2 mengganti model akun sebelum desain. Yang tetap: bahasa Indonesia, profil di CMS, tanpa blog, kotak pesan, atau pembayaran.

## 1. Latar belakang

Pengguna ingin situs web portofolio yang karyanya diunggah lewat CMS, tanpa ubah kode setiap ada karya baru. Banyak kreator, masing-masing punya akun sendiri.

Folder target tidak punya aplikasi. Tidak ada sistem lama.

## 2. Masalah

Tanpa CMS, tiap karya baru menunggu pengembang. Tanpa akun terpisah, satu kreator bisa mengubah karya kreator lain.

## 3. Tujuan bisnis

1. Setiap kreator menerbitkan, menarik, mengubah, dan menghapus karyanya sendiri.
2. Pengunjung hanya melihat karya terbit, dari semua kreator.
3. Profil kreator (nama, tentang, kontak) diubah sendiri lewat CMS.

## 4. Hasil yang diharapkan

- Dua akun kreator bisa masing-masing menerbitkan satu karya, dan keduanya tampil di daftar publik.
- Draf hanya terlihat oleh kreator pemiliknya.
- Kreator tidak bisa mengubah karya atau profil kreator lain.

## 5. Pemangku kepentingan

| Pihak | Peran | Kepentingan |
| --- | --- | --- |
| Pengunjung | Tanpa akun | Melihat karya terbit |
| Kreator | Akun sendiri | Mengurus karya dan profil sendiri |
| Pengguna produk | Penyetuju | Menentukan arah produk |
| Engineering Squad | Pembangun | Mendesain dan, setelah desain disetujui, membangun sesuai dokumen |

Nama, bio, dan karya nyata belum ada. Itu isi yang diisi kreator, bukan fakta dokumen ini.

## 6. Ruang lingkup

### Masuk v1

- Situs publik: beranda katalog, daftar karya, detail karya, halaman profil kreator.
- Pendaftaran terbuka, masuk, keluar, ganti kata sandi.
- CMS per kreator: draf, unggah gambar, terbit, tarik, ubah, hapus, urutan, unggulan di halaman sendiri, sunting profil sendiri.

### Di luar v1

- Satu admin platform yang menghapus atau menyunting karya orang lain.
- Undangan akun, verifikasi surel, lupa sandi lewat surel, masuk sosial, verifikasi dua langkah.
- Blog, komentar, suka, formulir pesan, pembayaran, analitik, cari kata di situs publik, dua bahasa.
- Hapus akun.
- Aplikasi telepon terpisah.

## 7. Aturan bisnis

| ID | Aturan |
| --- | --- |
| BR-01 | Hanya karya berstatus Terbit yang tampil di halaman publik. |
| BR-02 | Draf yang dibuka dari tautan publik menjadi halaman tidak ditemukan, tanpa membedakan "tidak ada" dan "masih draf". |
| BR-03 | Slug karya unik di seluruh situs, termasuk draf kreator lain. |
| BR-04 | Slug profil kreator unik di seluruh situs. |
| BR-05 | Satu kreator paling banyak menandai 3 karyanya sendiri sebagai unggulan. |
| BR-06 | Unggulan hanya tampil di halaman profil kreator itu, dan hanya jika karyanya terbit. |
| BR-07 | Kreator hanya membuat, melihat di CMS, mengubah, dan menghapus karya miliknya. |
| BR-08 | Email akun unik, dibandingkan tanpa membedakan huruf besar. |
| BR-09 | Pendaftaran terbuka. Tidak ada peran admin platform di v1. |
| BR-10 | Menghapus karya menghapus sampul dan galerinya, dan tidak bisa dibatalkan dari situs. |
| BR-11 | Gagal menyimpan tidak mengubah data yang terakhir berhasil disimpan. |
| BR-12 | Tidak ada layanan pihak ketiga berbayar tanpa persetujuan tertulis pengguna. |
| BR-13 | Situs tidak menyimpan akun pengunjung dan tidak memaksa verifikasi surel di v1. |

## 8. Asumsi yang ikut versi ini

| ID | Asumsi |
| --- | --- |
| AS-01 | Banyak kreator. Dipilih pengguna pada 1 Desember 2026. |
| AS-02 | Bahasa antarmuka Indonesia. Dipilih pengguna. |
| AS-03 | Profil tentang dan kontak per kreator, diubah di CMS. |
| AS-04 | Siapa saja boleh mendaftar. Tidak ada admin yang membuatkan akun. |
| AS-05 | Tidak ada moderator. Kreator hanya bisa menghapus karyanya sendiri. |
| AS-06 | Beranda mengurutkan karya terbit yang paling baru diterbitkan, bukan urutan manual lintas kreator. |
| AS-07 | Satu kategori teks per karya. Deskripsi adalah teks biasa, baris baru dipertahankan. |
| AS-08 | Nama situs tetap "Portofolio". Tidak ada layar pengaturan situs. |
| AS-09 | Lupa sandi tidak ada di situs. Tidak ada surel transaksi. |

## 9. Risiko

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Tidak ada moderator | Karya orang lain tidak bisa diturunkan platform | Dicantumkan sebagai batas v1. Penambahan admin butuh revisi spek. |
| Pendaftaran terbuka | Akun isian sembarangan | Batas unggah dan isolasi akun. Bukan verifikasi surel, karena itu butuh layanan surel. |
| Draf 0.1 sempat beredar | Desain mengikuti satu pemilik | Versi 0.2 ini yang dipakai. Desain tidak memakai 0.1. |
| Isi kreator masih kosong | Halaman profil kosong | Naskah keadaan kosong di FSD. |

## 10. Metrik keberhasilan

Diukur saat uji penerimaan, setelah ada aplikasi.

| ID | Lulus |
| --- | --- |
| KPI-01 | Dua kreator masing-masing menerbitkan 1 karya hanya lewat CMS, dan keduanya tampil di daftar publik |
| KPI-02 | Draf tiap kreator tidak terbuka dari URL publik |
| KPI-03 | Kreator A tidak bisa mengubah atau menghapus karya kreator B |
| KPI-04 | Berkas di atas 5 MB dan berkas bukan JPG, PNG, atau WebP ditolak dan tidak tersimpan |

## 11. Kendala

- Tidak ada tenggat atau anggaran yang disebut.
- Tidak ada sistem lama.
- Rahasia tidak boleh masuk repo, berkas contoh, atau obrolan.
- Rilis produksi butuh persetujuan pengguna, lulus keamanan, dan lulus QA. Itu bukan tahap desain.
