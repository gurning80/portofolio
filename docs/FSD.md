# FSD — Portofolio

Spesifikasi fungsional versi 0.2. Sumber perilaku, isian, hak akses, dan uji penerimaan. Tujuan ada di [PRD.md](PRD.md). Aturan bisnis ada di [BRD.md](BRD.md).

| Item | Nilai |
| --- | --- |
| Proyek | Portofolio |
| Versi | 0.2 |
| Status | Disetujui untuk desain, 1 Desember 2026 |
| Folder target | `/Users/zimmy.gurning/Downloads/openBot/portofolio` |

Versi 0.1 (satu pemilik, path `/admin`) tidak berlaku. Tumpukan teknologi dan kontrak API tidak ditentukan di sini. UI Engineer menentukan tata letak. Naskah pesan di bawah ini acuan. Jika diubah, catat ID kondisinya.

## 1. Peta layar

| ID | Layar | Path | Siapa |
| --- | --- | --- | --- |
| PUB-01 | Beranda | `/` | Semua |
| PUB-02 | Daftar karya | `/karya` | Semua |
| PUB-03 | Detail karya | `/karya/{slug}` | Semua, hanya jika terbit |
| PUB-04 | Profil kreator | `/kreator/{slug}` | Semua |
| PUB-06 | Tidak ditemukan | path lain, atau karya tidak terbit | Semua |
| AUTH-01 | Masuk | `/masuk` | Belum masuk |
| AUTH-02 | Daftar | `/daftar` | Belum masuk |
| DAS-02 | Dasbor | `/dasbor` | Kreator pemilik sesi |
| DAS-03 | Karyaku | `/dasbor/karya` | Kreator pemilik sesi |
| DAS-04 | Form karya | `/dasbor/karya/baru` dan `/dasbor/karya/{id}` | Kreator pemilik karya |
| DAS-05 | Profil saya | `/dasbor/profil` | Kreator pemilik sesi |
| DAS-06 | Kata sandi | `/dasbor/sandi` | Kreator pemilik sesi |

Tidak ada halaman tentang atau kontak global. Keduanya ada di PUB-04.

Menu belum masuk: Beranda, Karya, Masuk, Daftar.

Menu sudah masuk: Beranda, Karya, Dasbor, Keluar. Dasbor memuat tautan ke karya, profil, dan kata sandi.

## 2. Kamus data

Waktu disimpan dan ditampilkan dalam zona Asia/Jakarta.

### Akun kreator

| Field | Aturan |
| --- | --- |
| nama_tampilan | Wajib. 2–60 karakter setelah trim |
| slug_profil | Wajib, unik. Pola `^[a-z0-9]+(?:-[a-z0-9]+)*$`, panjang 3–80 |
| email | Wajib, unik tanpa membedakan huruf besar, format email, paling panjang 254. Tidak diubah di v1. Tidak tampil di publik |
| kata_sandi | 10–72 karakter, sedikitnya satu huruf dan satu angka. Tidak disimpan sebagai teks polos |
| peran | Kosong, atau 2–80 |
| kalimat | Kosong, atau 10–140 |
| tentang | Kosong, atau 1–3000. Teks biasa |
| email_kontak | Kosong, atau email valid paling panjang 254. Boleh tampil di profil publik |
| lokasi | Kosong, atau 2–60 |
| tautan | 0–5. Tiap butir: label 2–30 dan URL https paling panjang 300 |
| foto | Kosong, atau satu berkas sesuai aturan berkas |

Slug profil dibuat dari nama tampilan dengan aturan slug karya. Jika hasilnya kurang dari 3 karakter, pendaftaran ditolak: "Nama tampilan menghasilkan alamat yang terlalu pendek." Jika slug sudah ada, sistem mencoba `{slug}-2` sampai `{slug}-50`. Jika semua terpakai, pendaftaran ditolak: "Alamat profil tidak dapat dibuat. Ubah nama tampilan." Kreator boleh mengubah slug di profil selama unik dan lolos pola.

### Karya

| Field | Wajib draf | Wajib terbit | Aturan |
| --- | --- | --- | --- |
| pemilik | Ya, sistem | Ya | Akun kreator yang membuat. Tidak bisa dipindah di v1 |
| judul | Ya | Ya | 3–80 setelah trim |
| slug | Ya | Ya | Unik di seluruh situs. Pola sama dengan slug profil, 3–80 |
| ringkasan | Tidak | Ya | 20–160 |
| deskripsi | Tidak | Ya | 50–5000. Teks biasa. Baris baru disimpan |
| kategori | Tidak | Ya | 2–30. Satu nilai |
| tahun | Tidak | Ya | Bulat, 1990 sampai tahun berjalan + 1 |
| peran | Tidak | Tidak | Kosong, atau 2–60 |
| tautan_demo | Tidak | Tidak | Kosong, atau https paling panjang 300 |
| tautan_sumber | Tidak | Tidak | Sama seperti tautan demo |
| gambar_sampul | Tidak | Ya | Satu berkas |
| galeri | Tidak | Tidak | 0–8 berkas |
| status | Ya | — | `draf` atau `terbit`. Default draf |
| unggulan | Ya | — | Ya/tidak. Default tidak. Paling banyak 3 per kreator |
| urutan | Ya, sistem | — | Bilangan. Lebih kecil tampil lebih dulu di halaman kreator itu. Karya baru mendapat nilai lebih kecil dari karya kreator yang sama |
| waktu_terbit | Tidak | Diisi saat terbit pertama | Saat pertama kali menjadi terbit. Tarik dan terbit ulang tidak mengubahnya |

Aturan otomatis slug karya sama dengan slug profil. Jika hasil dari judul kurang dari 3 karakter, kreator wajib mengisi slug sebelum simpan.

Kategori dibandingkan tanpa membedakan huruf besar. Tampilan memakai ejaan yang pertama kali disimpan di seluruh situs.

### Berkas gambar

- Diterima: JPEG, PNG, WebP. Paling besar 5 MB.
- Ditolak: SVG, GIF, dan tipe lain.
- Nama berkas asli tidak ditampilkan ke pengunjung.
- Ganti atau keluarkan gambar, setelah simpan berhasil, membuat berkas lama tidak bisa dimuat.
- Gagal simpan tidak menghapus berkas yang sudah terpasang.

## 3. Hak akses

| Aksi | Pengunjung | Kreator pada datanya | Kreator pada data orang lain |
| --- | --- | --- | --- |
| Melihat karya terbit dan profil publik | Boleh | Boleh | Boleh, lewat halaman publik |
| Melihat draf | Tidak | Boleh | Tidak |
| Membuat dan mengubah karya atau profil | Tidak | Boleh | Tidak |
| Menghapus karya | Tidak | Boleh, miliknya | Tidak |
| Mendaftar | Boleh selama belum masuk | Tidak perlu | Tidak perlu |

Setiap path `/dasbor` tanpa sesi mengarah ke AUTH-01. Setelah masuk, kembali hanya jika path diawali `/dasbor`.

Id karya orang lain di DAS-04 membalas PUB-06 di area dasbor, dengan tautan "Kembali ke karyaku". Data orang lain tidak berubah.

## 4. Aturan bersama

- Teks pengunjung dirender sebagai teks, bukan HTML.
- Tautan hanya disimpan jika skema `https`, dan terbuka di tab baru.
- Tombol aksi nonaktif selama permintaan berjalan. Satu klik tidak membuat dua karya atau dua akun.
- Gagal menyimpan: "Tidak tersimpan. Periksa koneksi lalu coba lagi." Isian layar tetap.
- Gagal memuat halaman: "Tidak dapat dimuat. Periksa koneksi lalu coba lagi."
- Banyak field gagal: "Periksa isian yang ditandai." plus pesan tiap field.
- Simpan gagal tidak mengubah data terakhir yang berhasil.
- Halaman dasbor tidak untuk diindeks.
- Sesi berakhir 12 jam setelah masuk berhasil, atau saat keluar.
- Setelah 5 masuk gagal untuk email yang sama dalam 15 menit, percobaan email itu ditolak sampai 15 menit sejak gagal kelima.
- Beranda tidak punya unggulan global. Urutan beranda dan daftar publik: `waktu_terbit` terbaru dulu, lalu judul menaik jika sama.

## 5. Layar publik

### PUB-01 Beranda

Judul situs: "Portofolio". Kalimat tetap: "Karya dari para kreator."

Menampilkan paling banyak 12 karya terbit terbaru. Kartu: sampul, judul, nama kreator, kategori, tahun, ringkasan. Nama kreator menuju PUB-04.

Jika tidak ada karya terbit: "Belum ada karya."

Tautan ke daftar karya jika ada sedikitnya 1 karya terbit.

### PUB-02 Daftar karya

Hanya status terbit. Kartu sama dengan beranda. 12 per halaman.

Saringan: "Semua" plus satu tombol tiap kategori yang punya karya terbit.

Kosong tanpa saringan: "Belum ada karya." Kosong karena saringan: "Tidak ada karya di kategori ini."

Tidak ada kotak cari.

### PUB-03 Detail karya

Hanya slug yang ada dan status terbit. Selain itu PUB-06.

Tampil: sampul, judul, nama kreator (tautan ke profil), kategori, tahun, ringkasan, deskripsi dengan baris baru, galeri, peran jika ada, tautan jika ada.

Judul tab bila dibuat (Could): `{judul} — {nama_tampilan}`.

### PUB-04 Profil kreator

Jika slug tidak ada: PUB-06.

Tampil: nama, foto jika ada, peran dan kalimat jika ada.

Jika tentang kosong: "Belum ada informasi." Jika ada, teks tentang.

Kontak: hanya baris yang terisi (email kontak sebagai mailto, lokasi, tautan). Jika tidak ada satu pun: "Kontak belum diisi."

Lalu karya terbit kreator itu saja. Jika ada unggulan terbit: paling banyak 3, menurut `urutan`, di atas. Lalu sisa karya terbit menurut `urutan`. Jika tidak ada unggulan, langsung daftar menurut `urutan`.

Jika kreator belum punya karya terbit: "Belum ada karya." Profil tetap tampil.

### PUB-06 Tidak ditemukan

"Halaman tidak ditemukan." Tautan "Kembali ke beranda" ke `/`.

## 6. Akun

### AUTH-01 Masuk

| Field | Aturan | Pesan |
| --- | --- | --- |
| email | Wajib, format email, paling panjang 254 | "Isi email yang valid." |
| kata_sandi | Wajib, tidak kosong | "Isi kata sandi." |

Gagal cocok: "Email atau kata sandi salah."

Terkunci: "Terlalu banyak percobaan. Coba lagi nanti."

Tautan ke AUTH-02: "Buat akun". Tidak ada lupa sandi.

Jika sesi masih berlaku, AUTH-01 mengarah ke DAS-02.

### AUTH-02 Daftar

| Field | Aturan | Pesan |
| --- | --- | --- |
| nama_tampilan | 2–60 | "Nama tampilan 2–60 karakter." |
| email | Wajib, valid, unik | "Isi email yang valid." atau "Email ini sudah dipakai." |
| kata_sandi | Aturan sandi | "Kata sandi minimal 10 karakter dan memuat huruf serta angka." |
| ulang_sandi | Sama dengan kata sandi | "Ulangi kata sandi yang sama." |

Slug profil diisi sistem. Pesan slug pendek dan slug penuh ada di bagian 2.

Sukses: sesi aktif, buka DAS-02. Tidak ada paksa ganti sandi.

Jika sudah masuk, AUTH-02 mengarah ke DAS-02.

### DAS-06 Kata sandi

| Field | Pesan |
| --- | --- |
| Sandi saat ini salah | "Kata sandi saat ini salah." |
| Sandi baru di luar aturan | "Kata sandi baru minimal 10 karakter dan memuat huruf serta angka." |
| Sandi baru sama dengan yang sekarang | "Kata sandi baru harus berbeda." |
| Ulangan tidak sama | "Ulangi kata sandi yang sama." |

Sukses: "Kata sandi diganti." Sesi tetap. Sandi tidak ditulis kembali ke layar.

## 7. Dasbor

### DAS-02 Dasbor

Empat angka milik kreator yang masuk saja: semua karya, terbit, draf, unggulan.

Paling banyak 5 karyanya yang terakhir diubah: judul, status, waktu diperbarui.

Jika belum ada karya: angka nol dan "Belum ada karya. Buat karya pertama." menuju `/dasbor/karya/baru`.

### DAS-03 Karyaku

Hanya karya milik sesi.

Kolom: sampul kecil bila ada, judul, kategori, status, unggulan, waktu diperbarui. Urut `urutan` menaik.

Saringan status: Semua, Draf, Terbit. Pencarian judul: mengandung, tanpa membedakan huruf besar.

Aksi: Ubah, Naik, Turun, Jadikan unggulan / Cabut, Terbitkan / Tarik, Hapus.

Naik dan Turun menukar `urutan` dengan tetangga dalam saringan yang sama. Kuota unggulan dihitung per kreator. Pesan tolak: "Maksimal 3 karya unggulan."

Terbitkan dari daftar memakai syarat terbit DAS-04. Jika gagal, sebut nama field yang kurang.

Tarik mengubah status menjadi draf. Bendera unggulan tetap, tetapi profil publik hanya menampilkan unggulan yang terbit.

Hapus: `Hapus karya «{judul}»? Gambar ikut terhapus dan tidak bisa dikembalikan.` Tombol Hapus dan Batal.

Kosong tanpa karya: "Belum ada karya."
Saringan yang tidak memuat karya: "Tidak ada karya dengan saringan ini."

### DAS-04 Form karya

Tombol pada draf: Simpan draf, Terbitkan, Batal.

Pada karya terbit: Tarik menggantikan Simpan draf. Simpan tetap berstatus terbit hanya jika syarat terbit masih terpenuhi.

Tarik memvalidasi field yang terisi plus judul dan slug. Jika lolos, isian tersimpan dan status menjadi draf. Jika gagal, data terbit terakhir tidak berubah.

Batal kembali ke DAS-03 tanpa menyimpan.

| Kondisi | Pesan |
| --- | --- |
| Judul kosong | "Judul wajib diisi." |
| Judul di luar 3–80 | "Judul 3–80 karakter." |
| Slug kosong | "Slug wajib diisi." |
| Slug di luar pola atau panjang | "Slug hanya huruf kecil, angka, dan tanda hubung." |
| Slug sudah ada | "Slug sudah dipakai." |
| Ringkasan diisi tetapi di luar 20–160 | "Ringkasan 20–160 karakter." |
| Ringkasan kosong saat terbit | "Ringkasan wajib diisi untuk menerbitkan." |
| Deskripsi diisi tetapi di luar 50–5000 | "Deskripsi 50–5000 karakter." |
| Deskripsi kosong saat terbit | "Deskripsi wajib diisi untuk menerbitkan." |
| Kategori diisi tetapi di luar 2–30 | "Kategori 2–30 karakter." |
| Kategori kosong saat terbit | "Kategori wajib diisi untuk menerbitkan." |
| Tahun tidak lolos | "Tahun antara 1990 dan {tahun_depan}." |
| Peran di luar 2–60 | "Peran 2–60 karakter." |
| Tautan bukan https atau lebih dari 300 | "Tautan harus diawali https://." |
| Sampul kosong saat terbit | "Sampul wajib diisi untuk menerbitkan." |
| Tipe sampul ditolak | "Sampul wajib berupa JPG, PNG, atau WebP." |
| Tipe galeri ditolak | "Gambar galeri wajib berupa JPG, PNG, atau WebP." |
| Berkas di atas 5 MB | "Ukuran berkas maksimal 5 MB." |
| Galeri lebih dari 8 | "Galeri maksimal 8 gambar." |
| Unggulan keempat milik kreator ini | "Maksimal 3 karya unggulan." |

Simpan draf memvalidasi judul, slug, dan field yang terisi.

Sukses buat: kembali ke DAS-03, "Karya disimpan." Sukses ubah: tetap di formulir, "Perubahan disimpan."

### DAS-05 Profil saya

Field profil selain email akun. Email akun ditampilkan hanya-baca.

| Kondisi | Pesan |
| --- | --- |
| Nama di luar 2–60 | "Nama tampilan 2–60 karakter." |
| Slug profil tidak lolos atau bentrok | Pesan slug yang sama dengan karya |
| Peran di luar 2–80 | "Peran 2–80 karakter." |
| Kalimat di luar 10–140 | "Kalimat pengantar 10–140 karakter." |
| Tentang lebih dari 3000 | "Tentang maksimal 3000 karakter." |
| Email kontak tidak valid | "Isi email yang valid." |
| Lokasi di luar 2–60 | "Lokasi 2–60 karakter." |
| Label tautan di luar 2–30 | "Label tautan 2–30 karakter." |
| URL tautan bukan https | "Tautan harus diawali https://." |
| Lebih dari 5 tautan | "Maksimal 5 tautan." |
| Foto salah tipe atau ukuran | Pesan berkas yang sama dengan sampul |

Sukses: "Profil disimpan."

Mengubah slug profil membuat URL profil lama menjadi PUB-06. Tidak ada pengalihan di v1.

## 8. Notifikasi

v1 tidak mengirim surel dan tidak punya kotak notifikasi. Karya dan profil menyimpan waktu dibuat dan diubah. Tidak ada jurnal field dan tidak ada tempat sampah.

## 9. Non-fungsional

| ID | Syarat |
| --- | --- |
| NFR-01 | PUB-02 dengan 12 kartu menampilkan isi utama dalam 3 detik di koneksi broadband biasa pada lingkungan uji lokal. Bukan janji beban tinggi. |
| NFR-02 | Hanya JPEG, PNG, WebP, paling besar 5 MB. SVG ditolak. Berkas tidak dieksekusi sebagai halaman. |
| NFR-03 | Sandi bukan teks polos. Tidak masuk repo, log, atau obrolan. |
| NFR-04 | Cookie sesi tidak dapat dibaca skrip halaman. Sesi berakhir sesuai bagian 4. |
| NFR-05 | Isolasi ditegakkan di server, bukan hanya dengan menyembunyikan tombol. |
| NFR-06 | v1 tidak menjanjikan banyak server. |
| NFR-07 | Tiap input punya label terlihat. Alur simpan draf bisa dipakai keyboard. Teks alternatif sampul sama dengan judul karya. Foto profil memakai nama tampilan. |
| NFR-08 | Tidak ada akun pengunjung, cookie pelacak, atau piksel iklan. |
| NFR-09 | Hapus karya menghapus data dan berkasnya. |
| NFR-10 | Tidak ada rahasia di kode, berkas contoh, atau dokumen. |
| NFR-11 | Antarmuka Indonesia. Isi karya tidak diterjemahkan sistem. |
| NFR-12 | Cap waktu yang dilihat kreator dalam Asia/Jakarta. |

## 10. Pinggiran

| ID | Situasi | Perilaku |
| --- | --- | --- |
| EC-01 | Judul hanya spasi | Ditolak sebagai kosong |
| EC-02 | Dua tab menyimpan karya yang sama | Simpan terakhir yang berhasil yang tersimpan |
| EC-03 | Tarik karya unggulan | Hilang dari profil publik. Bendera tetap. Terbit lagi menampilkannya selama masih dalam kuota 3 |
| EC-04 | Slug karya terbit diubah | URL lama menjadi PUB-06. Tidak ada pengalihan |
| EC-05 | Kategori "Web" dan "web" | Satu tombol saringan, ejaan pertama yang disimpan |
| EC-06 | Path kembali setelah masuk mengarah ke luar situs | Ditolak. Hanya path `/dasbor` |
| EC-07 | Kreator membuka id karya orang lain | PUB-06 dasbor. Data tidak berubah |
| EC-08 | Double klik Terbitkan atau Daftar | Satu karya atau satu akun |
| EC-09 | Lupa sandi | Tidak ada alur di situs |
| EC-10 | Dua pendaftar memakai nama yang menghasilkan slug sama | Akun kedua mendapat akhiran `-2` bila masih tersedia |

## 11. Uji penerimaan

Belum bisa dijalankan. Aplikasi belum ada.

| Uji | AC | Lulus jika |
| --- | --- | --- |
| UAT-01 | AC-01, AC-02 | Draf tidak ada di daftar publik; kartu memuat nama kreator |
| UAT-02 | AC-03, AC-04 | Detail lengkap; draf dan slug asing sama-sama tidak ditemukan |
| UAT-03 | AC-05, AC-06 | Saringan kategori, termasuk hasil kosong |
| UAT-04 | AC-07, AC-08 | Profil hanya karya kreator itu |
| UAT-05 | AC-09, AC-10, AC-11 | Daftar berhasil, email bentrok, sandi ditolak |
| UAT-06 | AC-12 sampai AC-15 | Masuk, pesan generik, kunci 5 gagal, kembali ke `/dasbor` saja |
| UAT-07 | AC-16, AC-17 | Keluar dan batas 12 jam |
| UAT-08 | AC-18, AC-19 | Draf dengan judul saja tidak publik |
| UAT-09 | AC-20 sampai AC-22 | Batas tipe, 5 MB, dan 8 galeri |
| UAT-10 | AC-23, AC-24 | Terbit hanya jika lengkap |
| UAT-11 | AC-25, AC-26 | Sunting tampil di publik; gagal jaringan tidak menimpa |
| UAT-12 | AC-27 | Tarik menutup URL publik |
| UAT-13 | AC-28, AC-29 | Batal tidak menghapus; konfirmasi menghapus data dan gambar |
| UAT-14 | AC-30 sampai AC-32 | Kuota 3 di profil sendiri; beranda tanpa unggulan global |
| UAT-15 | AC-33 sampai AC-35 | Profil publik dan baris kontak kosong |
| UAT-16 | AC-36, AC-37 | Isolasi dasbor |
| UAT-17 | AC-38, AC-39 | Angka dasbor dan ganti sandi |
| UAT-18 | EC-04, EC-06, EC-07 | Slug lama tidak dialihkan; path kembali dan id orang lain aman |
| UAT-19 | NFR-07 | Label, keyboard pada simpan draf, teks alternatif |

## 12. Di luar spesifikasi ini

Palet, tipografi, kerangka kerja, dan isi nyata karya. Isi diisi kreator lewat CMS.
