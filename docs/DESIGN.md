# DESIGN — Portofolio

Rancangan tampilan versi 0.2. Perilaku, isian, dan naskah kesalahan mengikuti [FSD.md](FSD.md). Dokumen ini tidak mengubah BRD, PRD, FSD, atau TASKS.

| Item | Nilai |
| --- | --- |
| Proyek | Portofolio |
| Versi | 0.2 |
| Status | Usulan desain, 1 Desember 2026. Menunggu tinjauan pengguna |
| Folder target | `/Users/zimmy.gurning/Downloads/openBot/portofolio` |
| Mockup | [docs/mockup/index.html](mockup/index.html) |

Ini bukan izin implementasi aplikasi penuh dan bukan izin rilis. Palet di bawah adalah usulan yang bisa ditolak saat tinjauan.

## 1. Yang dirancang

Dua belas layar peta FSD:

| ID | Layar | Path |
| --- | --- | --- |
| PUB-01 | Beranda | `/` |
| PUB-02 | Daftar karya | `/karya` |
| PUB-03 | Detail karya | `/karya/{slug}` |
| PUB-04 | Profil kreator | `/kreator/{slug}` |
| PUB-06 | Tidak ditemukan | path lain, atau karya tidak terbit |
| AUTH-01 | Masuk | `/masuk` |
| AUTH-02 | Daftar | `/daftar` |
| DAS-02 | Dasbor | `/dasbor` |
| DAS-03 | Karyaku | `/dasbor/karya` |
| DAS-04 | Form karya | `/dasbor/karya/baru` dan `/dasbor/karya/{id}` |
| DAS-05 | Profil saya | `/dasbor/profil` |
| DAS-06 | Kata sandi | `/dasbor/sandi` |

Tidak ada layar tentang global, kontak global, lupa sandi, atau admin platform. Tidak ada path `/admin`.

Beranda dan daftar publik adalah katalog karya terbit dari semua kreator. Tidak ada baris unggulan global. Dasbor hanya menampilkan karya kreator yang masuk.

## 2. Peta keadaan

Setiap layar punya kerangka keadaan di mockup. "Tidak berlaku" berarti FSD tidak punya isian atau keadaan itu, dan mockup menuliskannya, bukan mengosongkannya diam-diam.

| ID | Isi | Kosong | Gagal validasi | Gagal jaringan |
| --- | --- | --- | --- | --- |
| PUB-01 | Katalog terbit, kartu setara, menu tamu dan menu sudah masuk | "Belum ada karya." Tanpa tautan daftar | Tidak berlaku | Gagal memuat. Naskah UI-01, terbuka |
| PUB-02 | Saringan, 12 per halaman, kendali halaman | Tanpa saringan: "Belum ada karya." Karena saringan: "Tidak ada karya di kategori ini." | Tidak berlaku | Gagal memuat. UI-01 |
| PUB-03 | Sampul, judul, kreator, kategori, tahun, ringkasan, deskripsi, galeri, peran, tautan | Karya terbit tanpa peran, tautan, dan galeri. Slug hilang bukan kosong: itu PUB-06 | Tidak berlaku | Gagal memuat. UI-01 |
| PUB-04 | Profil, kontak terisi, unggulan lalu sisa karya. Varian tanpa unggulan | Tentang, kontak, dan karya kosong dengan naskah FSD. Profil tetap | Tidak berlaku | Gagal memuat. UI-01 |
| PUB-06 | Publik: "Kembali ke beranda". Dasbor: "Kembali ke karyaku" | Tidak berlaku. Layar ini sudah keadaan tidak ada | Tidak berlaku | Gagal memuat. UI-01 |
| AUTH-01 | Formulir siap, contoh terisi | Field kosong, belum dikirim | Format, sandi salah, akun terkunci | Kirim gagal: naskah simpan FSD, isian tetap. Muat gagal: UI-01 |
| AUTH-02 | Formulir siap | Field kosong | Field, email terpakai, dua pesan slug | Sama seperti AUTH-01 |
| DAS-02 | Empat angka dan daftar ubahan milik sesi | Angka nol dan "Belum ada karya. Buat karya pertama." | Tidak berlaku | Gagal memuat. UI-01 |
| DAS-03 | Daftar milik sesi, aksi, dialog hapus | "Belum ada karya." Saringan tanpa hasil: UI-16, terbuka | Kuota unggulan, syarat terbit | Aksi gagal: naskah simpan FSD, daftar tetap. Muat gagal: UI-01 |
| DAS-04 | Draf dan terbit, tombol berbeda | Form baru | Simpan draf dan terbitkan | Simpan gagal, isian tetap. Muat gagal: UI-01 |
| DAS-05 | Profil terisi, email akun hanya-baca | Field pilihan kosong, tetap valid | Pesan field FSD | Simpan gagal, isian tetap. Muat gagal: UI-01 |
| DAS-06 | Form ganti sandi | Field kosong | Empat pesan FSD | Simpan gagal, isian tetap. Muat gagal: UI-01 |

Dialog hapus ada di DAS-03, di atas daftar. Batal menutup dialog dan tidak menghapus. Naskahnya satu kalimat FSD.

Sukses yang disebut FSD ikut digambar, meski bukan salah satu dari empat keadaan di atas:

| Kejadian | Naskah | Tempat |
| --- | --- | --- |
| Karya baru tersimpan | Karya disimpan. | DAS-03 |
| Karya yang ada tersimpan | Perubahan disimpan. | DAS-04 |
| Profil tersimpan | Profil disimpan. | DAS-05 |
| Sandi terganti | Kata sandi diganti. | DAS-06, field tidak diisi kembali |

## 3. Keputusan tampilan

FSD menyerahkan tata letak ke peran ini. Pilihan di bawah bisa ditolak saat tinjauan.

1. Katalog, bukan halaman pemasaran. Tidak ada hero, tidak ada kartu pertama yang dibesarkan, tidak ada unggulan di beranda.
2. Nama situs "Portofolio" di kiri header. Judul halaman beranda adalah kalimat tetap "Karya dari para kreator."
3. Menu belum masuk: Beranda, Karya, Masuk, Daftar. Menu sudah masuk: Beranda, Karya, Dasbor, Keluar. Nama kreator tidak di header.
4. Keluar adalah tombol di header, tanpa dialog. Tidak ada layar keluar.
5. Dasbor memakai header situs yang sama, lalu subnav: Dasbor, Karyaku, Profil, Kata sandi. Tidak ada menu kiri.
6. Kartu publik memuat sampul, judul, nama kreator, kategori, tahun, ringkasan. Nama kreator menuju profil. Tidak ada lencana unggulan di kartu publik.
7. Di profil, bagian "Unggulan" hanya ada jika ada unggulan terbit. Sisanya di "Karya lain". Jika tidak ada unggulan, satu daftar menurut urutan kreator, tanpa judul bagian unggulan.
8. Lebar isi 1120px. Kartu 3 kolom mulai 1024px, 2 kolom dari 720px, 1 kolom di bawahnya. Form selebar 640px.
9. Di bawah 720px menu membungkus. Tidak ada tombol hamburger. Semua tujuan tetap terlihat.
10. Daftar karyaku adalah daftar berlabel, bukan tabel padat, supaya aksi muat di layar sempit.
11. Waktu yang dilihat kreator: `20 Nov 2026, 09.15`, zona Asia/Jakarta. Nama bulan disingkat tiga huruf Indonesia.
12. Tahun pada pesan validasi contoh memakai 2027, yaitu tahun berjalan 2026 ditambah 1. Angka ini dihitung saat runtime, bukan dikunci.
13. Fokus awal dialog hapus ada di Batal. Escape sama dengan Batal.
14. Saat banyak field gagal, fokus pindah ke kalimat "Periksa isian yang ditandai." Satu field gagal: fokus ke field itu.
15. Sandi salah tidak menandai email atau sandi sebagai field rusak. Hanya satu kalimat umum.
16. Tombol aksi nonaktif selama permintaan, dengan warna pekat, bukan pudar. Tidak ada kalimat baru. `aria-busy` pada form.
17. Mode gelap, lightbox galeri, dan animasi tidak dibuat.
18. Huruf sistem. Tidak ada font berbayar dan tidak ada muatan dari jaringan.
19. Bahasa halaman `id`. Isi karya tidak diterjemahkan.

## 4. Naskah di luar kalimat FSD

Kalimat kesalahan FSD tidak diubah. Tambahan di bawah adalah label, penjelas, atau lubang yang FSD belum isi. Dua baris pertama terbuka.

| ID | Naskah | Status |
| --- | --- | --- |
| UI-01 | Tidak dapat dimuat. Periksa koneksi lalu coba lagi. | Terbuka. FSD hanya menulis gagal simpan |
| UI-16 | Tidak ada karya dengan saringan ini. | Terbuka. FSD hanya menulis kosong tanpa karya |
| UI-02 | Lihat semua karya | Dipakai. FSD mewajibkan tautan tanpa naskah |
| UI-03 | Sebelumnya, Berikutnya, Halaman {n} | Dipakai. FSD hanya menyebut 12 per halaman |
| UI-04 | Unggulan, Karya lain | Dipakai sebagai judul bagian |
| UI-05 | Cari judul | Dipakai sebagai label |
| UI-07 | Loncat ke isi | Tautan lewati, terlihat saat fokus |
| UI-08 | Tambah tautan, Hapus tautan | Kontrol profil, paling banyak 5 |
| UI-09 | Email akun tidak dapat diubah. | Penjelas field hanya-baca |
| UI-10 | Mengubah alamat membuat tautan lama tidak ditemukan. | Penjelas slug karya dan slug profil |
| UI-11 | Untuk menerbitkan, lengkapi ringkasan, deskripsi, kategori, tahun, dan sampul. | Penjelas, bukan pesan gagal |
| UI-12 | JPG, PNG, atau WebP. Maksimal 5 MB. | Penjelas berkas |
| UI-13 | Ya, Tidak | Nilai kolom unggulan di dasbor |
| UI-14 | Demo, Sumber | Label dua tautan karya |
| UI-15 | Karya baru, Ubah karya | Judul form. Nama layar FSD tetap "Form karya" |
| UI-17 | Keramik sebagai contoh saringan kosong | Hanya di mockup, lihat bagian terbuka |
| UI-18 | Keluarkan | Tombol melepas berkas yang sudah terpasang. FSD menyebut keluarkan, tanpa naskah tombol |
| UI-19 | Tentang, Kontak, Karya, Terakhir diubah | Judul bagian. FSD menyebut isinya, tanpa judul |

Gagal kirim, di form maupun aksi dasbor, memakai kalimat FSD persis: "Tidak tersimpan. Periksa koneksi lalu coba lagi." Isian tetap. Gagal memuat halaman memakai UI-01.

## 5. Dasar visual

Latar kertas hangat, kartu terang, aksen hijau tua. Bukan ungu, bukan gradien pemasaran.

| Token | Hex | Pemakaian |
| --- | --- | --- |
| Kertas | `#f4f0e8` | Latar halaman |
| Kartu | `#fffcf7` | Header, kartu, dialog |
| Tinta | `#1c1917` | Teks |
| Redup | `#44403c` | Teks sekunder |
| Garis | `#d6d0c6` | Batas |
| Aksen | `#0b5f4a` | Tombol utama, tautan, fokus |
| Aksen lembut | `#e5f2ed` | Halaman aktif |
| Bahaya | `#9f1239` | Kesalahan, hapus |
| Bahaya lembut | `#fde8ee` | Latar kesalahan |
| Berhasil | `#14532d` pada `#e9f6ee` | Sukses |
| Jaringan | `#78350f` pada `#fef3c7` | Gagal koneksi |
| Tombol nonaktif | `#44403c` pada `#e7e5e4` | Permintaan berjalan |

Kontras dihitung dari pasangan di atas, bukan ditaksir:

| Pasangan | Rasio |
| --- | --- |
| Tinta pada kertas | 15,39 : 1 |
| Redup pada kertas | 9,04 : 1 |
| Putih pada aksen | 7,64 : 1 |
| Aksen pada kartu | 7,46 : 1 |
| Bahaya pada kartu | 7,83 : 1 |
| Putih pada bahaya | 8,02 : 1 |
| Berhasil pada latarnya | 8,19 : 1 |
| Jaringan pada latarnya | 8,15 : 1 |
| Tombol nonaktif | 8,18 : 1 |

Semua pasangan teks di atas melewati 4,5 : 1. Status tidak hanya dibedakan warna: tulis "Terbit" atau "Draf", dan "Ya" atau "Tidak".

Huruf judul: Georgia, Iowan Old Style, Palatino, lalu serif. Huruf antar muka: system-ui. Ukuran dasar 16px, tinggi baris 1,5. Judul halaman 36px. Tombol minimal 40px. Aksi baris minimal 36px. Radius kartu 12px, kontrol 8px.

Fokus keyboard: garis 3px `#0b5f4a`, jarak 2px, lewat `:focus-visible`.

## 6. Akses

Target WCAG 2.1 AA untuk tampilan ini.

- `lang="id"` pada halaman.
- Tiap input punya label terlihat. Placeholder tidak menggantikan label.
- Urutan judul tidak meloncat.
- Tautan "Loncat ke isi" di setiap layar.
- Teks alternatif sampul sama dengan judul karya. Foto profil memakai nama tampilan. Jika tidak ada foto, tidak ada gambar rusak.
- Deskripsi `pre-wrap`, dirender sebagai teks, bukan HTML.
- Tautan https dibuka di tab baru dengan `rel="noopener noreferrer"`, dan labelnya menyebut tujuan.
- Kesalahan disebut dalam teks, diikat ke field lewat `aria-describedby` bila itu kesalahan field.
- Dialog `role="dialog"` dan `aria-modal="true"`.
- Tombol saringan `aria-pressed`.
- Halaman dasbor `noindex`. Mockup juga `noindex`.
- Alur simpan draf bisa dijalankan keyboard: tab antar field, lalu tombol Simpan draf.
- Warna bukan satu-satunya pembeda status, kesalahan, atau saringan aktif.

## 7. Komponen

Kontrak ini untuk tampilan. Bukan skema data dan bukan kontrak API. Daftar yang sampai ke komponen publik sudah hanya karya terbit. Menyembunyikan tombol bukan pengganti isolasi di server.

### Header situs

| Prop | Tipe | Arti |
| --- | --- | --- |
| masuk | boolean | Memilih set menu |
| halaman | beranda, karya, dasbor, lain | `aria-current` |

Aksi kanan saat belum masuk: Masuk dan Daftar. Saat sudah masuk, hanya Keluar. Dasbor ada di menu, tidak digandakan.

### Subnav dasbor

Tautan ke `/dasbor`, `/dasbor/karya`, `/dasbor/profil`, `/dasbor/sandi`. Satu yang `aria-current`.

### Kartu karya

| Prop | Tipe |
| --- | --- |
| judul | string |
| ringkasan | string |
| kategori | string |
| tahun | string |
| namaKreator | string |
| hrefKarya | string |
| hrefKreator | string |
| sampul | sumber dan alt, alt = judul |

Kartu tidak menerima bendera unggulan. Urutan kartu datang dari luar: beranda dan daftar menurut waktu terbit terbaru, lalu judul menaik; profil menurut urutan kreator.

### Keadaan kosong

`pesan` wajib. `tautan` opsional, hanya jika FSD memang menautkan.

### Pemberitahuan

`ragam`: gagal, berhasil, jaringan. `pesan` satu kalimat. Gagal kirim dan gagal memuat tidak memakai ragam yang sama: kirim memakai latar bahaya? Tidak. Gagal simpan memakai ragam jaringan (latar kuning), karena FSD menempatkannya sebagai gagal koneksi, bukan gagal isian. Gagal isian memakai ragam gagal.

### Field

`id`, `label`, `wajib`, `jenis`, `nilai`, `bantuan`, `pesan`, `nonaktif`. `wajib` hanya untuk yang wajib saat aksi yang sedang ditawarkan. Field terbit yang boleh kosong pada draf tidak ditandai wajib; penjelas UI-11 yang menyampaikan syarat terbit.

### Dialog hapus

`judulKarya`. Kalimat utuh: `Hapus karya «{judul}»? Gambar ikut terhapus dan tidak bisa dikembalikan.` Tombol Hapus dan Batal. Fokus awal Batal.

### Angka dasbor

Empat nilai milik sesi: semua karya, terbit, draf, unggulan. Bukan jumlah situs.

## 8. Layar

### PUB-01 Beranda

Header, lalu judul "Karya dari para kreator.", lalu paling banyak 12 kartu setara. Jika ada sedikitnya satu karya terbit, tautan "Lihat semua karya" ke `/karya`. Kosong: kalimat "Belum ada karya." tanpa tautan itu dan tanpa kartu.

Urutan contoh, waktu terbit terbaru dulu:

| Karya | Kreator | Kategori | Tahun | Terbit |
| --- | --- | --- | --- | --- |
| Senja di Pelabuhan | Bima Santoso | Foto | 2026 | 1 Des 2026, 08.00 |
| Peta Pasar Pagi | Sari Wibowo | Web | 2025 | 20 Nov 2026, 09.15 |
| Huruf untuk Kota | Laras Putri | Ilustrasi | 2025 | 2 Agu 2026, 11.00 |
| Jendela Pagi | Sari Wibowo | Web | 2024 | 10 Jun 2026, 10.00 |
| Wajah Pasar | Bima Santoso | Foto | 2023 | 3 Mei 2026, 16.40 |
| Sampul Cerita Pendek | Laras Putri | Ilustrasi | 2022 | 1 Feb 2026, 13.05 |

Contoh menampilkan 6, di bawah batas 12. Tidak ada lencana unggulan.

Judul tab: `Portofolio`.

### PUB-02 Daftar karya

Judul "Karya". Saringan: Semua, lalu satu tombol tiap kategori yang punya karya terbit. Contoh urutan kemunculan: Foto, Web, Ilustrasi. Ejaan "Web" dan "web" satu tombol.

Dua belas kartu per halaman. Kendali: Sebelumnya, "Halaman {n}", Berikutnya. Sebelumnya nonaktif di halaman pertama.

Kosong tanpa karya sama sekali: saringan hanya "Semua", tanpa kartu, "Belum ada karya."

Kosong karena saringan: "Tidak ada karya di kategori ini." Lihat bagian terbuka soal tombol yang hasilnya nol.

Tidak ada kotak cari.

Judul tab: `Karya — Portofolio`.

### PUB-03 Detail karya

Hanya slug yang ada dan status terbit. Selain itu PUB-06, tanpa membedakan tidak ada dan masih draf.

Urutan baca: sampul, judul, nama kreator, baris "kategori · tahun", ringkasan, deskripsi dengan baris baru, peran bila ada, tautan Demo dan Sumber bila ada, galeri bila ada.

Galeri paling banyak 8, terlihat di halaman, tanpa jendela tambahan. Teks alternatif sampul sama dengan judul. Galeri memakai judul lalu nomor, misalnya "Peta Pasar Pagi, galeri 1".

Kosong pada layar ini berarti bagian opsional tidak ada. Halaman tetap menampilkan field wajib terbit.

Judul tab, karena C-01 diterima sebagai usulan: `{judul} — {nama_tampilan}`.

### PUB-04 Profil kreator

Jika slug tidak ada: PUB-06.

Urutan: nama, foto bila ada, peran dan kalimat bila ada, tentang atau "Belum ada informasi.", kontak atau "Kontak belum diisi.", lalu karya.

Kontak hanya baris yang terisi. Email kontak adalah tautan `mailto`. Email akun tidak tampil, kecuali kreator memang mengisinya sebagai email kontak.

Unggulan terbit paling banyak 3, menurut urutan, di atas. Lalu sisa karya terbit menurut urutan. Karya kreator lain tidak ada. Draf tidak ada.

Varian yang digambar:

- Sari Wibowo: unggulan "Peta Pasar Pagi", lalu "Jendela Pagi". Draf "Catatan Studio" tidak tampil.
- Bima Santoso: tidak ada unggulan, dua karya menurut urutan.
- Dian Kusuma: tanpa foto, tanpa peran, tanpa kalimat, tentang kosong, kontak kosong, belum ada karya.

Judul tab: `{nama_tampilan} — Portofolio`.

### PUB-06 Tidak ditemukan

Judul "Halaman tidak ditemukan." Satu tautan.

| Tempat | Tautan | Tujuan |
| --- | --- | --- |
| Situs publik | Kembali ke beranda | `/` |
| Path dasbor, termasuk id karya orang lain | Kembali ke karyaku | `/dasbor/karya` |

Tidak ada petunjuk apakah slug tidak ada atau karyanya draf. Tidak ada cuplikan data orang lain.

Judul tab: `Halaman tidak ditemukan — Portofolio`.

### AUTH-01 Masuk

Field email dan kata sandi. Tombol "Masuk". Tautan "Buat akun" ke `/daftar`. Tidak ada lupa sandi.

| Kondisi | Tampil |
| --- | --- |
| Email tidak valid atau kosong | "Isi email yang valid." pada field |
| Sandi kosong | "Isi kata sandi." pada field |
| Keduanya | "Periksa isian yang ditandai." plus dua pesan field |
| Tidak cocok | "Email atau kata sandi salah." Satu kalimat, field netral |
| Terkunci | "Terlalu banyak percobaan. Coba lagi nanti." |
| Jaringan saat kirim | "Tidak tersimpan. Periksa koneksi lalu coba lagi." Isian tetap |

Jika sesi masih ada, layar ini tidak digambar: langsung DAS-02. Itu aturan navigasi, bukan keadaan visual.

Judul tab: `Masuk — Portofolio`.

### AUTH-02 Daftar

Field nama tampilan, email, kata sandi, ulangi kata sandi. Tombol "Daftar". Slug profil tidak diisi pengguna.

| Kondisi | Naskah |
| --- | --- |
| Nama di luar 2–60 | Nama tampilan 2–60 karakter. |
| Email kosong atau tidak valid | Isi email yang valid. |
| Email terpakai | Email ini sudah dipakai. |
| Sandi tidak lolos | Kata sandi minimal 10 karakter dan memuat huruf serta angka. |
| Ulangan beda | Ulangi kata sandi yang sama. |
| Slug dari nama terlalu pendek | Nama tampilan menghasilkan alamat yang terlalu pendek. |
| Slug -2 sampai -50 habis | Alamat profil tidak dapat dibuat. Ubah nama tampilan. |

Sukses tidak punya kalimat: sesi aktif, buka DAS-02 yang kosong. Digambar sebagai DAS-02 kosong, bukan halaman ketiga.

Judul tab: `Daftar — Portofolio`.

### DAS-02 Dasbor

Empat angka sesi, lalu paling banyak 5 karya terakhir diubah: judul, status, waktu diperbarui. Contoh Sari Wibowo: semua 3, terbit 2, draf 1, unggulan 1. Urutan ubahan: Catatan Studio, Jendela Pagi, Peta Pasar Pagi. Tidak ada karya Bima atau Laras.

Kosong: 0, 0, 0, 0 dan "Belum ada karya. Buat karya pertama." Tautan ke `/dasbor/karya/baru`.

Judul tab: `Dasbor — Portofolio`. `noindex`.

### DAS-03 Karyaku

Hanya karya sesi, urut `urutan` menaik. Contoh Sari: Peta Pasar Pagi (terbit, unggulan, Naik nonaktif), Jendela Pagi (terbit), Catatan Studio (draf, Turun nonaktif).

Tiap baris: sampul bila ada, judul, kategori, status, unggulan, waktu diperbarui. Aksi: Ubah, Naik, Turun, Jadikan unggulan atau Cabut, Terbitkan atau Tarik, Hapus.

Saringan status: Semua, Draf, Terbit. Tombol saringan berlaku saat ditekan. Pencarian judul mengandung, tanpa membedakan huruf besar, dan berlaku saat Enter.

Naik dan Turun menukar urutan dengan tetangga dalam saringan yang sama. Baris pertama Naik nonaktif. Baris terakhir Turun nonaktif.

| Kondisi | Naskah |
| --- | --- |
| Unggulan keempat | Maksimal 3 karya unggulan. |
| Terbitkan dari daftar, field kurang | Pesan field FSD untuk field itu, disebut namanya |
| Hapus | Hapus karya «{judul}»? Gambar ikut terhapus dan tidak bisa dikembalikan. |
| Kosong | Belum ada karya. |
| Saringan tanpa hasil | UI-16, terbuka |
| Setelah buat | Karya disimpan. |

Dialog digambar terbuka di atas daftar "Peta Pasar Pagi".

Judul tab: `Karyaku — Portofolio`.

### DAS-04 Form karya

Satu kolom. Draf: Simpan draf, Terbitkan, Batal. Terbit: Tarik, Simpan, Batal. Batal kembali ke DAS-03 tanpa menyimpan.

Field: judul, slug, ringkasan, deskripsi, kategori, tahun, peran, tautan demo, tautan sumber, sampul, galeri, unggulan. Status terlihat, tidak diedit sebagai teks bebas.

Penjelas UI-10 pada slug. Penjelas UI-11 di atas tombol. Penjelas UI-12 pada berkas.

| Kondisi | Naskah |
| --- | --- |
| Judul kosong | Judul wajib diisi. |
| Judul di luar 3–80 | Judul 3–80 karakter. |
| Slug kosong | Slug wajib diisi. |
| Slug di luar pola | Slug hanya huruf kecil, angka, dan tanda hubung. |
| Slug bentrok | Slug sudah dipakai. |
| Ringkasan terisi tetapi di luar 20–160 | Ringkasan 20–160 karakter. |
| Ringkasan kosong saat terbit | Ringkasan wajib diisi untuk menerbitkan. |
| Deskripsi terisi tetapi di luar 50–5000 | Deskripsi 50–5000 karakter. |
| Deskripsi kosong saat terbit | Deskripsi wajib diisi untuk menerbitkan. |
| Kategori terisi tetapi di luar 2–30 | Kategori 2–30 karakter. |
| Kategori kosong saat terbit | Kategori wajib diisi untuk menerbitkan. |
| Tahun tidak lolos | Tahun antara 1990 dan {tahun depan}. |
| Peran di luar 2–60 | Peran 2–60 karakter. |
| Tautan bukan https atau lebih dari 300 | Tautan harus diawali https://. |
| Sampul kosong saat terbit | Sampul wajib diisi untuk menerbitkan. |
| Tipe sampul ditolak | Sampul wajib berupa JPG, PNG, atau WebP. |
| Tipe galeri ditolak | Gambar galeri wajib berupa JPG, PNG, atau WebP. |
| Berkas di atas 5 MB | Ukuran berkas maksimal 5 MB. |
| Galeri lebih dari 8 | Galeri maksimal 8 gambar. |
| Unggulan keempat | Maksimal 3 karya unggulan. |
| Banyak field | Periksa isian yang ditandai. |
| Ubah berhasil | Perubahan disimpan. |
| Jaringan | Tidak tersimpan. Periksa koneksi lalu coba lagi. |

Simpan draf memvalidasi judul, slug, dan field yang terisi. Mockup gagal simpan draf menunjukkan judul kosong dan slug di luar pola. Mockup gagal terbit menunjukkan syarat terbit yang kosong plus berkas ditolak, supaya kedua keluarga pesan terlihat.

Gagal simpan tidak mengganti data terakhir yang berhasil. Mockup jaringan menahan nilai yang sedang diketik.

Judul tab: `Karya baru — Portofolio` atau `Ubah karya — Portofolio`.

### DAS-05 Profil saya

Email akun terlihat dan hanya-baca, dengan UI-09. Field lain sesuai FSD. Tautan 0–5, tiap butir label dan URL https. Tombol Tambah tautan nonaktif pada butir kelima. Hapus tautan per baris.

| Kondisi | Naskah |
| --- | --- |
| Nama di luar 2–60 | Nama tampilan 2–60 karakter. |
| Slug tidak lolos | Slug hanya huruf kecil, angka, dan tanda hubung. |
| Slug bentrok | Slug sudah dipakai. |
| Peran di luar 2–80 | Peran 2–80 karakter. |
| Kalimat di luar 10–140 | Kalimat pengantar 10–140 karakter. |
| Tentang lebih dari 3000 | Tentang maksimal 3000 karakter. |
| Email kontak tidak valid | Isi email yang valid. |
| Lokasi di luar 2–60 | Lokasi 2–60 karakter. |
| Label tautan di luar 2–30 | Label tautan 2–30 karakter. |
| URL bukan https | Tautan harus diawali https://. |
| Lebih dari 5 tautan | Maksimal 5 tautan. |
| Foto salah | Sampul wajib berupa JPG, PNG, atau WebP. atau Ukuran berkas maksimal 5 MB. |
| Berhasil | Profil disimpan. |

Kosong yang valid: nama dan email akun terisi, field lain kosong, tentang publik nanti "Belum ada informasi."

Mengubah slug tidak punya pengalihan. UI-10 yang menjelaskan.

Judul tab: `Profil saya — Portofolio`.

### DAS-06 Kata sandi

Tiga field: sandi saat ini, sandi baru, ulangi sandi baru. Tombol "Ganti kata sandi".

| Kondisi | Naskah |
| --- | --- |
| Sandi saat ini salah | Kata sandi saat ini salah. |
| Sandi baru tidak lolos | Kata sandi baru minimal 10 karakter dan memuat huruf serta angka. |
| Sama dengan yang sekarang | Kata sandi baru harus berbeda. |
| Ulangan beda | Ulangi kata sandi yang sama. |
| Berhasil | Kata sandi diganti. |
| Jaringan | Tidak tersimpan. Periksa koneksi lalu coba lagi. |

Nilai sandi di mockup adalah teks `contoh`, bukan rahasia, dan field bertipe password. Setelah sukses, field kosong. Sesi tetap. Tidak ada layar masuk ulang.

Judul tab: `Kata sandi — Portofolio`.

## 9. Alur

```mermaid
flowchart LR
  beranda[PUB-01]
  daftar[PUB-02]
  detail[PUB-03]
  profil[PUB-04]
  hilang[PUB-06]
  masuk[AUTH-01]
  akun[AUTH-02]
  dasbor[DAS-02]
  karyaku[DAS-03]
  form[DAS-04]
  saya[DAS-05]
  sandi[DAS-06]
  beranda --> daftar
  beranda --> detail
  daftar --> detail
  detail --> profil
  detail --> hilang
  masuk --> dasbor
  akun --> dasbor
  dasbor --> karyaku
  karyaku --> form
  dasbor --> saya
  dasbor --> sandi
```

Path `/dasbor` tanpa sesi membuka AUTH-01. Setelah masuk, kembali hanya jika path diawali `/dasbor`.

## 10. Responsif

| Lebar | Tampilan |
| --- | --- |
| di bawah 720px | 1 kolom kartu, header membungkus, aksi baris membungkus, dialog hampir selebar layar |
| 720px sampai 1023px | 2 kolom kartu |
| 1024px ke atas | 3 kolom kartu, isi 1120px |

Mockup lebar 390px memakai container query, jadi susunan sempit terlihat tanpa mengecilkan jendela.

## 11. Data contoh

Semua nama, email, dan karya di mockup fiktif. Bukan portofolio sungguhan.

| Siapa | Email akun | Slug |
| --- | --- | --- |
| Sari Wibowo | sari@contoh.test | sari-wibowo |
| Bima Santoso | bima@contoh.test | bima-santoso |
| Laras Putri | laras@contoh.test | laras-putri |
| Dian Kusuma | dian@contoh.test | dian-kusuma |

Domain `contoh.test` dipakai karena bukan alamat sungguhan. Tidak ada sandi sungguhan. Sampul adalah blok warna, bukan berkas gambar.

## 12. Terbuka

Belum bisa digambar sebagai produk selesai, atau belum ada keputusan:

1. UI-01, naskah gagal memuat. FSD hanya menulis gagal simpan. Mockup memakai usulan supaya keadaan jaringan tetap terlihat.
2. UI-16, naskah saringan dasbor yang tidak memuat apa pun. FSD hanya menulis "Belum ada karya." untuk daftar yang memang kosong.
3. Tombol kategori publik yang hasilnya nol. FSD punya naskah kosong saringan, dan juga bilang tombol hanya untuk kategori yang punya karya terbit. Mockup menahan tombol "Keramik" yang sedang dipilih. Contoh itu bukan kategori sungguhan.
4. Isi nyata kreator, foto, dan karya. Belum ada. Yang tergambar contoh berlabel.
5. Aplikasi belum ada. Fokus keyboard, unggah, sesi 12 jam, kunci 15 menit, dan isolasi server tidak bisa dijalankan di sini. Mockup hanya menunjukkan hasil tampilannya.
6. Mode gelap dan lightbox tidak dirancang.
7. Judul tab per karya memakai pola C-01. PRD menandai itu Could. Bisa dibatalkan tanpa mengubah tata letak.

## 13. Serah terima

Untuk Software Engineer, setelah pengguna meninjau desain ini. Bukan tugas sekarang.

- Ikuti naskah FSD. Naskah UI-01 dan UI-16 jangan dikunci di kode sebelum pengguna menerimanya.
- Jangan menganggap desain ini kontrak API atau skema data.
- Isolasi akun ditegakkan di server. UI dasbor hanya tidak menampilkan karya orang lain.
- Jangan menambah layanan berbayar, font jarak jauh, atau rahasia.
- Jangan membangun path `/admin`.

Untuk QA nanti: UAT di FSD masih belum bisa dijalankan. Mockup bukan aplikasi.

## 14. Berkas mockup

| Layar | Berkas |
| --- | --- |
| Indeks | [docs/mockup/index.html](mockup/index.html) |
| Komponen | [docs/mockup/komponen.html](mockup/komponen.html) |
| PUB-01 | [docs/mockup/pub-01-beranda.html](mockup/pub-01-beranda.html) |
| PUB-02 | [docs/mockup/pub-02-daftar.html](mockup/pub-02-daftar.html) |
| PUB-03 | [docs/mockup/pub-03-detail.html](mockup/pub-03-detail.html) |
| PUB-04 | [docs/mockup/pub-04-profil.html](mockup/pub-04-profil.html) |
| PUB-06 | [docs/mockup/pub-06-tidak-ditemukan.html](mockup/pub-06-tidak-ditemukan.html) |
| AUTH-01 | [docs/mockup/auth-01-masuk.html](mockup/auth-01-masuk.html) |
| AUTH-02 | [docs/mockup/auth-02-daftar.html](mockup/auth-02-daftar.html) |
| DAS-02 | [docs/mockup/das-02-dasbor.html](mockup/das-02-dasbor.html) |
| DAS-03 | [docs/mockup/das-03-karyaku.html](mockup/das-03-karyaku.html) |
| DAS-04 | [docs/mockup/das-04-form.html](mockup/das-04-form.html) |
| DAS-05 | [docs/mockup/das-05-profil.html](mockup/das-05-profil.html) |
| DAS-06 | [docs/mockup/das-06-sandi.html](mockup/das-06-sandi.html) |
| Gaya | [docs/mockup/gaya.css](mockup/gaya.css) |

Buka indeks di peramban. Bilah di luar bingkai adalah catatan tinjauan, bukan bagian situs. Data di dalam bingkai contoh.
