// State Profil User
let myProfile = JSON.parse(localStorage.getItem("sapajodoh_profile")) || {
  uid: "user_" + Math.floor(Math.random() * 100000),
  name: "Dony",
  bio: "Surabaya • Cari teman ngobrol",
  gender: "Pria",
  coins: 500,
  receivedDiamonds: 120
};

if (typeof myProfile.coins !== "number") myProfile.coins = 500;
if (typeof myProfile.receivedDiamonds !== "number") myProfile.receivedDiamonds = 120;

// State Aturan & Keuangan Pemilik Aplikasi (Owner)
const defaultMonetization = (window.APP_CONFIG && window.APP_CONFIG.monetization) || {
  ownerAdminPin: "123456",
  coinPriceRupiah: 200,
  ownerSharePercent: 40,
  hostSharePercent: 60,
  minWithdrawRupiah: 50000,
  ownerPaymentInfo: "QRIS / BCA 1234567890 a.n. Dony Fachrurozi",
  ownerWhatsapp: "6281234567890"
};

let ownerSettings = JSON.parse(localStorage.getItem("sapajodoh_owner_settings")) || defaultMonetization;

let ownerLedger = JSON.parse(localStorage.getItem("sapajodoh_owner_ledger")) || {
  grossTopUpRupiah: 100000,     // Contoh omzet awal dari 500 koin
  totalGiftCoins: 0,
  ownerProfitRupiah: 0,
  hostPayableRupiah: 14400,
  requests: []
};

let ownerUnlocked = false;

const giftCatalog = [
  { id: "rose", emoji: "🌹", name: "Mawar Merah", price: 10 },
  { id: "coffee", emoji: "☕", name: "Kopi Hangat", price: 25 },
  { id: "love", emoji: "💖", name: "Hati Berkilau", price: 50 },
  { id: "teddy", emoji: "🧸", name: "Boneka Teddy", price: 100 },
  { id: "ring", emoji: "💍", name: "Cincin Janji", price: 200 },
  { id: "crown", emoji: "👑", name: "Mahkota Ratu", price: 350 },
  { id: "sportcar", emoji: "🏎️", name: "Mobil Sport", price: 500 },
  { id: "castle", emoji: "🏰", name: "Istana Cinta", price: 1000 }
];

const topUpPackages = [
  { coins: 50, bonus: 0, label: "Paket Pemula" },
  { coins: 150, bonus: 15, label: "Paket Populer" },
  { coins: 500, bonus: 75, label: "Paket Sultan" },
  { coins: 1500, bonus: 300, label: "Paket VIP" }
];

const demoUsers = [
  { uid: "u1", name: "Nadia, 24", avatar: "👩", bio: "Surabaya • Suka kopi & musik akustik", room: "room_nadia" },
  { uid: "u2", name: "Clara, 23", avatar: "👩‍🦰", bio: "Sidoarjo • Hobi traveling & kuliner", room: "room_clara" },
  { uid: "u3", name: "Rani, 25", avatar: "🧕", bio: "Malang • Santai & ramah diajak ngobrol", room: "room_rani" },
  { uid: "u4", name: "Siska, 22", avatar: "👱‍♀️", bio: "Gresik • Suka film & live streaming", room: "room_siska" }
];

const demoLiveRooms = [
  { id: "live_1", host: "Nadia ✨", title: "Ngobrol Santai Malam Ini", viewers: 128, avatar: "👩" },
  { id: "live_2", host: "Clara 🎶", title: "Request Lagu & Saling Sapa", viewers: 84, avatar: "👩‍🦰" },
  { id: "live_3", host: "Rani ☕", title: "Curhat & Cari Teman Baru", viewers: 63, avatar: "🧕" },
  { id: "live_4", host: "Siska 🎮", title: "Tanya Jawab Random", viewers: 49, avatar: "👱‍♀️" }
];

let currentPartner = demoUsers[0];
let activeSessionTarget = { name: "Nadia, 24", avatar: "👩", mode: "chat", room: "room_nadia" };
let giftDrawerContext = "chat";
let sessionGiftTotal = 0;

let chatHistory = JSON.parse(localStorage.getItem("sapajodoh_chats")) || {
  u1: [
    { sender: "them", text: "Hai! Salam kenal ya 👋 Lagi di kota mana?", time: "08:30" }
  ]
};

let giftHistory = JSON.parse(localStorage.getItem("sapajodoh_gifts")) || [];

let db = null;
let agoraClient = null;
let localMediaStream = null;
let callTimerInterval = null;
let callSeconds = 0;
let micEnabled = true;
let camEnabled = true;

function formatRp(num) {
  return "Rp " + Math.round(num).toLocaleString("id-ID");
}

// Inisialisasi Awal
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("my-name").value = myProfile.name;
  document.getElementById("my-bio").value = myProfile.bio;
  document.getElementById("my-gender").value = myProfile.gender;

  updateCoinUI();
  renderGiftCatalog();
  renderTopUpPackages();
  renderGiftHistory();
  updateOwnerUI();

  if (window.APP_CONFIG && window.APP_CONFIG.USE_LIVE_BACKEND) {
    initLiveFirebase();
  } else {
    document.getElementById("backend-badge").textContent = "Demo Lokal";
  }

  renderOnlineUsers();
  renderLiveRooms();
  selectPartner(demoUsers[0], false);
});

function initLiveFirebase() {
  try {
    firebase.initializeApp(window.APP_CONFIG.firebaseConfig);
    db = firebase.firestore();
    firebase.auth().signInAnonymously().then((cred) => {
      myProfile.uid = cred.user.uid;
      document.getElementById("backend-badge").textContent = "🟢 Online";
      document.getElementById("backend-badge").style.color = "#10b981";
    });
  } catch (err) {
    console.error("Firebase init error:", err);
  }
}

// =========================================================================
// TOP UP KOIN, BAGI HASIL PEMILIK (OWNER) & WITHDRAW HOST
// =========================================================================
function updateCoinUI() {
  const hostShareRatio = (100 - ownerSettings.ownerSharePercent) / 100;
  const hostRupiahVal = myProfile.receivedDiamonds * ownerSettings.coinPriceRupiah * hostShareRatio;

  document.getElementById("coin-balance-badge").textContent = `🪙 ${myProfile.coins} Koin`;
  document.getElementById("profile-coin-display").textContent = `🪙 ${myProfile.coins} Koin`;
  document.getElementById("drawer-coin-balance").textContent = `🪙 ${myProfile.coins}`;
  document.getElementById("profile-gift-received").textContent =
    `💎 ${myProfile.receivedDiamonds} Diamond (${formatRp(hostRupiahVal)})`;
}

function renderTopUpPackages() {
  const grid = document.getElementById("topup-packages-grid");
  document.getElementById("topup-payment-dest").textContent = ownerSettings.ownerPaymentInfo;

  grid.innerHTML = topUpPackages.map((pkg, idx) => {
    const rupiah = pkg.coins * ownerSettings.coinPriceRupiah;
    return `
      <div class="topup-card" onclick="buyCoinPackage(${idx})">
        <div style="font-size: 0.72rem; color: #f472b6; font-weight: 700;">${pkg.label}</div>
        <div style="font-size: 1.15rem; font-weight: 800; margin: 4px 0;">🪙 ${pkg.coins} Koin</div>
        ${pkg.bonus > 0 ? `<div style="font-size: 0.7rem; color: #10b981;">+ Bonus ${pkg.bonus} Koin</div>` : `<div style="font-size: 0.7rem; color: transparent;">-</div>`}
        <div style="margin-top: 6px; font-weight: 800; color: #fbbf24;">${formatRp(rupiah)}</div>
      </div>
    `;
  }).join("");
}

function openTopUpSheet() {
  closeGiftDrawer();
  renderTopUpPackages();
  document.getElementById("topup-sheet").classList.add("open");
}

function closeTopUpSheet() {
  document.getElementById("topup-sheet").classList.remove("open");
}

function buyCoinPackage(idx) {
  const pkg = topUpPackages[idx];
  if (!pkg) return;

  const totalCoins = pkg.coins + pkg.bonus;
  const rupiahPaid = pkg.coins * ownerSettings.coinPriceRupiah;

  // Tambah koin user & catat omzet pembelian ke kas Pemilik (Owner)
  myProfile.coins += totalCoins;
  localStorage.setItem("sapajodoh_profile", JSON.stringify(myProfile));

  ownerLedger.grossTopUpRupiah += rupiahPaid;
  ownerLedger.requests.unshift({
    type: "TOPUP",
    user: myProfile.name,
    detail: `Beli ${totalCoins} Koin`,
    amountRp: rupiahPaid,
    status: "Lunas (Otomatis)",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  localStorage.setItem("sapajodoh_owner_ledger", JSON.stringify(ownerLedger));

  updateCoinUI();
  updateOwnerUI();
  closeTopUpSheet();

  triggerGiftBanner(
    "🪙",
    `Top Up ${totalCoins} Koin Berhasil!`,
    `Pembayaran ${formatRp(rupiahPaid)} masuk ke kas Pemilik`
  );
}

function requestHostWithdraw() {
  const hostShareRatio = (100 - ownerSettings.ownerSharePercent) / 100;
  const hostRupiahVal = Math.round(myProfile.receivedDiamonds * ownerSettings.coinPriceRupiah * hostShareRatio);

  if (hostRupiahVal < ownerSettings.minWithdrawRupiah) {
    alert(`Minimal pencairan dana adalah ${formatRp(ownerSettings.minWithdrawRupiah)}. Saldo kamu saat ini ${formatRp(hostRupiahVal)}.`);
    return;
  }

  const rek = prompt("Masukkan Nomor Rekening / E-Wallet (DANA/OVO/GoPay/Bank) untuk pencairan:");
  if (!rek) return;

  ownerLedger.requests.unshift({
    type: "WITHDRAW",
    user: myProfile.name,
    detail: `Tarik ${myProfile.receivedDiamonds} Diamond ke ${rek}`,
    amountRp: hostRupiahVal,
    status: "Menunggu Transfer Owner",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  myProfile.receivedDiamonds = 0;

  localStorage.setItem("sapajodoh_profile", JSON.stringify(myProfile));
  localStorage.setItem("sapajodoh_owner_ledger", JSON.stringify(ownerLedger));
  updateCoinUI();
  updateOwnerUI();
  alert("Permintaan pencairan berhasil dikirim ke Panel Pemilik (Owner)!");
}

// =========================================================================
// PANEL PEMILIK APLIKASI (OWNER DASHBOARD)
// =========================================================================
function unlockOwnerPanel() {
  const inputPin = document.getElementById("owner-pin-input").value.trim();
  if (inputPin === ownerSettings.ownerAdminPin) {
    ownerUnlocked = true;
    document.getElementById("owner-lock-box").style.display = "none";
    document.getElementById("owner-dashboard-content").style.display = "block";
    updateOwnerUI();
  } else {
    alert("PIN Pemilik salah! (Default awal: 123456)");
  }
}

function lockOwnerPanel() {
  ownerUnlocked = false;
  document.getElementById("owner-pin-input").value = "";
  document.getElementById("owner-lock-box").style.display = "block";
  document.getElementById("owner-dashboard-content").style.display = "none";
}

function updateOwnerUI() {
  document.getElementById("owner-gross-revenue").textContent = formatRp(ownerLedger.grossTopUpRupiah);
  document.getElementById("owner-net-profit").textContent = formatRp(ownerLedger.ownerProfitRupiah);
  document.getElementById("owner-host-payable").textContent = formatRp(ownerLedger.hostPayableRupiah);
  document.getElementById("owner-total-gift-coins").textContent = `${ownerLedger.totalGiftCoins} Koin`;

  document.getElementById("cfg-coin-price").value = ownerSettings.coinPriceRupiah;
  document.getElementById("cfg-owner-share").value = ownerSettings.ownerSharePercent;
  document.getElementById("cfg-payment-info").value = ownerSettings.ownerPaymentInfo;
  document.getElementById("cfg-owner-pin").value = ownerSettings.ownerAdminPin;
  document.getElementById("cfg-share-preview").textContent =
    `Skema saat ini: Pemilik ${ownerSettings.ownerSharePercent}% • Host/Penerima Gift ${100 - ownerSettings.ownerSharePercent}%`;

  const reqList = document.getElementById("owner-requests-list");
  if (!ownerLedger.requests.length) {
    reqList.innerHTML = "Belum ada permintaan transaksi.";
    return;
  }
  reqList.innerHTML = ownerLedger.requests.slice(0, 12).map(r => `
    <div style="background:var(--bg-input); padding:9px 11px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <span style="font-weight:700; color:${r.type === 'TOPUP' ? '#10b981' : '#38bdf8'};">[${r.type}]</span>
        <b>${r.user}</b> • ${r.detail}
        <div style="font-size:0.7rem; color:#94a3b8;">${r.status} • ${r.time}</div>
      </div>
      <div style="font-weight:800; color:#fbbf24;">${formatRp(r.amountRp)}</div>
    </div>
  `).join("");
}

function saveOwnerSettings() {
  const price = parseInt(document.getElementById("cfg-coin-price").value, 10) || 200;
  const share = Math.min(90, Math.max(10, parseInt(document.getElementById("cfg-owner-share").value, 10) || 40));
  const payInfo = document.getElementById("cfg-payment-info").value.trim() || ownerSettings.ownerPaymentInfo;
  const newPin = document.getElementById("cfg-owner-pin").value.trim() || "123456";

  ownerSettings.coinPriceRupiah = price;
  ownerSettings.ownerSharePercent = share;
  ownerSettings.hostSharePercent = 100 - share;
  ownerSettings.ownerPaymentInfo = payInfo;
  ownerSettings.ownerAdminPin = newPin;

  localStorage.setItem("sapajodoh_owner_settings", JSON.stringify(ownerSettings));
  updateOwnerUI();
  updateCoinUI();
  alert("Aturan bisnis & persentase keuntungan Pemilik berhasil disimpan!");
}

// =========================================================================
// VIRTUAL GIFT (LIVE, VC, CALLING & CHAT) DENGAN AUTO REVENUE SPLIT
// =========================================================================
function renderGiftCatalog() {
  const grid = document.getElementById("gift-catalog-grid");
  grid.innerHTML = giftCatalog.map(g => `
    <div class="gift-item" onclick="sendGiftItem('${g.id}')">
      <span class="gift-emoji">${g.emoji}</span>
      <div class="gift-name">${g.name}</div>
      <div class="gift-price">🪙 ${g.price}</div>
    </div>
  `).join("");
}

function openGiftDrawer(context) {
  closeTopUpSheet();
  giftDrawerContext = context;
  const targetName = context === "session" ? activeSessionTarget.name : currentPartner.name;
  const modeLabel = context === "session"
    ? (activeSessionTarget.mode.startsWith("live") ? "Host Live" : (activeSessionTarget.mode === "video" ? "Video Call" : "Voice Call"))
    : "Chat";
  document.getElementById("gift-target-label").textContent = `Untuk: ${targetName} (${modeLabel})`;
  updateCoinUI();
  document.getElementById("gift-drawer").classList.add("open");
}

function closeGiftDrawer() {
  document.getElementById("gift-drawer").classList.remove("open");
}

function sendGiftItem(giftId) {
  const gift = giftCatalog.find(g => g.id === giftId);
  if (!gift) return;

  if (myProfile.coins < gift.price) {
    closeGiftDrawer();
    openTopUpSheet();
    return;
  }

  // 1. Potong koin pengirim
  myProfile.coins -= gift.price;
  localStorage.setItem("sapajodoh_profile", JSON.stringify(myProfile));

  // 2. Hitung Bagi Hasil Otomatis (Komisi Pemilik vs Bagian Host)
  const grossRupiah = gift.price * ownerSettings.coinPriceRupiah;
  const ownerCutRupiah = grossRupiah * (ownerSettings.ownerSharePercent / 100);
  const hostCutRupiah = grossRupiah - ownerCutRupiah;

  ownerLedger.totalGiftCoins += gift.price;
  ownerLedger.ownerProfitRupiah += ownerCutRupiah;
  ownerLedger.hostPayableRupiah += hostCutRupiah;
  localStorage.setItem("sapajodoh_owner_ledger", JSON.stringify(ownerLedger));

  updateCoinUI();
  updateOwnerUI();

  const isSession = giftDrawerContext === "session";
  const recipientName = isSession ? activeSessionTarget.name : currentPartner.name;
  const contextText = isSession
    ? (activeSessionTarget.mode.startsWith("live") ? "Live Streaming" : (activeSessionTarget.mode === "video" ? "Video Call (VC)" : "Voice Call"))
    : "Chat";

  closeGiftDrawer();
  triggerGiftBanner(
    gift.emoji,
    `${myProfile.name} mengirim ${gift.name}!`,
    `Untuk ${recipientName} di ${contextText} (🪙 ${gift.price})`
  );

  // Simpan riwayat gift
  const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  giftHistory.unshift({
    emoji: gift.emoji,
    name: gift.name,
    price: gift.price,
    ownerCutRp: ownerCutRupiah,
    to: recipientName,
    context: contextText,
    time: nowStr
  });
  localStorage.setItem("sapajodoh_gifts", JSON.stringify(giftHistory));
  renderGiftHistory();

  if (isSession) {
    sessionGiftTotal += gift.price;
    document.getElementById("overlay-gift-counter").textContent = `🎁 ${sessionGiftTotal} Koin`;
    const feedList = document.getElementById("session-comments-list");
    feedList.innerHTML += `
      <div style="background: rgba(245,158,11,0.28); border: 1px solid rgba(251,191,36,0.5); padding: 6px 10px; border-radius: 10px; color: #fde68a;">
        ${gift.emoji} <b>${myProfile.name}</b> mengirim <b>${gift.name}</b> ke ${recipientName}!
      </div>
    `;
    feedList.scrollTop = feedList.scrollHeight;
  }

  if (!chatHistory[currentPartner.uid]) chatHistory[currentPartner.uid] = [];
  chatHistory[currentPartner.uid].push({
    sender: "me",
    isGift: true,
    text: `${gift.emoji} Mengirim Gift ${gift.name} (${gift.price} Koin) saat ${contextText}`,
    time: nowStr
  });
  localStorage.setItem("sapajodoh_chats", JSON.stringify(chatHistory));
  renderMessages();

  if (db) {
    const roomId = isSession ? activeSessionTarget.room : (currentPartner.room || "global_gifts");
    db.collection("rooms").doc(roomId).collection("gifts").add({
      fromUid: myProfile.uid,
      fromName: myProfile.name,
      toName: recipientName,
      giftId: gift.id,
      giftName: gift.name,
      emoji: gift.emoji,
      coins: gift.price,
      ownerProfitRp: ownerCutRupiah,
      hostShareRp: hostCutRupiah,
      context: contextText,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } else {
    setTimeout(() => {
      const thanksMsg = `Makasih banyak ${gift.emoji} ${gift.name}-nya ya ${myProfile.name}! Baik banget deh 🥰`;
      if (isSession) {
        const feedList = document.getElementById("session-comments-list");
        feedList.innerHTML += `<div style="color:#f472b6;">💬 <b>${recipientName}:</b> ${thanksMsg}</div>`;
        feedList.scrollTop = feedList.scrollHeight;
      }
      chatHistory[currentPartner.uid].push({
        sender: "them",
        text: thanksMsg,
        time: new Date().toTimeString().slice(0, 5)
      });
      localStorage.setItem("sapajodoh_chats", JSON.stringify(chatHistory));
      renderMessages();
    }, 1200);
  }
}

function triggerGiftBanner(emoji, title, subtitle) {
  const stage = document.getElementById("gift-animation-stage");
  const card = document.createElement("div");
  card.className = "gift-pop-card";
  card.innerHTML = `
    <div style="font-size: 3.2rem; line-height: 1.1; margin-bottom: 6px;">${emoji}</div>
    <div style="font-weight: 800; font-size: 1rem; color: #fff;">${title}</div>
    <div style="font-size: 0.78rem; color: #fef3c7; margin-top: 2px;">${subtitle}</div>
  `;
  stage.appendChild(card);
  setTimeout(() => card.remove(), 2500);
}

function renderGiftHistory() {
  const list = document.getElementById("gift-history-list");
  if (!giftHistory.length) {
    list.innerHTML = "Belum ada transaksi gift.";
    return;
  }
  list.innerHTML = giftHistory.slice(0, 10).map(item => `
    <div style="display:flex; justify-content:space-between; background:var(--bg-input); padding:8px 10px; border-radius:10px;">
      <span>${item.emoji} <b>${item.name}</b> → ${item.to} (${item.context})</span>
      <span style="color:#fbbf24; font-weight:700;">-${item.price} 🪙</span>
    </div>
  `).join("");
}

// =========================================================================
// NAVIGASI & PROFIL
// =========================================================================
function switchTab(tabName) {
  closeGiftDrawer();
  closeTopUpSheet();
  document.querySelectorAll(".tab-section").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));

  document.getElementById("tab-" + tabName).classList.add("active");
  const navBtn = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
  if (navBtn) navBtn.classList.add("active");
}

function saveProfile() {
  myProfile.name = document.getElementById("my-name").value.trim() || "User";
  myProfile.bio = document.getElementById("my-bio").value.trim() || "Siap kenalan";
  myProfile.gender = document.getElementById("my-gender").value;
  localStorage.setItem("sapajodoh_profile", JSON.stringify(myProfile));
  alert("Profil berhasil disimpan!");
}

// =========================================================================
// PERJODOHAN ACAK & SALING SAPA
// =========================================================================
function renderOnlineUsers() {
  const list = document.getElementById("online-users-list");
  list.innerHTML = demoUsers.map(u => `
    <div style="display:flex; align-items:center; justify-content:space-between; background:var(--bg-input); padding:10px 12px; border-radius:14px;">
      <div style="display:flex; align-items:center; gap:10px;">
        <div class="avatar" style="width:40px; height:40px;">${u.avatar}</div>
        <div>
          <div style="font-weight:700; font-size:0.9rem;">${u.name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${u.bio}</div>
        </div>
      </div>
      <div style="display:flex; gap:6px;">
        <button class="btn btn-gold btn-sm" style="width:auto;" onclick="quickGiftUser('${u.uid}')">🎁</button>
        <button class="btn btn-primary btn-sm" style="width:auto;" onclick="greetUser('${u.uid}')">👋 Sapa</button>
      </div>
    </div>
  `).join("");
}

function quickGiftUser(uid) {
  const user = demoUsers.find(u => u.uid === uid);
  if (!user) return;
  selectPartner(user, false);
  openGiftDrawer("chat");
}

function greetUser(uid) {
  const user = demoUsers.find(u => u.uid === uid);
  if (!user) return;
  selectPartner(user, true);
  sendQuickGreeting(`Halo ${user.name.split(",")[0]}! Salam kenal dari ${myProfile.name} 👋`);
}

function startRandomMatch() {
  const radar = document.getElementById("radar-icon");
  const title = document.getElementById("match-status-title");
  const desc = document.getElementById("match-status-desc");
  const btn = document.getElementById("btn-find-match");

  radar.classList.add("searching");
  title.textContent = "Mencari Pasangan Cocok...";
  desc.textContent = "Memindai pengguna yang sedang online di sekitar...";
  btn.disabled = true;
  btn.textContent = "⏳ Sedang Mencocokkan...";

  if (db) {
    const queueRef = db.collection("match_queue");
    queueRef.where("status", "==", "waiting").limit(1).get().then(snap => {
      if (!snap.empty) {
        const doc = snap.docs[0];
        const partnerData = doc.data();
        if (partnerData.uid !== myProfile.uid) {
          const roomId = "match_" + doc.id;
          doc.ref.update({ status: "matched", roomId, partnerName: myProfile.name });
          finishMatch({
            uid: partnerData.uid,
            name: partnerData.name,
            avatar: "💖",
            bio: partnerData.bio || "Terhubung via Perjodohan Acak",
            room: roomId
          });
          return;
        }
      }
      queueRef.add({
        uid: myProfile.uid,
        name: myProfile.name,
        bio: myProfile.bio,
        status: "waiting",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });
  }

  setTimeout(() => {
    const randomPick = demoUsers[Math.floor(Math.random() * demoUsers.length)];
    finishMatch(randomPick);
  }, 1600);
}

function finishMatch(partner) {
  const radar = document.getElementById("radar-icon");
  const title = document.getElementById("match-status-title");
  const desc = document.getElementById("match-status-desc");
  const btn = document.getElementById("btn-find-match");

  radar.classList.remove("searching");
  title.textContent = "🎉 Yeay! Kamu Dapat Match!";
  desc.textContent = "Segera kirim sapaan atau gift pertama sebelum dia pergi.";
  btn.disabled = false;
  btn.textContent = "🔄 Cari Pasangan Lain";

  selectPartner(partner, false);
  const card = document.getElementById("matched-profile-card");
  document.getElementById("match-avatar").textContent = partner.avatar;
  document.getElementById("match-name").textContent = partner.name;
  document.getElementById("match-bio").textContent = partner.bio;
  card.style.display = "block";
}

function selectPartner(partner, goToChat) {
  currentPartner = partner;
  document.getElementById("chat-partner-avatar").textContent = partner.avatar;
  document.getElementById("chat-partner-name").textContent = partner.name;
  renderMessages();
  if (goToChat) switchTab("chat");
}

function sendQuickGreeting(text) {
  switchTab("chat");
  document.getElementById("chat-input").value = text;
  sendMessage();
}

// =========================================================================
// CHAT REAL-TIME
// =========================================================================
function renderMessages() {
  const container = document.getElementById("chat-messages");
  const msgs = chatHistory[currentPartner.uid] || [];
  container.innerHTML = msgs.map(m => `
    <div class="msg ${m.sender} ${m.isGift ? "gift-msg" : ""}">
      <div>${m.text}</div>
      <div class="msg-meta">${m.time}</div>
    </div>
  `).join("");
  container.scrollTop = container.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  const now = new Date().toTimeString().slice(0, 5);
  if (!chatHistory[currentPartner.uid]) chatHistory[currentPartner.uid] = [];
  chatHistory[currentPartner.uid].push({ sender: "me", text, time: now });
  localStorage.setItem("sapajodoh_chats", JSON.stringify(chatHistory));

  input.value = "";
  renderMessages();

  if (db && currentPartner.room) {
    db.collection("rooms").doc(currentPartner.room).collection("messages").add({
      senderUid: myProfile.uid,
      senderName: myProfile.name,
      text,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } else {
    setTimeout(() => {
      const replies = [
        "Halo juga! Senang kenalan sama kamu 😊",
        "Iya nih lagi santai, mau lanjut Call atau VC sebentar?",
        "Salam kenal dari aku ya! Kamu lagi di mana sekarang?"
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      chatHistory[currentPartner.uid].push({
        sender: "them",
        text: reply,
        time: new Date().toTimeString().slice(0, 5)
      });
      localStorage.setItem("sapajodoh_chats", JSON.stringify(chatHistory));
      renderMessages();
    }, 1000);
  }
}

// =========================================================================
// LIVE STREAMING ROOMS
// =========================================================================
function renderLiveRooms() {
  const grid = document.getElementById("live-rooms-grid");
  grid.innerHTML = demoLiveRooms.map(room => `
    <div class="live-card" onclick="joinLiveRoom('${room.id}', '${room.host}', '${room.avatar}')">
      <span class="live-tag">LIVE</span>
      <span class="viewer-tag">👁️ ${room.viewers}</span>
      <div class="avatar" style="margin: 24px auto 10px; width: 54px; height: 54px; font-size: 1.6rem;">${room.avatar}</div>
      <div style="text-align:center; font-weight:700; font-size:0.9rem;">${room.host}</div>
      <div style="text-align:center; font-size:0.75rem; color:var(--text-muted); margin-top:4px;">${room.title}</div>
    </div>
  `).join("");
}

function joinLiveRoom(roomId, hostName, avatar) {
  startMediaSession("live-viewer", { name: hostName, avatar, room: roomId });
}

// =========================================================================
// VOICE CALL, VIDEO CALL (VC) & LIVE STREAMING
// =========================================================================
async function startMediaSession(mode, customHost = null) {
  closeGiftDrawer();
  closeTopUpSheet();
  const overlay = document.getElementById("media-overlay");
  const videoEl = document.getElementById("local-video-preview");
  const voiceBox = document.getElementById("voice-call-placeholder");
  const badge = document.getElementById("session-badge");
  const feedList = document.getElementById("session-comments-list");

  overlay.classList.add("active");
  voiceBox.style.display = "none";
  videoEl.style.display = "none";

  const targetName = customHost ? customHost.name : currentPartner.name;
  const targetAvatar = customHost ? customHost.avatar : currentPartner.avatar;
  const targetRoom = customHost ? customHost.room : (currentPartner.room || "sapajodoh_call");

  activeSessionTarget = { name: targetName, avatar: targetAvatar, mode, room: targetRoom };
  sessionGiftTotal = 0;
  document.getElementById("overlay-gift-counter").textContent = "🎁 0 Koin";

  document.getElementById("overlay-avatar").textContent = targetAvatar;
  document.getElementById("overlay-title").textContent = targetName;

  if (mode === "voice") {
    badge.textContent = "📞 VOICE CALL";
    voiceBox.style.display = "block";
    document.getElementById("overlay-subtitle").textContent = "Panggilan Suara Tersambung • Klik 🎁 untuk kirim gift";
    feedList.innerHTML = `<div style="color:#94a3b8;">📞 Voice Call dengan <b>${targetName}</b> dimulai.</div>`;
    await openLocalMedia(false, true);
  } else if (mode === "video") {
    badge.textContent = "📹 VIDEO CALL";
    videoEl.style.display = "block";
    feedList.innerHTML = `<div style="color:#94a3b8;">📹 Video Call dengan <b>${targetName}</b> dimulai. Tekan 🎁 untuk kirim hadiah!</div>`;
    await openLocalMedia(true, true);
  } else if (mode === "live-host") {
    badge.textContent = "🔴 LIVE HOST";
    videoEl.style.display = "block";
    feedList.innerHTML = `<div>🎉 Kamu memulai siaran Live! Penonton bisa mengirim gift ke kamu.</div>`;
    await openLocalMedia(true, true);
  } else if (mode === "live-viewer") {
    badge.textContent = "📺 MENONTON LIVE";
    voiceBox.style.display = "block";
    document.getElementById("overlay-subtitle").textContent = "Menonton siaran langsung " + targetName;
    feedList.innerHTML = `<div>👋 ${myProfile.name} bergabung ke room live ${targetName}</div>`;
  }

  if (window.APP_CONFIG && window.APP_CONFIG.USE_LIVE_BACKEND && window.AgoraRTC) {
    connectAgoraChannel(mode, targetRoom);
  }

  startCallTimer();
}

async function openLocalMedia(withVideo, withAudio) {
  try {
    localMediaStream = await navigator.mediaDevices.getUserMedia({
      video: withVideo,
      audio: withAudio
    });
    if (withVideo) {
      document.getElementById("local-video-preview").srcObject = localMediaStream;
    }
  } catch (err) {
    console.warn("Akses kamera/mic tidak tersedia:", err);
  }
}

async function connectAgoraChannel(mode, channelName) {
  try {
    const appId = window.APP_CONFIG.agoraConfig.appId;
    const token = window.APP_CONFIG.agoraConfig.token;
    agoraClient = AgoraRTC.createClient({ mode: mode.startsWith("live") ? "live" : "rtc", codec: "vp8" });
    if (mode === "live-host") await agoraClient.setClientRole("host");
    if (mode === "live-viewer") await agoraClient.setClientRole("audience");
    await agoraClient.join(appId, channelName, token, null);
  } catch (e) {
    console.error("Agora join error:", e);
  }
}

function toggleMic() {
  micEnabled = !micEnabled;
  if (localMediaStream) {
    localMediaStream.getAudioTracks().forEach(t => (t.enabled = micEnabled));
  }
  document.getElementById("btn-toggle-mic").textContent = micEnabled ? "🎙️" : "🔇";
}

function toggleCam() {
  camEnabled = !camEnabled;
  if (localMediaStream) {
    localMediaStream.getVideoTracks().forEach(t => (t.enabled = camEnabled));
  }
  document.getElementById("btn-toggle-cam").textContent = camEnabled ? "📷" : "🚫";
}

function sendLiveComment() {
  const input = document.getElementById("live-comment-input");
  const text = input.value.trim();
  if (!text) return;
  const list = document.getElementById("session-comments-list");
  list.innerHTML += `<div><b>${myProfile.name}:</b> ${text}</div>`;
  list.scrollTop = list.scrollHeight;
  input.value = "";
}

function startCallTimer() {
  clearInterval(callTimerInterval);
  callSeconds = 0;
  document.getElementById("call-timer").textContent = "00:00";
  callTimerInterval = setInterval(() => {
    callSeconds++;
    const m = String(Math.floor(callSeconds / 60)).padStart(2, "0");
    const s = String(callSeconds % 60).padStart(2, "0");
    document.getElementById("call-timer").textContent = `${m}:${s}`;
  }, 1000);
}

async function endMediaSession() {
  closeGiftDrawer();
  clearInterval(callTimerInterval);
  if (localMediaStream) {
    localMediaStream.getTracks().forEach(track => track.stop());
    localMediaStream = null;
  }
  if (agoraClient) {
    await agoraClient.leave();
    agoraClient = null;
  }
  document.getElementById("media-overlay").classList.remove("active");
}
