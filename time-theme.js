const TIME_PHASES = {
  morning: {
    theme: "theme-morning",
    greeting: "Good Morning.",
    accentBg: "rgba(255, 248, 236, 0.88)",
    accentText: "#23150b",
    accentBorder: "rgba(35, 21, 11, 0.24)",
    accentGlow: "0 10px 26px rgba(154, 92, 34, 0.22)",
    bg:
      "radial-gradient(circle at 14% 12%, rgba(255, 252, 242, 0.92), transparent 46%), " +
      "radial-gradient(circle at 88% 18%, rgba(255, 214, 166, 0.65), transparent 50%), " +
      "linear-gradient(155deg, #fff5e6 0%, #f6dfc4 52%, #ead0b5 100%)",
    text: "#1f140d",
    muted: "#5c4738",
    glassBg: "rgba(255, 250, 243, 0.72)",
    glassSurface:
      "linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 247, 236, 0.58) 60%, rgba(255, 240, 222, 0.46) 100%)",
    glassBorder: "rgba(31, 20, 13, 0.16)",
    glassBorderStrong: "rgba(31, 20, 13, 0.3)",
    glassHighlight:
      "inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(31, 20, 13, 0.08)",
    inputBg: "rgba(255, 255, 255, 0.78)",
    accent: "#9e4b10",
    isLight: true
  },
  day: {
    theme: "theme-day",
    greeting: "Good Afternoon.",
    accentBg: "rgba(255, 255, 255, 0.92)",
    accentText: "#0d1f36",
    accentBorder: "rgba(13, 31, 54, 0.22)",
    accentGlow: "0 10px 26px rgba(32, 92, 166, 0.2)",
    bg:
      "radial-gradient(circle at 15% 10%, rgba(255, 255, 255, 0.9), transparent 46%), " +
      "radial-gradient(circle at 86% 16%, rgba(173, 218, 255, 0.68), transparent 52%), " +
      "linear-gradient(155deg, #eef7ff 0%, #d8ecff 52%, #c3e0fa 100%)",
    text: "#0e1e33",
    muted: "#3d5978",
    glassBg: "rgba(248, 252, 255, 0.74)",
    glassSurface:
      "linear-gradient(145deg, rgba(255, 255, 255, 0.85) 0%, rgba(242, 250, 255, 0.6) 60%, rgba(224, 241, 255, 0.48) 100%)",
    glassBorder: "rgba(14, 30, 51, 0.15)",
    glassBorderStrong: "rgba(14, 30, 51, 0.28)",
    glassHighlight:
      "inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(14, 30, 51, 0.08)",
    inputBg: "rgba(255, 255, 255, 0.82)",
    accent: "#155cb8",
    isLight: true
  },
  sunset: {
    theme: "theme-sunset",
    greeting: "Good Evening.",
    accentBg: "rgba(255, 224, 208, 0.88)",
    accentText: "#291016",
    accentBorder: "rgba(255, 240, 232, 0.78)",
    accentGlow: "0 10px 26px rgba(196, 92, 92, 0.32)",
    bg:
      "radial-gradient(circle at 14% 12%, rgba(255, 168, 128, 0.35), transparent 45%), " +
      "radial-gradient(circle at 86% 20%, rgba(198, 116, 182, 0.28), transparent 48%), " +
      "linear-gradient(155deg, #271526 0%, #3d1d2d 50%, #1d1324 100%)",
    text: "#fff3ef",
    muted: "#d8b4b8",
    glassBg: "rgba(56, 28, 42, 0.62)",
    glassSurface:
      "linear-gradient(145deg, rgba(255, 205, 192, 0.16) 0%, rgba(255, 165, 160, 0.06) 55%, rgba(65, 30, 48, 0.42) 100%)",
    glassBorder: "rgba(255, 204, 190, 0.22)",
    glassBorderStrong: "rgba(255, 218, 208, 0.36)",
    glassHighlight:
      "inset 0 1px 0 rgba(255, 232, 224, 0.28), inset 0 -1px 0 rgba(0, 0, 0, 0.22)",
    inputBg: "rgba(24, 12, 20, 0.48)",
    accent: "#ff9e80",
    isLight: false
  },
  night: {
    theme: "theme-night",
    greeting: "Good Night.",
    accentBg: "rgba(44, 58, 96, 0.88)",
    accentText: "#f1f5ff",
    accentBorder: "rgba(164, 190, 248, 0.38)",
    accentGlow: "0 10px 28px rgba(8, 13, 28, 0.55)",
    bg:
      "radial-gradient(circle at 15% 12%, rgba(102, 134, 235, 0.24), transparent 45%), " +
      "radial-gradient(circle at 85% 18%, rgba(132, 102, 214, 0.2), transparent 48%), " +
      "linear-gradient(155deg, #090e1a 0%, #10182b 52%, #070b14 100%)",
    text: "#f3f5fa",
    muted: "#9aa4bc",
    glassBg: "rgba(18, 26, 46, 0.64)",
    glassSurface:
      "linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 55%, rgba(15, 22, 40, 0.46) 100%)",
    glassBorder: "rgba(162, 188, 242, 0.18)",
    glassBorderStrong: "rgba(184, 206, 252, 0.32)",
    glassHighlight:
      "inset 0 1px 0 rgba(255, 255, 255, 0.2), inset 0 -1px 0 rgba(0, 0, 0, 0.25)",
    inputBg: "rgba(7, 11, 20, 0.52)",
    accent: "#91baff",
    isLight: false
  }
};

function getTimePhase(date = new Date()) {
  const time = date.getHours() + date.getMinutes() / 60;
  if (time >= 5 && time < 11) return TIME_PHASES.morning;
  if (time >= 11 && time < 15.5) return TIME_PHASES.day;
  if (time >= 15.5 && time < 18.5) return TIME_PHASES.sunset;
  return TIME_PHASES.night;
}

function getAdaptiveChartPalette(phase = getTimePhase()) {
  const isLight = Boolean(phase && phase.isLight);
  return {
    isLight,
    tickX: isLight ? "#1a2436" : "#dbe2f0",
    tickY: isLight ? "#2e3c52" : "#9aa4bc",
    grid: isLight ? "rgba(20, 28, 42, 0.18)" : "rgba(255, 255, 255, 0.09)",
    barBg: isLight
      ? ["rgba(24, 36, 58, 0.88)", "rgba(30, 88, 168, 0.86)", "rgba(86, 52, 148, 0.86)"]
      : ["rgba(255, 255, 255, 0.85)", "rgba(150, 180, 255, 0.85)", "rgba(180, 150, 255, 0.85)"],
    barBorder: isLight
      ? ["#0f172a", "#174282", "#3e2275"]
      : ["#ffffff", "#96b4ff", "#b496ff"],
    lineStroke: isLight ? "#154c96" : "#91baff",
    lineFill: isLight ? "rgba(21, 76, 150, 0.22)" : "rgba(145, 186, 255, 0.18)",
    pointBg: isLight ? "#154c96" : "#ffffff",
    pointBorder: isLight ? "#ffffff" : "#91baff"
  };
}

function refreshChartTheme(phase) {
  const palette = getAdaptiveChartPalette(phase);

  if (typeof analyticsChart !== "undefined" && analyticsChart) {
    const ds = analyticsChart.data.datasets[0];
    if (ds) {
      ds.backgroundColor = palette.barBg;
      ds.borderColor = palette.barBorder;
      ds.borderWidth = palette.isLight ? 1.5 : 1;
    }
    if (analyticsChart.options.scales?.x?.ticks) {
      analyticsChart.options.scales.x.ticks.color = palette.tickX;
    }
    if (analyticsChart.options.scales?.y?.ticks) {
      analyticsChart.options.scales.y.ticks.color = palette.tickY;
    }
    if (analyticsChart.options.scales?.y?.grid) {
      analyticsChart.options.scales.y.grid.color = palette.grid;
    }
    analyticsChart.update("none");
  }

  if (typeof visitorChartInstance !== "undefined" && visitorChartInstance) {
    const ds = visitorChartInstance.data.datasets[0];
    if (ds) {
      ds.borderColor = palette.lineStroke;
      ds.backgroundColor = palette.lineFill;
      ds.pointBackgroundColor = palette.pointBg;
      ds.pointBorderColor = palette.pointBorder;
    }
    if (visitorChartInstance.options.scales?.x?.ticks) {
      visitorChartInstance.options.scales.x.ticks.color = palette.tickX;
    }
    if (visitorChartInstance.options.scales?.y?.ticks) {
      visitorChartInstance.options.scales.y.ticks.color = palette.tickY;
    }
    if (visitorChartInstance.options.scales?.y?.grid) {
      visitorChartInstance.options.scales.y.grid.color = palette.grid;
    }
    visitorChartInstance.update("none");
  }
}

function applyThemeVars(target, phase) {
  if (!target) return;
  target.classList.remove("theme-morning", "theme-day", "theme-sunset", "theme-night");
  target.classList.add(phase.theme);
  target.dataset.timeTheme = phase.theme;
  target.dataset.themeContrast = phase.isLight ? "light" : "dark";
  target.style.setProperty("--bg", phase.bg);
  target.style.setProperty("--dash-bg", phase.bg);
  target.style.setProperty("--white", phase.text);
  target.style.setProperty("--fg", phase.text);
  target.style.setProperty("--muted", phase.muted);
  target.style.setProperty("--panel", phase.glassBg);
  target.style.setProperty("--glass-surface", phase.glassSurface);
  target.style.setProperty("--dash-card-bg", phase.glassSurface);
  target.style.setProperty("--line", phase.glassBorder);
  target.style.setProperty("--dash-card-border", phase.glassBorder);
  target.style.setProperty("--line-strong", phase.glassBorderStrong);
  target.style.setProperty("--glass-highlight", phase.glassHighlight);
  target.style.setProperty("--input-bg", phase.inputBg);
  target.style.setProperty("--dash-accent", phase.accent);
  target.style.color = phase.text;
}

function syncTimeUI() {
  const phase = getTimePhase();
  applyThemeVars(document.documentElement, phase);
  applyThemeVars(document.body, phase);
  document.body.style.background = phase.bg;

  const screen = document.getElementById("loginView");
  const adminView = document.getElementById("adminView");
  const greetingEl = document.getElementById("greetingText");
  const loginBtn = document.getElementById("loginBtn");

  if (screen) applyThemeVars(screen, phase);
  if (adminView) {
    applyThemeVars(adminView, phase);
    adminView.style.background = phase.bg;
  }
  if (greetingEl) greetingEl.textContent = phase.greeting;
  if (loginBtn) {
    loginBtn.dataset.timeTheme = phase.theme;
    loginBtn.style.background = phase.accentBg;
    loginBtn.style.color = phase.accentText;
    loginBtn.style.borderColor = phase.accentBorder;
    loginBtn.style.boxShadow = phase.accentGlow;
  }

  refreshChartTheme(phase);
}

syncTimeUI();
setInterval(syncTimeUI, 60000);
