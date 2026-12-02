# PRD — Portofolio

Kebutuhan produk versi 0.2. Latar ada di [BRD.md](BRD.md). Layar dan validasi ada di [FSD.md](FSD.md).

| Item | Nilai |
| --- | --- |
| Proyek | Portofolio |
| Versi | 0.2 |
| Status | Disetujui untuk desain, 1 Desember 2026 |
| Folder target | `/Users/zimmy.gurning/Downloads/openBot/portofolio` |

Pengguna memilih banyak kreator dan bahasa Indonesia, lalu menyetujui spek untuk lanjut desain. Versi ini mengganti draf satu pemilik.

Tampilan visual, tumpukan teknologi, dan bentuk API tidak dikunci di sini.

## 1. Produk

Situs katalog karya banyak kreator. Pengunjung melihat karya terbit. Kreator mendaftar, lalu mengurus karya dan profilnya sendiri.

## 2. Pengguna

| Peran | Akun | Maksud |
| --- | --- | --- |
| Pengunjung | Tidak | Melihat karya terbit dan profil kreator |
| Kreator | Akun sendiri | Mendaftar, masuk, mengurus karya dan profil sendiri |

Tidak ada admin platform di v1.

## 3. Prioritas

| ID | Kemampuan | Prioritas |
| --- | --- | --- |
| M-01 | Daftar dan detail karya terbit dari semua kreator | Must |
| M-02 | Halaman profil publik per kreator | Must |
| M-03 | Draf tidak terbuka dari URL publik | Must |
| M-04 | Daftar, masuk, keluar, ganti sandi | Must |
| M-05 | CMS karya sendiri: draf, gambar, terbit, tarik, ubah, hapus | Must |
| M-06 | Kreator tidak bisa mengubah data kreator lain | Must |
| M-07 | Tolak isian dan berkas yang tidak lolos FSD | Must |
| S-01 | Saring satu kategori di daftar publik | Should |
| S-02 | Urutan dan maksimal 3 unggulan di halaman kreator sendiri | Should |
| S-03 | Sunting profil sendiri: nama, tentang, kontak, tautan, foto | Should |
| S-04 | Dasbor jumlah karya sendiri | Should |
| C-01 | Judul tab peramban dari judul karya dan nama kreator | Could |
| W-01 | Admin platform, moderasi, hapus akun | Won't |
| W-02 | Verifikasi surel, lupa sandi, verifikasi dua langkah, masuk sosial | Won't |
| W-03 | Blog, komentar, suka, formulir pesan, bayar, analitik, cari publik, dua bahasa | Won't |

## 4. Perjalanan

### Pengunjung

1. Membuka beranda dan melihat karya terbit terbaru.
2. Menyaring kategori di daftar karya bila mau.
3. Membuka satu karya, lalu ke profil kreatornya.
4. Jika tentang atau kontak kreator kosong, melihat naskah kosong di FSD.

### Kreator

1. Mendaftar dengan nama, email, dan kata sandi.
2. Menyimpan draf, atau menerbitkan bila lengkap.
3. Mengubah urutan dan unggulan di halamannya sendiri.
4. Menyunting profil, mengganti sandi, keluar.

## 5. Cerita dan syarat penerimaan

### US-01 Melihat karya terbit

Sebagai pengunjung, saya ingin melihat karya yang sudah diterbitkan, supaya saya bisa memilih yang dibaca.

| ID | Syarat |
| --- | --- |
| AC-01 | Given kreator A punya 1 karya terbit dan 1 draf, dan kreator B punya 1 karya terbit, When pengunjung membuka daftar karya, Then hanya 2 karya terbit yang tampil, masing-masing dengan sampul, judul, nama kreator, kategori, tahun, dan ringkasan. |
| AC-02 | Given tidak ada karya terbit, When pengunjung membuka daftar, Then tampil "Belum ada karya." dan tidak ada kartu. |

### US-02 Membaca satu karya

Sebagai pengunjung, saya ingin membuka satu karya, supaya saya memahami isi dan tautannya.

| ID | Syarat |
| --- | --- |
| AC-03 | Given karya terbit dengan galeri dan tautan https, When pengunjung membuka detailnya, Then judul, nama kreator, ringkasan, deskripsi dengan baris baru, galeri, peran bila ada, dan tautan tampil. Tautan terbuka di tab baru. |
| AC-04 | Given slug tidak ada atau karyanya draf, When pengunjung membuka URL itu, Then halaman tidak ditemukan, tanpa membedakan kedua kasus. |

### US-03 Menyaring kategori

Sebagai pengunjung, saya ingin menyaring satu kategori, supaya saya hanya melihat karya sejenis.

| ID | Syarat |
| --- | --- |
| AC-05 | Given karya terbit berkategori "Web" dan "Foto", When pengunjung memilih "Web", Then hanya karya terbit berkategori itu yang tampil. |
| AC-06 | Given saringan aktif tanpa karya terbit di kategori itu, When daftar dimuat, Then tampil "Tidak ada karya di kategori ini." |

### US-04 Melihat profil kreator

Sebagai pengunjung, saya ingin membuka halaman satu kreator, supaya saya melihat karya orang itu saja.

| ID | Syarat |
| --- | --- |
| AC-07 | Given kreator punya 2 karya terbit, When pengunjung membuka profilnya, Then nama dan kedua karya itu tampil, dan karya kreator lain tidak tampil. |
| AC-08 | Given slug profil tidak ada, When pengunjung membuka URL itu, Then halaman tidak ditemukan. |

### US-05 Mendaftar

Sebagai calon kreator, saya ingin membuat akun, supaya saya bisa mengunggah karya sendiri.

| ID | Syarat |
| --- | --- |
| AC-09 | Given nama, email yang belum dipakai, dan sandi yang lolos FSD, When calon kreator mendaftar, Then akun terbentuk, ia langsung masuk, dan dasbornya kosong. |
| AC-10 | Given email sudah dipakai, When ia mendaftar, Then akun baru tidak terbentuk dan tampil "Email ini sudah dipakai." |
| AC-11 | Given sandi tidak lolos FSD, When ia mendaftar, Then akun tidak terbentuk dan pesan sandi di FSD tampil. |

### US-06 Masuk

Sebagai kreator, saya ingin masuk, supaya saya mengubah isi saya sendiri.

| ID | Syarat |
| --- | --- |
| AC-12 | Given sandi benar, When kreator masuk, Then dasbornya terbuka. |
| AC-13 | Given email atau sandi salah, When ia masuk, Then tetap di halaman masuk dan tampil "Email atau kata sandi salah." Situs tidak memberitahu bagian mana yang salah. |
| AC-14 | Given 5 gagal untuk email yang sama dalam 15 menit, When percobaan berikutnya terjadi sebelum 15 menit sejak gagal kelima, Then masuk ditolak dan tampil "Terlalu banyak percobaan. Coba lagi nanti." |
| AC-15 | Given belum masuk, When seseorang membuka halaman dasbor, Then diarahkan ke masuk. Setelah berhasil, kembali ke path dasbor yang diminta hanya jika path itu diawali `/dasbor`. |

### US-07 Keluar dan sesi

Sebagai kreator, saya ingin keluar, supaya orang lain di peramban yang sama tidak mengubah isi saya.

| ID | Syarat |
| --- | --- |
| AC-16 | Given kreator sedang masuk, When ia keluar, Then halaman dasbor berikutnya meminta masuk lagi. |
| AC-17 | Given 12 jam sejak masuk berhasil, When ia membuka dasbor, Then sesi berakhir dan halaman masuk tampil. |

### US-08 Menyimpan draf

Sebagai kreator, saya ingin menyimpan karya yang belum lengkap, supaya saya bisa lanjut nanti.

| ID | Syarat |
| --- | --- |
| AC-18 | Given judul 3–80 karakter dan field lain kosong, When kreator menekan Simpan draf, Then karya tersimpan sebagai draf miliknya dan tidak muncul di publik. |
| AC-19 | Given judul kosong atau di luar 3–80, When ia menyimpan, Then karya tidak tersimpan dan pesan judul di FSD tampil. |

### US-09 Mengunggah gambar

Sebagai kreator, saya ingin mengunggah sampul dan galeri, supaya karya punya gambar.

| ID | Syarat |
| --- | --- |
| AC-20 | Given JPG, PNG, atau WebP paling besar 5 MB, When dipilih sebagai sampul, Then berkas diterima di formulir. |
| AC-21 | Given berkas di atas 5 MB, atau tipe lain termasuk SVG, When dipilih, Then ditolak, tidak tersimpan, dan pesan FSD tampil. |
| AC-22 | Given galeri sudah 8 gambar, When satu lagi ditambah, Then penambahan ditolak. |

### US-10 Menerbitkan

Sebagai kreator, saya ingin menerbitkan karya lengkap, supaya pengunjung dapat melihatnya.

| ID | Syarat |
| --- | --- |
| AC-23 | Given syarat terbit di FSD terpenuhi, When kreator menekan Terbitkan, Then status menjadi Terbit dan karya muncul di daftar publik. |
| AC-24 | Given sampul kosong, When ia menekan Terbitkan, Then status tetap Draf dan tampil "Sampul wajib diisi untuk menerbitkan." |

### US-11 Mengubah karya sendiri

Sebagai kreator, saya ingin mengubah karya saya, supaya informasi yang tayang benar.

| ID | Syarat |
| --- | --- |
| AC-25 | Given karya terbit miliknya, When ia mengubah ringkasan menjadi nilai valid dan menyimpan, Then daftar publik menampilkan ringkasan baru. |
| AC-26 | Given simpan gagal karena jaringan, When permintaan gagal, Then isian di formulir tetap dan data terakhir yang tersimpan tidak berubah. Pesan: "Tidak tersimpan. Periksa koneksi lalu coba lagi." |

### US-12 Menarik dari publik

Sebagai kreator, saya ingin menarik karya tanpa menghapusnya, supaya pengunjung tidak lagi melihatnya.

| ID | Syarat |
| --- | --- |
| AC-27 | Given karya terbit miliknya, When ia menariknya, Then status menjadi Draf, hilang dari daftar publik, dan URL publiknya menjadi halaman tidak ditemukan. |

### US-13 Menghapus

Sebagai kreator, saya ingin menghapus karya saya, supaya karya dan gambarnya tidak tersisa.

| ID | Syarat |
| --- | --- |
| AC-28 | Given dialog hapus tampil, When kreator membatalkan, Then karya tetap ada. |
| AC-29 | Given ia mengonfirmasi hapus, When penghapusan berhasil, Then karya hilang dari dasbor dan publik, dan gambarnya tidak lagi dimuat. |

### US-14 Unggulan dan urutan sendiri

Sebagai kreator, saya ingin menandai unggulan dan mengubah urutan, supaya halaman saya menonjolkan karya yang saya pilih.

| ID | Syarat |
| --- | --- |
| AC-30 | Given kreator sudah punya 3 unggulan, When ia menandai karya keempat miliknya, Then penandaan ditolak dan tampil "Maksimal 3 karya unggulan." |
| AC-31 | Given 2 karya unggulan terbit milik kreator itu, When pengunjung membuka profilnya, Then kedua karya tampil di baris unggulan profil. Beranda tidak punya baris unggulan global. |
| AC-32 | Given tidak ada unggulan terbit pada profil itu tetapi ada karya terbit, When pengunjung membuka profil, Then karyanya tampil menurut urutan kreator, tanpa baris unggulan. |

### US-15 Profil sendiri

Sebagai kreator, saya ingin mengubah nama, tentang, dan kontak, supaya pengunjung tahu siapa saya.

| ID | Syarat |
| --- | --- |
| AC-33 | Given nama tampilan 2–60 karakter, When kreator menyimpan profil, Then halaman publiknya menampilkan nama itu. |
| AC-34 | Given tentang masih kosong, When pengunjung membuka profilnya, Then bagian tentang menampilkan "Belum ada informasi." Karya terbit tetap tampil bila ada. |
| AC-35 | Given email kontak terisi, When pengunjung membuka profil, Then email itu tampil sebagai tautan mailto. Field kosong tidak menampilkan baris kosong. Email akun untuk masuk tidak tampil, kecuali sama dengan email kontak yang memang diisi. |

### US-16 Isolasi antar kreator

Sebagai kreator, saya ingin data saya tidak diubah orang lain, supaya karya saya aman.

| ID | Syarat |
| --- | --- |
| AC-36 | Given kreator A sedang masuk, When ia membuka id karya kreator B di dasbor, Then halaman tidak ditemukan dan karya B tidak berubah. |
| AC-37 | Given kreator A sedang masuk, When ia membuka dasbor, Then hitungan dan daftar hanya karya A. |

### US-17 Dasbor

Sebagai kreator, saya ingin melihat jumlah karya saya, supaya saya tahu yang terbit dan yang masih draf.

| ID | Syarat |
| --- | --- |
| AC-38 | Given kreator punya 2 terbit, 1 draf, dan 1 unggulan, When ia membuka dasbor, Then angka itu tampil, plus paling banyak 5 karyanya yang terakhir diubah. |

### US-18 Ganti sandi

Sebagai kreator, saya ingin mengganti sandi saat sedang masuk, supaya sandi lama tidak terus dipakai.

| ID | Syarat |
| --- | --- |
| AC-39 | Given sandi saat ini benar dan sandi baru lolos FSD, When kreator menyimpan, Then sandi terganti dan sesi yang sedang berjalan tetap masuk. Masuk berikutnya memakai sandi baru. |

## 6. Bukan cerita v1

Komentar, suka, jadwal terbit, riwayat suntingan, hapus akun, dan admin yang mengurus karya orang lain.

## 7. Jejak ke layar

| Cerita | Layar |
| --- | --- |
| US-01, US-03 | PUB-02 |
| US-02 | PUB-03, PUB-06 |
| US-04, US-14, US-15 | PUB-04 |
| US-05 | AUTH-02 |
| US-06 | AUTH-01 |
| US-07, US-18 | AUTH-01, DAS-06 |
| US-08 sampai US-13 | DAS-04 |
| US-16, US-17 | DAS-02, DAS-03 |

## 8. Keputusan yang sudah dijawab

| ID | Jawaban pengguna |
| --- | --- |
| Q-01 | Banyak kreator, masing-masing punya akun |
| Q-02 | Bahasa antarmuka Indonesia |
| Q-03 | Draf dipakai untuk lanjut desain. Profil tetap di CMS. Tanpa blog, kotak pesan, atau pembayaran |

AS-04, AS-05, dan AS-06 di BRD adalah penjabaran agar banyak kreator bisa jalan tanpa admin. Bukan jawaban terpisah dari pengguna.
