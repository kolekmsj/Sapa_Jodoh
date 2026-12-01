// =========================================================================
// KONFIGURASI BACKEND & MONETISASI PEMILIK APLIKASI (OWNER)
// =========================================================================
window.APP_CONFIG = {
  USE_LIVE_BACKEND: false,

  // Pengaturan Monetisasi Pemilik Aplikasi (Bisa diubah juga dari Panel Owner di APK)
  monetization: {
    ownerAdminPin: "123456",          // PIN masuk Panel Pemilik (Owner Dashboard)
    coinPriceRupiah: 200,             // 1 Koin = Rp 200 (Contoh: 100 Koin = Rp 20.000)
    ownerSharePercent: 40,            // Komisi Pemilik Aplikasi = 40% dari setiap Gift
    hostSharePercent: 60,             // Bagian Penerima Gift (Host/Talent) = 60%
    minWithdrawRupiah: 50000,         // Minimal penarikan saldo Host (Rp 50.000)
    ownerPaymentInfo: "QRIS / BCA 1234567890 a.n. Dony Fachrurozi",
    ownerWhatsapp: "6281234567890"    // Nomor WA Owner untuk konfirmasi Top Up / Withdraw
  },

  firebaseConfig: {
    apiKey: "ISI_FIREBASE_API_KEY",
    authDomain: "ISI_PROJECT_ID.firebaseapp.com",
    projectId: "ISI_PROJECT_ID",
    storageBucket: "ISI_PROJECT_ID.appspot.com",
    messagingSenderId: "ISI_SENDER_ID",
    appId: "ISI_FIREBASE_APP_ID"
  },

  agoraConfig: {
    appId: "ISI_AGORA_APP_ID",
    token: null
  }
};
