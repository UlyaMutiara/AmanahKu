# AmanahKu
 
Aplikasi **zakat, infak, dan sedekah** berbasis web dan mobile, dengan empat peran pengguna (Muzakki, Amil, Bendahara, Admin).
Seluruh halaman terhubung ke satu backend dan satu database, sehingga data di setiap peran selalu sinkron.
 
- **Frontend** — React Native + Expo + TypeScript (satu kode untuk web, Android, dan iOS)
- **Backend** — Node.js + Express, autentikasi JWT, data tersimpan di file JSON (tanpa database eksternal)
 
```
amanahku/
├── amanahku-backend/     API (Node.js + Express)
├── amanahku-frontend/    Aplikasi (React Native + Expo)
├── package.json          skrip bantu untuk menjalankan keduanya sekaligus
└── README.md
```
 
---
 
## 1. Fitur per peran
 
| Peran | Halaman yang dapat diakses |
|---|---|
| **Muzakki** (donatur) | Daftar, Login, **Beri Donasi**, **Data Saya**, **Riwayat Donasi**, **Privasi Data**, Landasan Syariah |
| **Amil** | Login, **Daftar Donasi** (verifikasi), **Penyaluran** (salurkan dana), Landasan Syariah |
| **Bendahara** | Login, **Laporan Agregat** (analitik + export PDF/Excel), Landasan Syariah |
| **Admin** | Login, **Log Audit**, **Pengguna**, Landasan Syariah |
 
Landasan Syariah dapat dibuka semua peran. Peran yang membuka halaman milik peran lain otomatis diarahkan ke halaman utamanya.
 
**Aturan utama**
- Donasi baru berstatus *Menunggu* sampai diverifikasi Amil. Hanya donasi **terverifikasi** yang masuk ke dana tersedia dan Laporan Agregat.
- Amil menyalurkan dana ke **tujuan/penerima** yang ditentukan sendiri (contoh: *Yayasan Bani Ismail*). Penyaluran **tidak boleh melebihi dana tersedia** per jenis dana (Zakat Maal, Zakat Fitrah, Infak, Sedekah).
- Akun yang dinonaktifkan Admin tidak dapat login.
- Seluruh aktivitas penting (login, donasi, verifikasi, penyaluran, export, perubahan pengguna) tercatat otomatis di **Log Audit**.
- Setiap akses petugas (Amil/Admin) ke data seorang Muzakki tercatat dan dapat dilihat oleh Muzakki tersebut di **Privasi Data**.
 
---
 
## Fitur privasi (Topik D: aplikasi privacy-first berbasis Digital Amanah)
 
Menu **Privasi Data** (khusus Muzakki) adalah dasbor kedaulatan data. Pemetaan terhadap spesifikasi teknis Topik D:
 
| Spesifikasi | Implementasi di AmanahKu | Lokasi kode |
|---|---|---|
| **Privacy by Design** | Data minimal saat daftar (nama, email, sandi; telepon dan domisili opsional), tanpa pelacak/analitik, Bendahara hanya melihat laporan agregat, sesi login privat per tab, email disamarkan di log audit. | seluruh sistem |
| **Persetujuan (consent)** | Kotak persetujuan **wajib** saat daftar (tombol Daftar nonaktif sebelum dicentang; server menolak tanpa `consent`). Persetujuan tercatat per versi kebijakan. | `DaftarScreen.tsx`, `routes/auth.js`, `routes/privasi.js` |
| **Kebijakan privasi dan retensi** | Dokumen kebijakan dibaca dari backend (`GET /api/kebijakan`) sehingga selalu sama dengan aturan yang berjalan. Retensi otomatis: riwayat akses dihapus setelah 12 bulan; donasi dianonimkan setelah 5 tahun. | `policy.js` |
| **Enkripsi end-to-end** | **Brankas Pribadi**: catatan dienkripsi di perangkat (AES-256-GCM, kunci dari frasa sandi lewat PBKDF2-SHA256 100.000 iterasi). Frasa dan kunci tidak pernah dikirim; server hanya menyimpan salt, iv, dan ciphertext. | `utils/e2ee.ts`, `components/Brankas.tsx`, `routes/privasi.js` |
| **Enkripsi data pribadi saat disimpan** | Telepon, domisili, dan doa dienkripsi AES-256-GCM sebelum masuk `db.json`. | `crypto.js` |
| **RBAC** | 4 peran dikunci di server (403 untuk peran lain) dan di tampilan. | `auth.js`, `navigation/` |
| **Hak akses** | Tabel "siapa yang mengakses data saya" (waktu, petugas, data, tujuan). | `PrivasiScreen.tsx`, `audit.js` |
| **Hak ekspor** | Unduh seluruh data pribadi sebagai file JSON. | `GET /api/privasi/ekspor` |
| **Hak hapus** | Hapus akun dan data pribadi (butuh kata sandi + ketik HAPUS). Catatan keuangan tetap disimpan secara **anonim** ("Hamba Allah") untuk pembukuan dan audit zakat. | `POST /api/privasi/hapus` |
 
**Landasan syariah dan maqashid** (juga tampil di halaman Privasi Data): amanah (QS. An-Nisa: 58; QS. Al-Anfal: 27), larangan *tajassus* (QS. Al-Hujurat: 12), serta Hifz al-Nafs dan Hifz al-'Irdh.
 
**Mengapa E2EE hanya pada Brankas, bukan pada data donasi?** Amil harus membaca dan memverifikasi donasi, sehingga data transaksi tidak mungkin end-to-end. Data itu dilindungi dengan enkripsi saat disimpan, pembatasan peran, dan pencatatan akses. Brankas dipakai untuk data yang memang tidak boleh dibaca siapa pun selain pemiliknya, misalnya catatan harta untuk menghitung zakat maal.
 
---
 
## 2. Persiapan
 
Yang perlu terpasang: **Node.js 18 atau lebih baru** (cek dengan `node -v`) dan **VS Code**. Unduh Node.js (versi LTS) di https://nodejs.org bila belum ada.
 
## 3. Menjalankan
 
Buka **dua terminal** di VS Code (menu Terminal → New Terminal).
 
**Terminal 1 — Backend**
```bash
cd amanahku-backend
npm install
npm run dev
```
API berjalan di `http://localhost:4000/api`. Tes cepat: buka `http://localhost:4000/api/health`.
 
**Terminal 2 — Frontend**
```bash
cd amanahku-frontend
npm install
npm run web
```
Aplikasi terbuka di `http://localhost:8081`. **Jalankan backend lebih dulu**, kalau tidak, halaman login akan menampilkan pesan gagal terhubung ke server.
 
> Alternatif satu perintah: di folder paling luar jalankan `npm install`, `npm run install:all`, lalu `npm run dev`.
 
**Setelah memperbarui kode:** jalankan `npm install` lagi di `amanahku-frontend` (ada pustaka baru: `expo-crypto`, `@noble/ciphers`, `@noble/hashes`). Data lama di `amanahku-backend/data/` tetap aman: koleksi baru ditambahkan otomatis dan telepon/domisili/doa lama dienkripsi saat backend dijalankan.
 
**Menjalankan di HP (Android/iOS):** di terminal frontend jalankan `npm start`, lalu scan QR dengan aplikasi **Expo Go**. Laptop dan HP harus berada di Wi-Fi yang sama. Alamat backend terdeteksi otomatis dari IP laptop.
 
---
 
## 4. Akun demo
 
Kata sandi semua akun: **`amanah123`**
 
| Peran | Email |
|---|---|
| Muzakki | `ahmad.fauzan@gmail.com` |
| Amil | `nadia.amil@amanah.id` |
| Bendahara | `ridwan.bendahara@amanah.id` |
| Admin | `faisal.admin@amanah.id` |
 
Database **mulai dari nol**: belum ada donasi, penyaluran, maupun log. Hanya empat akun di atas (satu per peran) agar Anda dapat masuk.
Akun dibuat di `amanahku-backend/src/seed.js`. Muzakki baru dapat mendaftar lewat halaman **Daftar**; Admin dapat menambah akun lain lewat menu **Pengguna**.
 
---
 
## 5. Mencoba sinkronisasi antarperan
 
Buka satu tab browser untuk tiap peran (login di web disimpan **per tab**, lihat bagian 6).
 
1. **Muzakki** → *Beri Donasi* → kirim donasi. Donasi muncul di *Riwayat Donasi* berstatus **Menunggu**.
2. **Amil** → *Daftar Donasi*: donasi itu muncul berstatus Menunggu → klik **Verifikasi**. Di tab Muzakki, status berubah menjadi **Terverifikasi**.
3. **Amil** → *Penyaluran*: dana yang terverifikasi muncul di kartu *Dana Tersedia untuk Disalurkan*. Klik **Salurkan Dana**, isi penerima (mis. *Yayasan Bani Ismail*), asnaf, sumber dana, dan nominal.
4. **Bendahara** → *Laporan Agregat*: total penerimaan, penyaluran, saldo, grafik, dan komposisi dana ikut berubah. *Export PDF/Excel* mengunduh file sungguhan (khusus web).
5. **Muzakki** → *Privasi Data*: lihat daftar Amil/Admin yang mengakses data Anda (langkah 2 dan 5 muncul di sini), setujui kebijakan privasi, aktifkan **Brankas** dan simpan catatan terenkripsi, unduh data (JSON), atau hapus akun.
6. **Admin** → *Log Audit*: seluruh langkah di atas tercatat. *Pengguna*: nonaktifkan sebuah akun, maka akun itu tidak bisa login lagi.
 
---
 
## 6. Catatan login (per tab)
 
Di web, sesi login disimpan **per tab browser**. Anda dapat membuka beberapa tab (atau menyalin URL ke tab baru) dan login sebagai peran yang berbeda di tiap tab. Tab baru selalu mulai dari halaman login.
 
Jika **Ingat saya** dicentang, login juga disimpan permanen: setelah browser ditutup atau saat membuka tab baru, aplikasi langsung masuk dengan akun tersebut. Klik **Keluar** untuk berganti akun.
 
Kode terkait: `amanahku-frontend/src/utils/sessionStore.ts` dan `amanahku-frontend/src/hooks/useAuth.tsx`.
 
---
 
## 7. Struktur kode
 
**Backend** (`amanahku-backend/src`)
 
| File | Fungsi |
|---|---|
| `server.js` | titik masuk Express, pendaftaran route |
| `db.js` | penyimpanan data (memori + file `data/db.json`) |
| `seed.js` | data awal (kosong + 4 akun demo) dan nomor skema |
| `auth.js` | JWT dan pembatasan akses per peran |
| `audit.js` | pencatatan Log Audit |
| `report.js` | perhitungan Laporan Agregat per kuartal |
| `util.js` | helper (paginasi, tanggal WIB, konstanta) |
| `crypto.js` | enkripsi data pribadi saat disimpan (AES-256-GCM) |
| `policy.js` | teks kebijakan privasi dan aturan retensi |
| `routes/` | `auth`, `profil`, `donasi`, `penyaluran`, `laporan`, `admin`, `privasi` |
 
**Frontend** (`amanahku-frontend/src`)
 
| Folder | Isi |
|---|---|
| `screens/` | 12 layar: Login, Daftar, Beri Donasi, Data Saya, Riwayat Donasi, Privasi Data, Daftar Donasi, Penyaluran, Laporan Agregat, Log Audit, Pengguna, Landasan Syariah |
| `components/` | `ui.tsx` (komponen dasar), `AppShell` (sidebar + topbar), `DataTable`, `Charts`, `AuthLayout`, `Banner`, `Brankas` (E2EE), `KebijakanModal` |
| `navigation/` | pembagian layar per peran |
| `services/` | pemanggilan API per fitur |
| `api/` | klien HTTP (token, penanganan error, unduh file) |
| `hooks/` | `useAuth`, `useAsync`, `useBreakpoint` |
| `constants/`, `types/`, `utils/`, `config/` | tema, daftar peran dan menu, tipe TypeScript, format tanggal/rupiah, `e2ee.ts` (kriptografi), `sessionStore.ts`, alamat API |
| `assets/images/` | ikon, logo, gambar hero dan banner masjid, avatar |
 
Tampilan menyesuaikan lebar layar: **layar lebar** memakai sidebar dan tabel, **layar HP** memakai tab bawah dan kartu.
 
---
 
## 8. Endpoint API
 
Semua di bawah `/api`. Selain login/daftar, wajib header `Authorization: Bearer <token>`.
 
| Area | Endpoint | Peran |
|---|---|---|
| Sistem | `GET /health` | publik |
| Auth | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` | publik / semua |
| Profil | `GET /profil`, `PUT /profil`, `PUT /profil/password` | muzakki |
| Kebijakan | `GET /kebijakan` | publik |
| Privasi | `GET /privasi/ringkasan`, `GET /privasi/akses`, `POST /privasi/persetujuan`, `GET /privasi/ekspor`, `POST /privasi/hapus` | muzakki |
| Brankas E2EE | `GET/POST/DELETE /privasi/brankas`, `POST /privasi/brankas/catatan`, `DELETE /privasi/brankas/catatan/:id` | muzakki |
| Donasi | `POST /donasi`, `GET /donasi/saya`, `GET /donasi/saya/:id` | muzakki |
| | `GET /donasi`, `GET /donasi/ringkasan`, `GET /donasi/:id`, `POST /donasi/:id/verifikasi` | amil |
| Penyaluran | `GET /penyaluran`, `GET /penyaluran/ringkasan`, `POST /penyaluran`, `POST /penyaluran/:id/selesai` | amil |
| Laporan | `GET /laporan/opsi`, `GET /laporan/agregat`, `GET /laporan/export?format=pdf\|csv` | bendahara |
| Admin | `GET /admin/log`, `GET /admin/log/ringkasan` | admin |
| | `GET /admin/pengguna`, `GET /admin/pengguna/:id`, `POST /admin/pengguna`, `PATCH /admin/pengguna/:id` | admin |
 
---
 
## 9. Konfigurasi (opsional)
 
Nilai bawaan sudah cukup untuk dijalankan di komputer sendiri.
 
- **Backend** — salin `amanahku-backend/.env.example` menjadi `.env`: `PORT` (bawaan 4000), `JWT_SECRET` (ganti dengan rahasia sendiri), dan `DATA_KEY` (kunci enkripsi data pribadi, 32 byte hex/base64; bila kosong dibuat otomatis di `data/.data-key`). **Simpan kunci ini**: tanpa kunci, telepon/domisili/doa yang terenkripsi tidak dapat dibaca.
- **Frontend** — salin `amanahku-frontend/.env.example` menjadi `.env`: `EXPO_PUBLIC_API_URL` bila alamat backend perlu dipaksa (mis. `http://192.168.1.10:4000/api`).
 
## 10. Mengosongkan data
 
Hentikan backend, lalu di `amanahku-backend` jalankan:
```bash
npm run reset
```
Atau hapus folder `amanahku-backend/data/`. Jika skema data berubah, backend otomatis mencadangkan file lama (`data/db.lama-….json`) dan membuat database baru yang kosong.
 
---
 
## 11. Pemecahan masalah
 
| Gejala | Penyebab dan solusi |
|---|---|
| "Tidak dapat terhubung ke server" | Backend belum berjalan. Jalankan `npm run dev` di `amanahku-backend`. |
| Port 4000 atau 8081 sudah dipakai | Tutup program yang memakainya, atau ubah `PORT` di `.env` backend. |
| Langsung masuk ke halaman peran tertentu | Ada sesi dari "Ingat saya". Klik **Keluar**, atau tekan `Ctrl + F5`. |
| Di HP tidak bisa login | Pastikan HP dan laptop satu Wi-Fi, lalu isi `EXPO_PUBLIC_API_URL` dengan IP laptop. |
| Peringatan versi paket Expo | Jalankan `npx expo install --fix` di `amanahku-frontend`. |
| Perlu memeriksa TypeScript | Jalankan `npm run typecheck` di `amanahku-frontend`. |
| Export PDF/Excel tidak mengunduh di HP | Fitur unduh file hanya tersedia di versi web. (Ekspor data di Privasi Data memakai menu Bagikan di HP.) |
| Lupa frasa sandi Brankas | Tidak dapat dipulihkan (by design). Pakai *Hapus brankas* lalu buat brankas baru. |
| Akun tidak bisa dihapus | Masih ada donasi berstatus Menunggu. Tunggu hingga diverifikasi Amil. |
 
## 12. Catatan dan batasan
 
- Penyimpanan berbasis file JSON ditujukan untuk pengembangan dan demo. Untuk produksi, ganti dengan database sungguhan dan atur `JWT_SECRET`.
- Enkripsi end-to-end berlaku untuk **Brankas Pribadi**; data transaksi memakai enkripsi saat disimpan karena harus dibaca Amil. Kunci brankas diturunkan dengan PBKDF2 (100.000 iterasi, parameter tersimpan di server sehingga dapat dinaikkan); untuk produksi disarankan ≥ 600.000 iterasi atau Argon2.
- Koneksi ke server belum memakai HTTPS di komputer lokal; untuk produksi wajib memakai TLS. Belum ada pembatasan percobaan login (*rate limiting*).
- Donasi **dicatat tanpa terhubung ke payment gateway**. Metode pembayaran (Virtual Account, Transfer Bank, QRIS) saat ini berupa pilihan data.
- Tombol *Lupa kata sandi?* hanya menampilkan pesan agar menghubungi administrator.
- Tampilan sudah diuji di browser. Versi Android dan iOS belum diuji pada perangkat nyata.
- Gambar hero, banner, dan logo adalah aset buatan sendiri (SVG + PNG di `src/assets/images`) dan dapat diganti dengan aset asli dari Figma menggunakan nama file yang sama.
 