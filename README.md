# AM Prem Magic Link

Portal independen buatan **Azkiw Prem** dengan tampilan biru responsif, tautan masuk melalui email, riwayat di perangkat, dan pengaturan tema. Portal ini tidak berafiliasi dengan Alight Motion. Tautan Alight Motion membuka situs resminya. Portal tidak mengaktifkan langganan atau memverifikasi pembelian Alight Motion.

Antarmuka menyediakan layar pemuatan, navigasi bawah pada ponsel, pilihan warna aksen, pengaturan animasi dan getaran, serta halaman Tentang. Riwayat dapat dihapus per aktivitas atau sekaligus. Referensi yang dapat disalin dan masa berlaku menunjukkan sesi portal Azkiw Prem.

Panduan Pulihkan akses Pro membuka petunjuk resmi Alight Motion untuk memulihkan langganan yang sudah dibeli. Portal tidak mengirim token pembelian ke layanan Alight Motion atau mengubah status langganan.

## Menjalankan secara lokal

Gunakan Node.js 20.19+ atau 22.12+.

```sh
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Tanpa konfigurasi email, mode uji lokal menyediakan tautan langsung di halaman. Mode ini hanya tersedia melalui server pengembangan pada alamat loopback dan tidak mengirim email.

## Deploy ke Vercel

Impor repositori sebagai proyek Vite. Build menggunakan `npm run build` dan hasilnya berada di `dist`. Folder `api` menyediakan fungsi server untuk permintaan tautan, verifikasi, sesi, dan keluar.

Atur variabel lingkungan berikut di pengaturan proyek Vercel sebelum deploy.

| Variabel | Isi |
| --- | --- |
| `APP_URL` | URL HTTPS publik portal, misalnya `https://proyek.vercel.app` |
| `MAGIC_LINK_SECRET` | Rahasia acak minimal 32 karakter |
| `RESEND_API_KEY` | API key Resend untuk pengiriman email |
| `EMAIL_FROM` | Alamat pengirim pada domain yang sudah diverifikasi di Resend |
| `UPSTASH_REDIS_REST_URL` | URL REST database Upstash Redis |
| `UPSTASH_REDIS_REST_TOKEN` | Token REST database tersebut |

Gunakan `.env.example` sebagai acuan. Jangan commit rahasia. Untuk domain khusus, perbarui `APP_URL` agar cocok dengan alamat yang dipakai pengunjung. Permintaan masuk ditolak jika konfigurasi produksi belum lengkap.

## Cara kerja dan privasi

- Tautan bertanda tangan berlaku 15 menit dan hanya dapat digunakan sekali. Redis menyimpan penanda pemakaian dan penghitung pembatasan permintaan.
- Sesi portal disimpan dalam cookie HttpOnly dengan masa berlaku tujuh hari. Cookie menggunakan Secure pada HTTPS.
- Riwayat permintaan dan masuk disimpan di penyimpanan lokal browser. Pengguna dapat menghapusnya dari halaman Riwayat.
- Email dikirim melalui Resend. Gunakan kebijakan privasi dan pengaturan layanan yang sesuai dengan pengguna portalmu.
- Portal tidak meminta kata sandi, token pembelian, atau tautan masuk Alight Motion.

## Pemeriksaan

```sh
npm test
npm run build
```

Pengujian mencakup tanda tangan dan kedaluwarsa token, penggunaan satu kali, sesi, serta keluar. Pengiriman email produksi perlu diuji setelah layanan dikonfigurasi.
