# AmanahKu — Backend

API Node.js + Express untuk aplikasi AmanahKu. Dokumentasi lengkap (fitur, akun demo, endpoint) ada di [`../README.md`](../README.md).

```bash
npm install
npm run dev      # http://localhost:4000/api  (auto-reload)
npm start        # tanpa auto-reload
npm run reset    # kosongkan database (hanya 4 akun demo yang tersisa)
```

- Butuh Node.js 18+.
- Data disimpan di `data/db.json`, dimulai **kosong**. Jika skema berubah, file lama otomatis dicadangkan.
- Salin `.env.example` menjadi `.env` untuk mengubah `PORT` atau `JWT_SECRET`.
- Kata sandi semua akun demo: `amanah123` (dibuat di `src/seed.js`).

- Data pribadi (telepon, domisili, doa) dienkripsi AES-256-GCM saat disimpan. Kunci: `DATA_KEY` di `.env`, atau otomatis di `data/.data-key` (simpan kunci ini).
- Kebijakan privasi dan retensi ada di `src/policy.js`; dasbor kedaulatan data di `src/routes/privasi.js`.
