# SapaJodoh - Aplikasi Dating APK (Chat, Call, VC, Live, Gift & Owner Monetization)

Proyek aplikasi Android berbasis **Capacitor + Firebase + Agora** yang siap dikompilasi otomatis menjadi file `.apk` melalui **GitHub Actions**.

## Skema Keuntungan Pemilik Aplikasi (Owner)
1. **Penjualan Paket Top Up Koin (Gross Revenue):** Pengguna membeli koin (misal 1 Koin = Rp 200) via QRIS/Transfer ke rekening Pemilik untuk mengirim gift.
2. **Komisi Bagi Hasil Gift (Platform Fee):** Setiap gift yang dikirim saat **Live Streaming, Video Call (VC), Voice Call, maupun Chat** otomatis dibagi sesuai persentase di **Panel Owner** (default: **40% Pemilik Aplikasi**, **60% Host/Penerima Gift**).
3. **Panel Admin Pemilik (`Tab Owner`):** Dilindungi PIN (default `123456`) untuk memantau omzet top up, profit bersih komisi gift, utang pencairan host, serta mengubah harga koin dan persentase komisi kapan saja.

## Cara Build APK di GitHub
1. Buat repository baru di GitHub, lalu unggah seluruh isi folder ini.
2. Buka tab **Actions** di repository GitHub Anda dan jalankan workflow **Build APK SapaJodoh Dating**.
3. Unduh artifact **`SapaJodoh-APK`** yang berisi `SapaJodoh.apk`.
