# Portofolio

Aplikasi lokal untuk katalog karya banyak kreator. Perilaku mengikuti `docs/FSD.md`. Ini bukan rilis. Berkas container sudah ada; deploy ke server tidak dijalankan dari sini.

## Menjalankan

Dari folder ini:

```bash
npm install
npm test
npm start
```

Lalu buka http://127.0.0.1:4173

Secara lokal aplikasi mendengarkan `127.0.0.1`. Di dalam container, `HOST=0.0.0.0` agar jaringan Traefik bisa menjangkaunya. Port dari `PORT`, bawaan `4173`. Data ada di folder `data/` (basis data dan gambar), atau `DATA_DIR`. Folder itu tidak masuk git.

Perintah lain: `npm run typecheck` dan `npm run build`. Hasil build ada di `dist/`, dijalankan dengan `node dist/index.js`.
