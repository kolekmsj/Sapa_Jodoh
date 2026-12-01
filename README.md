# SapaJodoh - Aplikasi Dating APK (Chat, Call, VC, Live & Perjodohan Acak)

Proyek aplikasi Android berbasis **Capacitor + Firebase + Agora** yang siap dikompilasi otomatis menjadi file `.apk` melalui **GitHub Actions**.

## Fitur Utama
1. **Perjodohan Acak (Random Match):** Sistem antrean pencocokan otomatis & radar pencarian teman baru.
2. **Perkenalan & Saling Sapa:** Tombol *ice-breaker* sapaan cepat dan daftar pengguna online.
3. **Chat Real-time:** Ruang obrolan langsung yang tersinkronisasi dengan Firebase Firestore.
4. **Voice Call & Video Call (1-on-1):** Dukungan kamera & mikrofon langsung di Android WebView + Agora RTC SDK.
5. **Live Streaming:** Mode mulai siaran (*Host*) dan menonton live (*Audience*) lengkap dengan komentar & virtual gift.

## Cara Build APK di GitHub
1. Buat repository baru di GitHub, lalu unggah seluruh isi folder ini.
2. Buka tab **Actions** di repository GitHub Anda.
3. Jalankan workflow **Build APK SapaJodoh Dating**.
4. Setelah selesai, unduh file **`SapaJodoh-APK`** (di dalamnya berisi `SapaJodoh.apk`).

## Cara Menghubungkan ke Server Online Gratis (Firebase + Agora)
Secara default aplikasi berjalan dalam **Mode Demo Lokal** agar bisa langsung dites setelah APK terpasang. Untuk mengaktifkan koneksi antar-pengguna secara online:
1. Buat project gratis di [Firebase Console](https://console.firebase.google.com/) (aktifkan Firestore Database & Anonymous Auth).
2. Buat project gratis di [Agora Console](https://console.agora.io/) (gratis 10.000 menit/bulan) untuk mendapatkan `App ID`.
3. Buka file `www/config.js`, masukkan `firebaseConfig` dan `agoraConfig`, lalu ubah `USE_LIVE_BACKEND: true`.
4. Commit & push ke GitHub agar APK terbaru ter-build otomatis.
