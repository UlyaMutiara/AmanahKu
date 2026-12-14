# AmanahKu — Frontend

Aplikasi React Native + Expo + TypeScript (web, Android, iOS). Dokumentasi lengkap ada di [`../README.md`](../README.md).

```bash
npm install
npm run web        # http://localhost:8081  (jalankan backend lebih dulu)
npm start          # menu Expo: a = Android, i = iOS, w = web, atau scan QR dengan Expo Go
npm run typecheck  # periksa TypeScript
```

- Alamat backend terdeteksi otomatis. Untuk memaksa, salin `.env.example` menjadi `.env` lalu isi `EXPO_PUBLIC_API_URL`.
- Peringatan versi paket Expo: `npx expo install --fix`.
