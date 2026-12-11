const SUPABASE_URL = "https://pnhfyyfvcyqdovvewomi.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_cz6CzgOI0H0WbSsNd07T-g_bKEz3qHB";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = (id) => document.getElementById(id);

/* =========================
   VALIDASI INPUT (sisi klien)
   Catatan: validasi sebenarnya harus juga ada di Supabase (RLS + bucket).
========================= */

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const AUDIO_EXTS = ["mp3", "wav", "ogg", "m4a", "aac", "flac"];

function validateImage(file, maxMB = 8) {
  if (!IMAGE_TYPES.includes(file.type)) {
    throw new Error("Gambar harus JPG, PNG, WEBP, atau GIF.");
  }
  if (file.size > maxMB * 1024 * 1024) {
    throw new Error("Ukuran gambar maksimal " + maxMB + " MB.");
  }
}

function validateAudio(file, maxMB = 30) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!file.type.startsWith("audio/") || !AUDIO_EXTS.includes(ext)) {
    throw new Error("File audio harus " + AUDIO_EXTS.join(", ") + ".");
  }
  if (file.size > maxMB * 1024 * 1024) {
    throw new Error("Ukuran audio maksimal " + maxMB + " MB.");
  }
}

function safeHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function getTimePhase(date = new Date()) {
  const time = date.getHours() + date.getMinutes() / 60;

  if (time >= 5 && time < 11) {
    return {
      theme: "theme-morning",
      greeting: "Good Morning.",
      accentBg: "rgba(255, 224, 178, 0.72)",
      accentText: "#2c1d11",
      accentBorder: "rgba(255, 238, 209, 0.85)",
      accentGlow: "0 8px 24px rgba(235, 175, 105, 0.28)"
    };
  }

  if (time >= 11 && time < 15.5) {
    return {
      theme: "theme-day",
      greeting: "Good Afternoon.",
      accentBg: "rgba(219, 236, 255, 0.75)",
      accentText: "#10243e",
      accentBorder: "rgba(240, 248, 255, 0.88)",
      accentGlow: "0 8px 24px rgba(110, 168, 235, 0.25)"
    };
  }

  if (time >= 15.5 && time < 18.5) {
    return {
      theme: "theme-sunset",
      greeting: "Good Evening.",
      accentBg: "rgba(255, 214, 196, 0.72)",
      accentText: "#361814",
      accentBorder: "rgba(255, 235, 224, 0.85)",
      accentGlow: "0 8px 24px rgba(224, 130, 102, 0.28)"
    };
  }

  return {
    theme: "theme-night",
    greeting: "Good Night.",
    accentBg: "rgba(38, 48, 78, 0.78)",
    accentText: "#eef3ff",
    accentBorder: "rgba(148, 175, 235, 0.35)",
    accentGlow: "0 8px 24px rgba(10, 16, 36, 0.45)"
  };
}

function syncTimeUI() {
  const {
    theme,
    greeting,
    accentBg,
    accentText,
    accentBorder,
    accentGlow
  } = getTimePhase();

  const screen = $("loginView");
  const greetingEl = $("greetingText");
  const loginBtn = $("loginBtn");

  if (screen) {
    screen.classList.remove(
      "theme-morning",
      "theme-day",
      "theme-sunset",
      "theme-night"
    );
    screen.classList.add(theme);
    screen.style.setProperty("--time-btn-bg", accentBg);
    screen.style.setProperty("--time-btn-text", accentText);
    screen.style.setProperty("--time-btn-border", accentBorder);
    screen.style.setProperty("--time-btn-glow", accentGlow);
  }

  if (greetingEl) {
    greetingEl.textContent = greeting;
  }

  if (loginBtn) {
    loginBtn.dataset.timeTheme = theme;
    loginBtn.style.background = accentBg;
    loginBtn.style.color = accentText;
    loginBtn.style.borderColor = accentBorder;
    loginBtn.style.boxShadow = accentGlow;
    loginBtn.style.transition =
      "background 0.45s ease, color 0.45s ease, border-color 0.45s ease, box-shadow 0.45s ease, transform 0.15s ease";
  }
}

syncTimeUI();
setInterval(syncTimeUI, 30000);

/* =========================
   CUSTOM CONFIRMATION
========================= */

function customConfirm(title, description) {
  return new Promise((resolve) => {
    const modal = $("deleteModal");

    $("deleteTitle").textContent = title;
    $("deleteDescription").textContent = description;

    modal.classList.add("show");

    const cancel = $("cancelDelete");
    const confirm = $("confirmDelete");

    function finish(result) {
      modal.classList.remove("show");

      cancel.removeEventListener("click", cancelAction);
      confirm.removeEventListener("click", confirmAction);

      resolve(result);
    }

    function cancelAction() {
      finish(false);
    }

    function confirmAction() {
      finish(true);
    }

    cancel.addEventListener("click", cancelAction);
    confirm.addEventListener("click", confirmAction);
  });
}

/* =========================
   CUSTOM TOAST
========================= */

function showToast(title, message, icon = "✓") {
  const container = $("toastContainer");

  const toast = document.createElement("div");
  toast.className = "custom-toast";

  const symbol = document.createElement("div");
  symbol.className = "toast-icon";
  symbol.textContent = icon;

  const textBox = document.createElement("div");
  textBox.className = "toast-text";

  const strong = document.createElement("strong");
  strong.textContent = title;

  const small = document.createElement("small");
  small.textContent = message;

  textBox.append(strong, small);
  toast.append(symbol, textBox);
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hide");

    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

async function logActivity(action, details) {
  const { data: { user } } = await db.auth.getUser();

  if (!user) return;

  const { error } = await db
    .from("activity_logs")
    .insert({
      user_id: user.id,
      action: action,
      details: details
    });

  if (error) {
    console.error("Activity Log Error:", error);
  }
}

async function loadActivityLogs() {
  const container = $("activityLog");

  const { data, error } = await db
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Activity Log Error:", error);

    container.textContent = "Error: " + error.message;
    return;
  }

  container.textContent = "";

  if (!data.length) {
    container.textContent = "Belum ada aktivitas.";
    container.className = "activity-list activity-empty";
    return;
  }

  container.className = "activity-list";

  data.forEach(item => {
    const row = document.createElement("div");
    row.className = "activity-item";

    const icon = document.createElement("div");
    icon.className = "activity-icon";
    icon.textContent = "✦";

    const info = document.createElement("div");
    info.className = "activity-info";

    const title = document.createElement("strong");
    title.textContent = item.action;

    const details = document.createElement("small");
    details.textContent = item.details || "";

    const time = document.createElement("span");
    time.className = "activity-time";

    time.textContent = new Date(item.created_at)
      .toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });

    info.append(title, details);
    row.append(icon, info, time);
    container.appendChild(row);
  });
}

let analyticsChart;

async function loadAnalytics() {
  const [songs, messages, guestbook] = await Promise.all([
    db.from("songs").select("id", { count: "exact", head: true }),
    db.from("messages").select("id", { count: "exact", head: true }),
    db.from("guestbook").select("id", { count: "exact", head: true })
  ]);

  const canvas = $("analyticsChart");
  if (!canvas) return;

  if (songs.error || messages.error || guestbook.error) {
    console.error("Gagal memuat analytics");
    return;
  }

  if (analyticsChart) analyticsChart.destroy();

  const palette = typeof getAdaptiveChartPalette === "function"
    ? getAdaptiveChartPalette()
    : {
        tickX: "#aaa",
        tickY: "#aaa",
        grid: "rgba(255,255,255,.08)",
        barBg: ["rgba(255,255,255,.8)", "rgba(150,180,255,.8)", "rgba(180,150,255,.8)"],
        barBorder: ["#fff", "#96b4ff", "#b496ff"],
        isLight: false
      };

  analyticsChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: ["Songs", "Messages", "Guestbook"],
      datasets: [{
        label: "Total Data",
        data: [
          songs.count || 0,
          messages.count || 0,
          guestbook.count || 0
        ],
        backgroundColor: palette.barBg,
        borderColor: palette.barBorder,
        borderWidth: palette.isLight ? 1.5 : 1,
        borderRadius: 10,
        barThickness: 45
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: palette.tickX },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: palette.tickY,
            precision: 0
          },
          grid: {
            color: palette.grid
          }
        }
      }
    }
  });
}

$("togglePassword").onclick = () => {
  const password = $("password");
  const icon = $("eyeIcon");

  const isHidden = password.type === "password";

  password.type = isHidden ? "text" : "password";

  icon.innerHTML = isHidden
    ? `
      <path d="M3 3l18 18"/>
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-4 4.8"/>
      <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6"/>
    `
    : `
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
      <circle cx="12" cy="12" r="3"/>
    `;
};

async function loadSystemHealth() {
  const refresh = $("refreshHealth");

  refresh.disabled = true;
  refresh.textContent = "Checking...";

  const setStatus = (id, text, type) => {
    const el = $(id);
    el.textContent = text;
    el.className = type;
  };

  // DATABASE CHECK
  const start = performance.now();

  const { error: dbError } = await db
    .from("songs")
    .select("id", { head: true, count: "exact" });

  const latency = Math.round(performance.now() - start);

  if (dbError) {
    setStatus("supabaseStatus", "Check Failed", "error");
    setStatus("databaseStatus", "Unavailable / No Access", "error");
  } else {
    setStatus("supabaseStatus", "Online", "online");
    setStatus("databaseStatus", "Connected", "online");
  }

  $("healthLatency").textContent =
    dbError ? "-- ms" : latency + " ms";

  // STORAGE CHECK
  const { error: storageError } = await db.storage
    .from("music")
    .list("", { limit: 1 });

  if (storageError) {
    setStatus("storageStatus", "No Access / Error", "warning");
  } else {
    setStatus("storageStatus", "Connected", "online");
  }

  $("healthUpdated").textContent =
    "Last checked: " +
    new Date().toLocaleTimeString("id-ID");

  refresh.disabled = false;
  refresh.textContent = "↻ Refresh";
}

// ==============================
// VISITOR ANALYTICS
// ==============================

let visitorChartInstance;

async function loadVisitorAnalytics() {
  const refresh = $("refreshVisitors");

  refresh.disabled = true;
  refresh.textContent = "Loading...";

  try {
    const now = new Date();
    const activeSince = new Date(now.getTime() - 2 * 60 * 1000);

    // TOTAL VISITORS
    const totalQuery = db
      .from("visitor_sessions")
      .select("session_id", {
        count: "exact",
        head: true
      });

    // LIVE VISITORS
    const liveQuery = db
      .from("visitor_sessions")
      .select("session_id", {
        count: "exact",
        head: true
      })
      .gte("last_seen", activeSince.toISOString());

    // DEVICE COUNTS
    const deviceQuery = (device) => db
      .from("visitor_sessions")
      .select("session_id", {
        count: "exact",
        head: true
      })
      .eq("device_type", device);

    // RECENT VISITORS
    const recentQuery = db
      .from("visitor_sessions")
      .select("page, device_type, last_seen")
      .order("last_seen", { ascending: false })
      .limit(10);

    // LAST 7 DAYS
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - 6);

    const chartQuery = db
      .from("visitor_sessions")
      .select("first_seen")
      .gte("first_seen", startDate.toISOString());

    const [
      total,
      live,
      mobile,
      tablet,
      desktop,
      recent,
      chartData
    ] = await Promise.all([
      totalQuery,
      liveQuery,
      deviceQuery("Mobile"),
      deviceQuery("Tablet"),
      deviceQuery("Desktop"),
      recentQuery,
      chartQuery
    ]);

    const results = [
      total, live, mobile, tablet,
      desktop, recent, chartData
    ];

    const failed = results.find(result => result.error);

    if (failed) {
      throw failed.error;
    }

    $("totalVisitors").textContent = total.count ?? 0;
    $("liveVisitors").textContent = live.count ?? 0;

    $("mobileVisitors").textContent = mobile.count ?? 0;
    $("tabletVisitors").textContent = tablet.count ?? 0;
    $("desktopVisitors").textContent = desktop.count ?? 0;

    // BUILD 7-DAY CHART
    const labels = [];
    const values = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      labels.push(
        date.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short"
        })
      );

      const count = (chartData.data || []).filter(item => {
        const visitDate = new Date(item.first_seen);

        return visitDate.toDateString() === date.toDateString();
      }).length;

      values.push(count);
    }

    const canvas = $("visitorChart");

    if (visitorChartInstance) {
      visitorChartInstance.destroy();
    }

    const vPalette = typeof getAdaptiveChartPalette === "function"
      ? getAdaptiveChartPalette()
      : {
          tickX: "#999",
          tickY: "#999",
          grid: "rgba(255,255,255,.07)",
          lineStroke: "#91baff",
          lineFill: "rgba(145,186,255,.12)",
          pointBg: "#fff",
          pointBorder: "#91baff"
        };

    visitorChartInstance = new Chart(canvas, {
      type: "line",

      data: {
        labels: labels,

        datasets: [{
          label: "Visitors",
          data: values,

          borderColor: vPalette.lineStroke,
          backgroundColor: vPalette.lineFill,

          borderWidth: 2.2,
          fill: true,
          tension: 0.4,

          pointRadius: 4,
          pointBackgroundColor: vPalette.pointBg,
          pointBorderColor: vPalette.pointBorder
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            display: false
          }
        },

        scales: {
          x: {
            ticks: {
              color: vPalette.tickX
            },
            grid: {
              display: false
            }
          },

          y: {
            beginAtZero: true,
            ticks: {
              color: vPalette.tickY,
              precision: 0
            },
            grid: {
              color: vPalette.grid
            }
          }
        }
      }
    });

    // RECENT VISITORS
    const container = $("recentVisitors");
    container.textContent = "";

    if (!recent.data.length) {
      container.textContent = "Belum ada pengunjung.";
    } else {
      recent.data.forEach(visitor => {
        const row = document.createElement("div");
        row.className = "recent-visitor";

        const info = document.createElement("div");
        info.className = "recent-visitor-info";

        const page = document.createElement("strong");
        page.textContent = visitor.page || "Unknown Page";

        const device = document.createElement("small");
        device.textContent = visitor.device_type || "Unknown";

        const time = document.createElement("span");
        time.className = "recent-visitor-time";

        time.textContent = "Kunjungan terakhir: " +
          new Date(visitor.last_seen).toLocaleString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
          });

        info.append(page, device);
        row.append(info, time);
        container.appendChild(row);
      });
    }

    $("visitorUpdated").textContent =
      "Last updated: " +
      new Date().toLocaleTimeString("id-ID");

  } catch (error) {
    console.error("Visitor Analytics Error:", error);

    $("recentVisitors").textContent =
      "Gagal memuat data: " + error.message;

  } finally {
    refresh.disabled = false;
    refresh.textContent = "↻ Refresh";
  }
}

// MOST VISITED PAGES
async function loadMostVisitedPages() {
  const container = $("mostVisitedPages");
  container.textContent = "Loading pages...";

  const { data, error } = await db
    .from("visitor_sessions")
    .select("page");

  if (error) {
    container.textContent = "Gagal memuat halaman.";
    console.error(error);
    return;
  }

  const pageCounts = {};

  data.forEach(visitor => {
    const page = visitor.page || "Unknown";

    pageCounts[page] = (pageCounts[page] || 0) + 1;
  });

  const pages = Object.entries(pageCounts)
    .sort((a, b) => b[1] - a[1]);

  container.textContent = "";

  if (!pages.length) {
    container.textContent = "Belum ada data halaman.";
    return;
  }

  const maxCount = pages[0][1];

  pages.forEach(([page, count]) => {
    const item = document.createElement("div");
    item.className = "most-page-item";

    const info = document.createElement("div");
    info.className = "most-page-info";

    const name = document.createElement("span");
    name.textContent = page;

    const total = document.createElement("strong");
    total.textContent = count + " visits";

    const bar = document.createElement("div");
    bar.className = "most-page-bar";

    const fill = document.createElement("div");
    fill.className = "most-page-fill";
    fill.style.width = (count / maxCount * 100) + "%";

    info.append(name, total);
    bar.appendChild(fill);
    item.append(info, bar);

    container.appendChild(item);
  });
}

/* SMOOTH PAGE NAVIGATION */

const pageNames = {
  dashboard: "Overview",
  music: "Music Library",
  messages: "Messages",
  guestbook: "Guestbook",
  portfolio: "Portfolio",
  blog: "Blog"
};

let currentPage = "dashboard";

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;

    if (page === currentPage) return;

    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    const oldPage = $("page-" + currentPage);
    const newPage = $("page-" + page);

    oldPage.classList.remove("page-enter");
    oldPage.classList.add("page-exit");

    setTimeout(() => {
      oldPage.hidden = true;
      oldPage.classList.remove("page-exit");

      newPage.hidden = false;
      newPage.classList.remove("page-enter");

      void newPage.offsetWidth;

      newPage.classList.add("page-enter");

      $("pageTitle").textContent = pageNames[page];
      currentPage = page;
    }, 180);
  });
});

/* =========================
   LIQUID GLASS INDICATOR
========================= */

const nav = document.querySelector(".side-nav");
const glass = document.querySelector(".nav-glass");
const navItems = document.querySelectorAll(".nav-item");

function moveGlass(target, instant = false) {
  if (!target || !glass || !nav) return;

  const navRect = nav.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  // Posisi dalam area scroll
  const left =
    targetRect.left - navRect.left -
    nav.clientLeft + nav.scrollLeft + 5;

  const top = target.offsetTop;

  if (instant) {
    glass.style.transition = "none";
  }

  glass.style.left = `${left}px`;
  glass.style.top = `${top}px`;
  glass.style.width = `${targetRect.width}px`;
  glass.style.height = `${targetRect.height}px`;
  glass.style.opacity = "1";

  if (instant) {
    requestAnimationFrame(() => {
      glass.style.transition = "";
    });
  }
}

function initGlass() {
  const active = document.querySelector(".nav-item.active");
  if (active) moveGlass(active, true);
}

navItems.forEach(item => {
  item.addEventListener("click", () => {
    requestAnimationFrame(() => moveGlass(item));
  });
});

nav.addEventListener("scroll", () => {
  const active = document.querySelector(".nav-item.active");

  if (active) {
    moveGlass(active, true);
  }
});

window.addEventListener("resize", initGlass);
window.addEventListener("load", initGlass);

/* LOGIN DISPLAY */

function show(loggedIn) {
  $("loginView").hidden = loggedIn;
  $("adminView").hidden = !loggedIn;

  if (loggedIn) {
    loadSongs();
    loadMessages();
    loadGuestbook();
    loadProjects();
    loadPosts();
    loadAnalytics();
    loadActivityLogs();
    loadSystemHealth();
    loadVisitorAnalytics();
    loadMostVisitedPages();

    startDashboardAutoRefresh();
  } else {
    stopDashboardAutoRefresh();
  }

  requestAnimationFrame(() => {
    initGlass();
  });
}

const MAX_PIN_ATTEMPTS = 3;
const PIN_LOCKOUT_SECONDS = 30;

let pinStep = false;
let currentAccessToken = "";
let pinAttempts = 0;
let pinLockUntil = 0;
let pinLockTimer = null;
let errorMsgTimer = null;
let errorFadeTimer = null;

function clearErrorTimers() {
  if (errorMsgTimer) {
    clearTimeout(errorMsgTimer);
    errorMsgTimer = null;
  }
  if (errorFadeTimer) {
    clearTimeout(errorFadeTimer);
    errorFadeTimer = null;
  }
}

function clearPinLockTimer() {
  if (pinLockTimer) {
    clearInterval(pinLockTimer);
    pinLockTimer = null;
  }
}

function showErrorMsg(message, durationMs = 2000) {
  const msg = $("loginMsg");
  if (!msg) return;

  clearErrorTimers();

  msg.className = "msg err";
  msg.classList.remove("fade-out", "show-error");
  void msg.offsetWidth;

  msg.style.opacity = "1";
  msg.style.transform = "translateY(0)";
  msg.textContent = message;
  msg.classList.add("show-error");

  errorMsgTimer = setTimeout(() => {
    msg.classList.add("fade-out");
    msg.style.opacity = "0";
    msg.style.transform = "translateY(-2px)";

    errorFadeTimer = setTimeout(() => {
      msg.textContent = "";
      msg.style.opacity = "";
      msg.style.transform = "";
      msg.classList.remove("fade-out", "show-error");
    }, 250);
  }, durationMs);
}

function updateLockState() {
  const remainingMs = pinLockUntil - Date.now();
  const btn = $("loginBtn");
  const msg = $("loginMsg");

  if (remainingMs > 0) {
    clearErrorTimers();
    const secs = Math.ceil(remainingMs / 1000);
    btn.disabled = true;
    msg.className = "msg err";
    msg.style.opacity = "1";
    msg.style.transform = "translateY(0)";
    msg.textContent = `Terlalu banyak percobaan PIN gagal. Coba lagi dalam ${secs} detik.`;
    return true;
  }

  clearPinLockTimer();
  pinLockUntil = 0;
  if (!btn.classList.contains("loading")) {
    btn.disabled = false;
  }
  return false;
}

function startPinLockout() {
  pinLockUntil = Date.now() + PIN_LOCKOUT_SECONDS * 1000;
  updateLockState();

  clearPinLockTimer();
  pinLockTimer = setInterval(() => {
    const locked = updateLockState();
    if (!locked && $("loginMsg").textContent.startsWith("Terlalu banyak percobaan PIN gagal")) {
      $("loginMsg").textContent = "";
      $("loginMsg").style.opacity = "";
      $("loginMsg").style.transform = "";
    }
  }, 500);
}

function resetAuthForm() {
  pinStep = false;
  currentAccessToken = "";
  pinAttempts = 0;

  document.querySelector('label[for="email"]').hidden = false;
  $("email").hidden = false;
  document.querySelector(".password-wrapper").hidden = false;

  $("pinGroup").hidden = true;
  $("adminPin").value = "";
  $("loginBtn").innerHTML = `Sign in <span>[enter]</span>`;
  updateLockState();
}

function showLoginError(message) {
  const card = document.querySelector(".login-card");
  const email = $("email");
  const password = $("password");

  card.classList.remove("shake");
  void card.offsetWidth;

  card.classList.add("shake", "login-error");

  email.classList.add("input-error");
  password.classList.add("input-error");

  showErrorMsg(message, 2000);

  setTimeout(() => {
    card.classList.remove("login-error");
    email.classList.remove("input-error");
    password.classList.remove("input-error");
  }, 1800);
}

function preparePinStep(accessToken) {
  pinStep = true;
  currentAccessToken = accessToken || "";
  pinAttempts = 0;
  clearErrorTimers();

  // Sembunyikan username dan password
  document.querySelector('label[for="email"]').hidden = true;
  $("email").hidden = true;
  document.querySelector(".password-wrapper").hidden = true;

  // Tampilkan kolom PIN
  $("pinGroup").hidden = false;

  $("loginMsg").textContent = "";
  $("loginMsg").style.opacity = "";
  $("loginMsg").style.transform = "";
  $("loginBtn").innerHTML = `Verify PIN <span>[enter]</span>`;

  $("adminPin").value = "";
  $("adminPin").focus();
}

async function forceLogoutAfterFailedPin() {
  await db.auth.signOut();
  resetAuthForm();
  show(false);
  startPinLockout();
}

async function init() {
  // Hapus session lama agar login dimulai dari awal
  await db.auth.signOut();
  resetAuthForm();
  $("loginMsg").textContent = "";
  show(false);
}

$("loginBtn").onclick = async () => {
  if (updateLockState()) return;

  const btn = $("loginBtn");

  btn.disabled = true;
  btn.classList.add("loading");

  try {
    // TAHAP 2: VERIFIKASI PIN
    if (pinStep) {
      btn.innerHTML = `
        <span class="login-spinner"></span>
        Verifying PIN...
      `;

      const pin = $("adminPin").value.trim();
      if (!pin) {
        showErrorMsg("Masukkan PIN terlebih dahulu.", 2000);
        return;
      }

      const { data: sessionData } = await db.auth.getSession();
      const token = sessionData?.session?.access_token || currentAccessToken;

      if (!token) {
        resetAuthForm();
        showErrorMsg("Sesi berakhir. Silakan login ulang.", 2000);
        return;
      }

      // PIN diverifikasi di database (fungsi RPC verify_admin_pin), bukan Edge Function
      const { data, error } = await db.rpc("verify_admin_pin", { pin });

      if (error || !data?.verified) {
        const reason = data?.reason || "";

        if (error) {
          if (error.code === "PGRST202" || error.code === "42883") {
            showErrorMsg("Fungsi verify_admin_pin belum dibuat. Jalankan 02-pin-rpc.sql.", 5000);
          } else if (error.code === "42501" || error.code === "401") {
            showErrorMsg("Akses ditolak. Silakan login ulang.", 4000);
          } else {
            showErrorMsg("Gagal memeriksa PIN: " + (error.message || "tidak diketahui"), 5000);
          }
          return;
        }

        if (reason === "locked") {
          showErrorMsg("Terlalu banyak percobaan. Coba lagi dalam 15 menit.", 4000);
          return;
        }

        if (reason === "not_admin") {
          showErrorMsg("Akun ini belum terdaftar sebagai admin (tabel admin_users).", 4000);
          return;
        }

        if (reason === "invalid_token") {
          resetAuthForm();
          showErrorMsg("Sesi tidak valid. Silakan login ulang.", 3000);
          return;
        }

        if (reason === "hash_not_set") {
          showErrorMsg("PIN belum diatur di database. Jalankan set_admin_pin.", 5000);
          return;
        }

        pinAttempts += 1;

        if (pinAttempts >= MAX_PIN_ATTEMPTS) {
          await forceLogoutAfterFailedPin();
          return;
        }

        const left = MAX_PIN_ATTEMPTS - pinAttempts;
        showErrorMsg(`PIN salah. Sisa percobaan: ${left}x.`, 2000);
        $("adminPin").value = "";
        $("adminPin").focus();
        return;
      }

      clearErrorTimers();
      $("loginMsg").textContent = "";
      resetAuthForm();
      show(true);
      return;
    }

    // TAHAP 1: LOGIN EMAIL DAN PASSWORD
    const emailVal = $("email").value.trim();
    const passwordVal = $("password").value;

    if (!emailVal && !passwordVal) {
      showLoginError("Username dan password belum dimasukkan.");
      return;
    }

    if (!emailVal) {
      showLoginError("Username belum dimasukkan.");
      return;
    }

    if (!passwordVal) {
      showLoginError("Password belum dimasukkan.");
      return;
    }

    btn.innerHTML = `
      <span class="login-spinner"></span>
      Signing in...
    `;

    const { data, error } = await db.auth.signInWithPassword({
      email: emailVal,
      password: passwordVal
    });

    if (error || !data?.session?.access_token) {
      showLoginError("Email atau kata sandi salah.");
      return;
    }

    preparePinStep(data.session.access_token);

  } catch (err) {
    showErrorMsg("Terjadi kesalahan. Coba lagi.", 2000);
  } finally {
    btn.classList.remove("loading");
    updateLockState();

    btn.innerHTML = pinStep
      ? `Verify PIN <span>[enter]</span>`
      : `Sign in <span>[enter]</span>`;
  }
};

$("logoutBtn").onclick = async () => {
  clearErrorTimers();
  $("loginMsg").textContent = "";
  await db.auth.signOut();
  resetAuthForm();
  show(false);
};

/* UPLOAD SONG */

$("uploadBtn").onclick = async () => {
  const msg = $("uploadMsg");
  const title = $("title").value.trim();
  const artist = $("artist").value.trim();
  const file = $("file").files[0];

  msg.className = "msg";

  if (!title || !file) {
    msg.className = "msg err";
    msg.textContent = "Isi judul dan pilih file MP3.";
    return;
  }

  msg.textContent = "Mengupload...";
  $("uploadBtn").disabled = true;

  try {
    validateAudio(file);
    if ($("cover").files[0]) validateImage($("cover").files[0], 5);

    const ext = file.name.split(".").pop().toLowerCase();
    const path = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;

    const up = await db.storage.from("music").upload(path, file, {
      contentType: file.type
    });

    if (up.error) throw up.error;

    const { data: pub } = db.storage.from("music").getPublicUrl(path);

    let cover_url = null;
    let cover_path = null;

    const cover = $("cover").files[0];

    if (cover) {
      const cext = cover.name.split(".").pop().toLowerCase();
      cover_path = "cover-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + cext;

      const cu = await db.storage.from("music").upload(cover_path, cover, {
        contentType: cover.type
      });

      if (cu.error) throw cu.error;

      cover_url = db.storage.from("music").getPublicUrl(cover_path).data.publicUrl;
    }

    const ins = await db.from("songs").insert({
      title,
      artist,
      url: pub.publicUrl,
      file_path: path,
      cover_url,
      cover_path
    });

    if (ins.error) throw ins.error;

    $("title").value = "";
    $("artist").value = "";
    $("file").value = "";
    $("cover").value = "";

    msg.textContent = "Lagu berhasil ditambahkan.";
    await loadSongs();

  } catch (e) {
    msg.className = "msg err";
    msg.textContent = "Gagal upload: " + (e.message || e);

  } finally {
    $("uploadBtn").disabled = false;
  }
};

/* LOAD SONGS + STATISTICS */

async function loadSongs() {
  const { data, error } = await db.from("songs")
    .select("*")
    .order("created_at", { ascending: false });

  const ul = $("list");
  ul.textContent = "";

  if (error) {
    ul.textContent = "Gagal memuat daftar.";
    $("statSongs").textContent = "!";
    return;
  }

  $("statSongs").textContent = data.length;

  if (!data.length) {
    ul.textContent = "Belum ada lagu. Tambahkan yang pertama di atas.";
    return;
  }

  data.forEach((s) => {
    const li = document.createElement("li");
    li.className = "song-item";

    const info = document.createElement("div");
    info.className = "song-info";

    const cover = document.createElement("img");
    cover.className = "song-cover";
    cover.alt = "Cover " + s.title;
    cover.loading = "lazy";

    if (s.cover_url) {
      cover.src = s.cover_url;
    } else if (s.cover_path) {
      cover.src = db.storage.from("music")
        .getPublicUrl(s.cover_path).data.publicUrl;
    } else {
      cover.src = "https://placehold.co/100x100/222/aaa?text=♫";
    }

    const details = document.createElement("div");
    details.className = "song-details";

    const title = document.createElement("strong");
    title.textContent = s.title;

    const artist = document.createElement("small");
    artist.textContent = s.artist || "Unknown Artist";

    details.append(title, artist);
    info.append(cover, details);

    const actions = document.createElement("div");
    actions.className = "song-actions";

    const edit = document.createElement("button");
    edit.className = "edit-song-btn";
    edit.textContent = "Edit";
    edit.onclick = () => openEditSong(s);

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "Hapus";
    del.onclick = () => removeSong(s);

    actions.append(edit, del);
    li.append(info, actions);
    ul.appendChild(li);
  });
}

async function removeSong(song) {
  const confirmed = await customConfirm(
    "Delete Song?",
    `Are you sure you want to delete "${song.title}"?`
  );

  if (!confirmed) return;

  const { error } = await db
    .from("songs")
    .delete()
    .eq("id", song.id);

  if (error) {
    console.error(error);
    showToast("Delete Failed", error.message, "!");
    return;
  }

  const files = [];

  if (song.file_path) files.push(song.file_path);
  if (song.cover_path) files.push(song.cover_path);

  if (files.length) {
    const { error: storageError } = await db
      .storage.from("music")
      .remove(files);

    if (storageError) {
      console.error(storageError);
    }
  }

  await logActivity("Delete Song", song.title);
  await loadSongs();

  showToast(
    "Song Deleted",
    `${song.title} has been removed.`,
    "✓"
  );
}

/* =========================
   EDIT SONG
========================= */

let currentEditingSong = null;

function openEditSong(song) {
  currentEditingSong = song;

  $("editSongTitle").value = song.title || "";
  $("editSongArtist").value = song.artist || "";
  $("editSongCover").value = "";

  $("editSongMsg").textContent = "";
  $("editSongMsg").className = "msg";

  $("editSongModal").hidden = false;
}

function closeEditSong() {
  $("editSongModal").hidden = true;
  currentEditingSong = null;
  $("editSongCover").value = "";
}

$("editSongClose").onclick = closeEditSong;
$("editSongCancel").onclick = closeEditSong;

/* SAVE CHANGES */

$("editSongSave").onclick = async () => {
  if (!currentEditingSong) return;

  const song = currentEditingSong;
  const title = $("editSongTitle").value.trim();
  const artist = $("editSongArtist").value.trim();
  const newCover = $("editSongCover").files[0];
  const msg = $("editSongMsg");
  const saveBtn = $("editSongSave");

  msg.className = "msg";

  if (!title) {
    msg.className = "msg err";
    msg.textContent = "Judul lagu tidak boleh kosong.";
    return;
  }

  saveBtn.disabled = true;
  msg.textContent = "Menyimpan perubahan...";

  let uploadedCoverPath = null;

  try {
    const updateData = {
      title,
      artist
    };

    /* UPLOAD NEW COVER IF SELECTED */

    if (newCover) {
      validateImage(newCover, 5);
      const ext = newCover.name.split(".").pop().toLowerCase();

      uploadedCoverPath =
        "cover-" + Date.now() + "-" +
        Math.random().toString(36).slice(2, 8) + "." + ext;

      const upload = await db.storage.from("music").upload(
        uploadedCoverPath,
        newCover,
        { contentType: newCover.type }
      );

      if (upload.error) throw upload.error;

      const publicUrl = db.storage.from("music")
        .getPublicUrl(uploadedCoverPath).data.publicUrl;

      updateData.cover_path = uploadedCoverPath;
      updateData.cover_url = publicUrl;
    }

    /* UPDATE DATABASE */

    const { error } = await db.from("songs")
      .update(updateData)
      .eq("id", song.id);

    if (error) throw error;

    /* DELETE OLD COVER AFTER SUCCESSFUL UPDATE */

    if (uploadedCoverPath && song.cover_path) {
      await db.storage.from("music").remove([song.cover_path]);
    }

    msg.className = "msg";
    msg.textContent = "Perubahan berhasil disimpan.";

    await loadSongs();

    setTimeout(() => {
      closeEditSong();
    }, 700);

  } catch (e) {
    /* REMOVE NEW COVER IF UPDATE FAILED */

    if (uploadedCoverPath) {
      await db.storage.from("music").remove([uploadedCoverPath]);
    }

    msg.className = "msg err";
    msg.textContent = "Gagal menyimpan: " + (e.message || e);

  } finally {
    saveBtn.disabled = false;
  }
};

/* LOAD MESSAGES + STATISTICS */

async function loadMessages() {
  const { data, error } = await db.from("messages")
    .select("*")
    .order("created_at", { ascending: false });

  const ul = $("inbox");
  ul.textContent = "";

  if (error) {
    ul.textContent = "Gagal memuat pesan.";
    $("statMessages").textContent = "!";
    return;
  }

  $("statMessages").textContent = data.length;

  if (!data.length) {
    const li = document.createElement("li");
    li.textContent = "Belum ada pesan.";
    ul.appendChild(li);
    return;
  }

  data.forEach((m) => {
    const li = document.createElement("li");
    const body = document.createElement("div");
    body.className = "body";

    const name = document.createElement("strong");
    name.textContent = m.name || "Tanpa nama";

    const meta = document.createElement("small");
    const email = m.email || "";
    const hasMail = email.includes("@");

    const mail = document.createElement(hasMail ? "a" : "span");

    if (hasMail) {
      mail.href = "mailto:" + email;
    }

    mail.textContent = email;

    meta.append(
      mail,
      " | " + new Date(m.created_at).toLocaleString("id-ID")
    );

    const txt = document.createElement("p");
    txt.className = "txt";
    txt.textContent = m.message || "";

    body.append(name, meta, txt);

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "Hapus";

    del.onclick = () => removeMessage(m);

    li.append(body, del);
    ul.appendChild(li);
  });
}

async function removeMessage(message) {
  const confirmed = await customConfirm(
    "Delete Message?",
    "Are you sure you want to delete this message?"
  );

  if (!confirmed) return;

  const { error } = await db
    .from("messages")
    .delete()
    .eq("id", message.id);

  if (error) {
    console.error(error);
    showToast("Delete Failed", error.message, "!");
    return;
  }

  await logActivity("Delete Message", "Message deleted");
  await loadMessages();

  showToast(
    "Message Deleted",
    "Message has been removed.",
    "✓"
  );
}

async function removeGuestbook(entry) {
  const confirmed = await customConfirm(
    "Delete Guestbook?",
    `Are you sure you want to delete the entry from "${entry.name || "pengunjung"}"?`
  );

  if (!confirmed) return;

  const { error } = await db
    .from("guestbook")
    .delete()
    .eq("id", entry.id);

  if (error) {
    console.error(error);
    showToast("Delete Failed", error.message, "!");
    return;
  }

  await logActivity("Delete Guestbook", entry.name || "Tanpa nama");
  await loadGuestbook();

  showToast("Guestbook Deleted", "Entry has been removed.", "✓");
}

/* =========================
   PORTFOLIO + BLOG
   (gambar diperkecil otomatis, disimpan di bucket "media")
========================= */

function setMsg(id, text, bad) {
  const el = $(id);
  el.className = bad ? "msg err" : "msg";
  el.textContent = text;
}

function shrinkImage(file, maxW) {
  return new Promise((resolve) => {
    if (
      !file.type.startsWith("image/") ||
      file.type === "image/gif"
    ) {
      return resolve(file);
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((b) => resolve(b || file), "image/jpeg", 0.85);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

async function uploadMedia(file) {
  validateImage(file);
  const blob = await shrinkImage(file, 1200);
  const ext = blob.type === "image/jpeg"
    ? "jpg"
    : file.name.split(".").pop().toLowerCase();
  const path = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;

  const up = await db.storage.from("media").upload(path, blob, {
    contentType: blob.type || file.type
  });

  if (up.error) throw up.error;

  return {
    path,
    url: db.storage.from("media").getPublicUrl(path).data.publicUrl
  };
}

function buildContentRow(item, sub, onDelete, extra, onEdit) {
  const li = document.createElement("li");
  li.className = "song-item";

  const info = document.createElement("div");
  info.className = "song-info";

  const thumb = document.createElement("img");
  thumb.className = "song-cover";
  thumb.alt = item.title;
  thumb.loading = "lazy";
  thumb.src = item.image_url ||
    "https://placehold.co/100x100/222/aaa?text=" +
    encodeURIComponent((Array.from(item.title)[0] || "?").toUpperCase());

  const details = document.createElement("div");
  details.className = "song-details";

  const title = document.createElement("strong");
  title.textContent = item.title;

  const small = document.createElement("small");
  small.textContent = sub;

  details.append(title, small);
  info.append(thumb, details);

  const actions = document.createElement("div");
  actions.className = "song-actions";

  const del = document.createElement("button");
  del.className = "del";
  del.textContent = "Hapus";
  del.onclick = onDelete;

  if (extra) actions.appendChild(extra);

  if (onEdit) {
    const edit = document.createElement("button");
    edit.className = "edit-song-btn";
    edit.textContent = "Edit";
    edit.onclick = onEdit;
    actions.appendChild(edit);
  }

  actions.appendChild(del);
  li.append(info, actions);
  return li;
}

/* CUSTOM PORTFOLIO DROPDOWN */

const portfolioDropdown = document.getElementById("portfolioDropdown");

if (portfolioDropdown) {
  const trigger = portfolioDropdown.querySelector(".dropdown-trigger");
  const triggerText = trigger.querySelector("span");
  const hiddenInput = document.getElementById("pCat");
  const options = portfolioDropdown.querySelectorAll(".dropdown-menu button");

  trigger.addEventListener("click", () => {
    portfolioDropdown.classList.toggle("active");
  });

  options.forEach(option => {
    option.addEventListener("click", () => {
      const value = option.dataset.value;

      hiddenInput.value = value;
      triggerText.textContent = value;

      options.forEach(item => item.classList.remove("selected"));
      option.classList.add("selected");

      portfolioDropdown.classList.remove("active");
    });
  });

  document.addEventListener("click", event => {
    if (!portfolioDropdown.contains(event.target)) {
      portfolioDropdown.classList.remove("active");
    }
  });

  options[0].classList.add("selected");
}

/* ----- Portfolio ----- */

$("pBtn").onclick = async () => {
  const title = $("pTitle").value.trim();
  const category = $("pCat").value.trim() || "Web design";
  const linkInput = $("pLink");
  const link = linkInput ? linkInput.value.trim() : "";
  const file = $("pImg").files[0];

  if (!title) {
    setMsg("pMsg", "Isi judul proyek.", true);
    return;
  }

  if (link && !safeHttpUrl(link)) {
    setMsg("pMsg", "Link harus diawali http:// atau https://", true);
    return;
  }

  setMsg("pMsg", "Menyimpan...");
  $("pBtn").disabled = true;

  try {
    let img = { url: null, path: null };
    if (file) img = await uploadMedia(file);

    const ins = await db.from("projects").insert({
      title,
      category,
      link_url: link || null,
      image_url: img.url,
      image_path: img.path
    });

    if (ins.error) throw ins.error;

    $("pTitle").value = "";
    if (linkInput) linkInput.value = "";
    $("pImg").value = "";

    const firstCategory = document.querySelector(
      "#portfolioDropdown .dropdown-menu button"
    );
    if (firstCategory) firstCategory.click();

    setMsg("pMsg", "Proyek ditambahkan.");
    await logActivity("Add Project", title);
    await loadProjects();
    showToast("Project Added", `${title} is now on your portfolio.`, "✓");

  } catch (e) {
    setMsg("pMsg", "Gagal: " + (e.message || e), true);

  } finally {
    $("pBtn").disabled = false;
  }
};

async function loadProjects() {
  const { data, error } = await db.from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  const ul = $("pList");
  ul.textContent = "";

  if (error) {
    ul.textContent = "Gagal memuat proyek.";
    return;
  }

  if (!data.length) {
    const li = document.createElement("li");
    li.textContent = "Belum ada proyek. Tambahkan yang pertama.";
    ul.appendChild(li);
    return;
  }

  data.forEach((p) => {
    ul.appendChild(buildContentRow(
      p,
      p.category,
      () => removeProject(p),
      null,
      () => openEditContent("project", p)
    ));
  });
}

async function removeProject(project) {
  const confirmed = await customConfirm(
    "Delete Project?",
    `Are you sure you want to delete "${project.title}"?`
  );

  if (!confirmed) return;

  const { error } = await db
    .from("projects")
    .delete()
    .eq("id", project.id);

  if (error) {
    console.error(error);
    showToast("Delete Failed", error.message, "!");
    return;
  }

  if (project.image_path) {
    const { error: storageError } = await db
      .storage.from("media")
      .remove([project.image_path]);

    if (storageError) console.error(storageError);
  }

  await logActivity("Delete Project", project.title);
  await loadProjects();

  showToast("Project Deleted", `${project.title} has been removed.`, "✓");
}

/* ----- Blog ----- */

$("bBtn").onclick = async () => {
  const title = $("bTitle").value.trim();
  const category = $("bCat").value.trim() || "Umum";
  const body = $("bBody").value.trim();
  const dateVal = $("bDate").value;
  const file = $("bImg").files[0];

  if (!title || !body) {
    setMsg("bMsg", "Isi judul dan isi tulisan.", true);
    return;
  }

  setMsg("bMsg", "Menyimpan...");
  $("bBtn").disabled = true;

  try {
    let img = { url: null, path: null };
    if (file) img = await uploadMedia(file);

    const payload = {
      title,
      category,
      body,
      image_url: img.url,
      image_path: img.path
    };

    if (dateVal) {
      payload.created_at = new Date(dateVal + "T12:00:00").toISOString();
    }

    const ins = await db.from("posts").insert(payload);

    if (ins.error) throw ins.error;

    $("bTitle").value = "";
    $("bCat").value = "";
    $("bBody").value = "";
    $("bImg").value = "";
    $("bDate").value = "";

    setMsg("bMsg", "Tulisan diterbitkan.");
    await logActivity("Publish Post", title);
    await loadPosts();
    showToast("Post Published", `${title} is now on your blog.`, "✓");

  } catch (e) {
    setMsg("bMsg", "Gagal: " + (e.message || e), true);

  } finally {
    $("bBtn").disabled = false;
  }
};

async function loadPosts() {
  const { data, error } = await db.from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  const ul = $("bList");
  ul.textContent = "";

  if (error) {
    ul.textContent = "Gagal memuat tulisan.";
    return;
  }

  if (!data.length) {
    const li = document.createElement("li");
    li.textContent = "Belum ada tulisan. Terbitkan yang pertama.";
    ul.appendChild(li);
    return;
  }

  data.forEach((p) => {
    const sub = p.category + " | " +
      new Date(p.created_at).toLocaleDateString("id-ID");

    ul.appendChild(buildContentRow(
      p,
      sub,
      () => removePost(p),
      null,
      () => openEditContent("post", p)
    ));
  });
}

function toDateInput(iso) {
  const d = new Date(iso);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

async function changePostDate(post, value) {
  if (!value) return;

  const { error } = await db
    .from("posts")
    .update({ created_at: new Date(value + "T12:00:00").toISOString() })
    .eq("id", post.id);

  if (error) {
    console.error(error);
    showToast("Update Failed", error.message, "!");
    return;
  }

  await logActivity("Update Post Date", post.title);
  await loadPosts();

  showToast("Date Updated", `${post.title} date has been changed.`, "✓");
}

async function removePost(post) {
  const confirmed = await customConfirm(
    "Delete Post?",
    `Are you sure you want to delete "${post.title}"?`
  );

  if (!confirmed) return;

  const { error } = await db
    .from("posts")
    .delete()
    .eq("id", post.id);

  if (error) {
    console.error(error);
    showToast("Delete Failed", error.message, "!");
    return;
  }

  if (post.image_path) {
    const { error: storageError } = await db
      .storage.from("media")
      .remove([post.image_path]);

    if (storageError) console.error(storageError);
  }

  await logActivity("Delete Post", post.title);
  await loadPosts();

  showToast("Post Deleted", `${post.title} has been removed.`, "✓");
}

/* =========================
   EDIT PROJECT / POST
========================= */

let editingItem = null;

function showGroup(id, visible) {
  $(id).style.display = visible ? "" : "none";
}

function projectCategories() {
  return Array.from(
    document.querySelectorAll("#portfolioDropdown .dropdown-menu button")
  ).map((b) => b.dataset.value);
}

function openEditContent(kind, row) {
  editingItem = { kind, row };

  const isProject = kind === "project";

  $("editContentLabel").textContent =
    isProject ? "PORTFOLIO MANAGEMENT" : "BLOG MANAGEMENT";
  $("editContentHeading").textContent =
    isProject ? "Edit Project" : "Edit Post";
  $("editContentSub").textContent =
    isProject ? "Update your project information." : "Update your article.";
  $("editContentImgLabel").textContent =
    isProject ? "New Project Image" : "New Banner Image";

  $("editContentTitle").value = row.title || "";

  showGroup("editCatProjectGroup", isProject);
  showGroup("editLinkGroup", isProject);
  showGroup("editCatPostGroup", !isProject);
  showGroup("editDateGroup", !isProject);
  showGroup("editBodyGroup", !isProject);

  if (isProject) {
    const select = $("editContentCatSelect");
    const categories = projectCategories();

    if (row.category && !categories.includes(row.category)) {
      categories.push(row.category);
    }

    select.textContent = "";
    categories.forEach((c) => {
      const option = document.createElement("option");
      option.value = c;
      option.textContent = c;
      select.appendChild(option);
    });
    select.value = row.category || categories[0];

    $("editContentLink").value = row.link_url || "";

  } else {
    $("editContentCatText").value = row.category || "";
    $("editContentDate").value = toDateInput(row.created_at);
    $("editContentBody").value = row.body || "";
  }

  $("editContentImg").value = "";
  setMsg("editContentMsg", "");

  $("editContentModal").hidden = false;
}

function closeEditContent() {
  $("editContentModal").hidden = true;
  $("editContentImg").value = "";
  editingItem = null;
}

$("editContentClose").onclick = closeEditContent;
$("editContentCancel").onclick = closeEditContent;

$("editContentSave").onclick = async () => {
  if (!editingItem) return;

  const { kind, row } = editingItem;
  const isProject = kind === "project";
  const table = isProject ? "projects" : "posts";
  const saveBtn = $("editContentSave");

  const title = $("editContentTitle").value.trim();
  const file = $("editContentImg").files[0];

  if (!title) {
    setMsg("editContentMsg", "Judul tidak boleh kosong.", true);
    return;
  }

  const update = { title };

  if (isProject) {
    const link = $("editContentLink").value.trim();

    if (link && !safeHttpUrl(link)) {
      setMsg("editContentMsg", "Link harus diawali http:// atau https://", true);
      return;
    }

    update.category = $("editContentCatSelect").value || "Web design";
    update.link_url = link || null;

  } else {
    const body = $("editContentBody").value.trim();

    if (!body) {
      setMsg("editContentMsg", "Isi tulisan tidak boleh kosong.", true);
      return;
    }

    update.category = $("editContentCatText").value.trim() || "Umum";
    update.body = body;

    const dateVal = $("editContentDate").value;
    if (dateVal && dateVal !== toDateInput(row.created_at)) {
      update.created_at = new Date(dateVal + "T12:00:00").toISOString();
    }
  }

  saveBtn.disabled = true;
  setMsg("editContentMsg", "Menyimpan perubahan...");

  let newImg = null;

  try {
    if (file) {
      newImg = await uploadMedia(file);
      update.image_url = newImg.url;
      update.image_path = newImg.path;
    }

    const { error } = await db.from(table).update(update).eq("id", row.id);

    if (error) throw error;

    if (newImg && row.image_path) {
      const removed = await db.storage.from("media").remove([row.image_path]);
      if (removed.error) console.error(removed.error);
    }

    await logActivity(isProject ? "Edit Project" : "Edit Post", title);

    if (isProject) {
      await loadProjects();
    } else {
      await loadPosts();
    }

    showToast(
      isProject ? "Project Updated" : "Post Updated",
      `${title} has been saved.`,
      "✓"
    );

    closeEditContent();

  } catch (e) {
    if (newImg) {
      await db.storage.from("media").remove([newImg.path]);
    }

    setMsg("editContentMsg", "Gagal menyimpan: " + (e.message || e), true);

  } finally {
    saveBtn.disabled = false;
  }
};

/* LOAD GUESTBOOK + STATISTICS */

async function loadGuestbook() {
  const { data, error } = await db.from("guestbook")
    .select("*")
    .order("created_at", { ascending: false });

  const ul = $("gb");
  ul.textContent = "";

  if (error) {
    ul.textContent = "Gagal memuat guestbook.";
    $("statGuestbook").textContent = "!";
    return;
  }

  $("statGuestbook").textContent = data.length;

  if (!data.length) {
    const li = document.createElement("li");
    li.textContent = "Belum ada entri.";
    ul.appendChild(li);
    return;
  }

  data.forEach((g) => {
    const li = document.createElement("li");
    const body = document.createElement("div");
    body.className = "body";

    const name = document.createElement("strong");
    name.textContent = g.name || "Tanpa nama";

    const meta = document.createElement("small");
    meta.textContent =
      (g.approved ? "Tampil" : "Menunggu persetujuan") +
      " | " +
      new Date(g.created_at).toLocaleString("id-ID");

    const txt = document.createElement("p");
    txt.className = "txt";
    txt.textContent = g.message || "";

    body.append(name, meta, txt);

    const acts = document.createElement("div");
    acts.className = "acts";

    const toggle = document.createElement("button");
    toggle.className = "ok";
    toggle.textContent = g.approved ? "Sembunyikan" : "Setujui";

    toggle.onclick = async () => {
      await db.from("guestbook")
        .update({ approved: !g.approved })
        .eq("id", g.id);

      loadGuestbook();
    };

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "Hapus";

    del.onclick = () => removeGuestbook(g);

    acts.append(toggle, del);
    li.append(body, acts);
    ul.appendChild(li);
  });
}

$("refreshHealth").addEventListener("click", loadSystemHealth);
$("refreshVisitors").addEventListener("click", loadVisitorAnalytics);

init();

// ==============================
// AUTO REFRESH DASHBOARD
// ==============================

let dashboardAutoRefresh = null;

function startDashboardAutoRefresh() {
  if (dashboardAutoRefresh) {
    clearInterval(dashboardAutoRefresh);
  }

  dashboardAutoRefresh = setInterval(() => {
    if (
      !$("adminView").hidden &&
      document.visibilityState === "visible"
    ) {
      loadAnalytics();
      loadActivityLogs();
      loadSystemHealth();
      loadVisitorAnalytics();
      loadMostVisitedPages();
    }
  }, 30000);
}

function stopDashboardAutoRefresh() {
  if (dashboardAutoRefresh) {
    clearInterval(dashboardAutoRefresh);
    dashboardAutoRefresh = null;
  }
}
