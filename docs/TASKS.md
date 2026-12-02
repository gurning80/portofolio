# TASKS — Portofolio

Pecahan kerja versi 0.2. Spek di [BRD.md](BRD.md), [PRD.md](PRD.md), dan [FSD.md](FSD.md) dipakai untuk desain. Bukan izin rilis produksi.

| Item | Nilai |
| --- | --- |
| Proyek | Portofolio |
| Versi | 0.2 |
| Status | Pengguna minta aplikasi dibangun dulu. Deploy belum. |
| Tanggal | 1 Desember 2026 |
| Folder target | `/Users/zimmy.gurning/Downloads/openBot/portofolio` |

Pengguna pada 1 Desember 2026: banyak kreator, bahasa Indonesia, setujui lanjut desain. Draf satu pemilik tidak dipakai.

## Urutan

```mermaid
flowchart LR
  spek[Spek 0.2] --> ui[UI Engineer: desain]
  ui --> setuju[Pengguna meninjau desain]
  setuju --> bangun[UI dan Software Engineer membangun]
  bangun --> sec[Security Engineer]
  bangun --> qa[Code Reviewer dan QA]
  sec --> putusan{Lulus keamanan dan lulus QA}
  qa --> putusan
  putusan --> devops[DevOps]
  devops --> rilis[Rilis hanya setelah pengguna setujui produksi]
```

## UI Engineer

Usulan desain sudah ada: `docs/DESIGN.md` dan `docs/mockup/index.html`. Menunggu tinjauan pengguna sebelum kode penuh.

Tujuan semula: `docs/DESIGN.md` dan mockup untuk seluruh layar FSD, supaya pengguna bisa meninjau tampilan sebelum kode penuh.

- Alur pengunjung, daftar akun, masuk, dan dasbor kreator.
- Keadaan isi, kosong, gagal validasi, gagal jaringan, dan dialog hapus.
- Naskah pesan mengikuti FSD. Jika diubah, catat ID pesannya.
- Isolasi: dasbor tidak menampilkan karya kreator lain.
- Tidak mengubah BRD, PRD, atau FSD.
- Tidak membangun backend, tidak menambah layanan berbayar, tidak menaruh rahasia.
- Tidak menganggap desain ini izin rilis.

Selesai bila tiap layar FSD punya rancangan untuk keadaan isi, kosong, dan gagal, path berkas disebut, dan pengguna masih perlu meninjau desain itu sebelum implementasi penuh.

## Software Engineer

Pengguna pada 2 Desember 2026 memilih bangun aplikasi dulu, bukan deploy.

Bangun perilaku FSD di folder proyek: akun kreator, isolasi data, karya, berkas, halaman publik. Tampilan mengikuti `docs/DESIGN.md` dan mockup. Tanpa admin platform, tanpa surel, tanpa layanan berbayar, tanpa deploy, tanpa push. Rahasia di luar repo.

## UI Engineer — implementasi

Setelah kerangka aplikasi ada, samakan antarmuka dengan `docs/DESIGN.md` dan `docs/mockup/`. Jangan mengubah aturan di FSD. Jangan deploy.

## Security Engineer

Belum mulai. Setelah ada yang bisa dijalankan, periksa isolasi antar kreator, unggah berkas, sandi, sesi, dan teks yang tidak dirender sebagai HTML.

## Code Reviewer dan QA

Belum mulai. Nanti jalankan UAT di FSD dengan data uji yang dibuat lewat UI. Jangan memakai data pribadi sungguhan.

## DevOps

Tidak ada tugas sebelum lulus keamanan, lulus QA, dan persetujuan rilis pengguna.

## Batas

- Jangan migrasi yang menghapus data tanpa persetujuan. Belum ada data.
- Jangan menambah layanan berbayar.
- Jangan menanam rahasia di repo atau obrolan.
- Jika implementasi dan pemeriksa buntu setelah 3 putaran, eskalasi ke pengguna.

## Belum bisa diuji

Seluruh UAT. Aplikasi belum ada. KPI di BRD menunggu aplikasi.
