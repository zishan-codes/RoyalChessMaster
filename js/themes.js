/**
 * ChessMaster — 8 Luxury & Gaming Board Themes Registry & Live Switcher
 */
window.ChessThemes = (function () {
  const THEMES = [
    {
      id: "midnight-gold",
      name: "Midnight Gold",
      subtitle: "Dark navy & warm royal gold",
      light: "#e7dfc8",
      dark: "#223054",
      accent: "#f59e0b",
      secondary: "#7c3aed",
      border: "rgba(245, 158, 11, 0.7)",
    },
    {
      id: "emerald-forest",
      name: "Emerald Forest",
      subtitle: "Deep pine & emerald glow",
      light: "#e2efe4",
      dark: "#1d5c46",
      accent: "#10b981",
      secondary: "#06b6d4",
      border: "rgba(16, 185, 129, 0.75)",
    },
    {
      id: "ocean-breeze",
      name: "Ocean Breeze",
      subtitle: "Vibrant cyan & deep sea",
      light: "#daf1f8",
      dark: "#145074",
      accent: "#06b6d4",
      secondary: "#3b82f6",
      border: "rgba(34, 211, 238, 0.75)",
    },
    {
      id: "royal-purple",
      name: "Royal Purple",
      subtitle: "Electric violet & soft lavender",
      light: "#ebe3ff",
      dark: "#4c2889",
      accent: "#8b5cf6",
      secondary: "#ec4899",
      border: "rgba(167, 139, 250, 0.75)",
    },
    {
      id: "sunset-royale",
      name: "Sunset Royale",
      subtitle: "Coral, orange & twilight plum",
      light: "#fde8dc",
      dark: "#6d2859",
      accent: "#fb7185",
      secondary: "#f97316",
      border: "rgba(251, 113, 133, 0.75)",
    },
    {
      id: "classic-wood",
      name: "Classic Wood",
      subtitle: "Traditional maple & walnut",
      light: "#edd6b4",
      dark: "#8c5332",
      accent: "#d97706",
      secondary: "#f59e0b",
      border: "rgba(217, 155, 82, 0.75)",
    },
    {
      id: "marble-luxe",
      name: "Marble Luxe",
      subtitle: "Alabaster white & slate stone",
      light: "#f3f5f8",
      dark: "#5e6b7c",
      accent: "#94a3b8",
      secondary: "#38bdf8",
      border: "rgba(226, 232, 240, 0.7)",
    },
    {
      id: "cyber-neon",
      name: "Cyber Neon",
      subtitle: "Futuristic cyan & neon magenta",
      light: "#222949",
      dark: "#0d1226",
      accent: "#22d3ee",
      secondary: "#ec4899",
      border: "rgba(34, 211, 238, 0.85)",
    },
  ];

  function applyTheme(themeId) {
    const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
    document.documentElement.setAttribute("data-theme", theme.id);
    window.ChessStorage.setTheme(theme.id);

    const topName = document.getElementById("top-theme-name");
    const setName = document.getElementById("set-current-theme-label");
    const arenaSel = document.getElementById("arena-theme-select");

    if (topName) topName.textContent = theme.name;
    if (setName) setName.textContent = theme.name;
    if (arenaSel && arenaSel.value !== theme.id) arenaSel.value = theme.id;

    renderGallery();
    return theme;
  }

  function renderGallery() {
    const grid = document.getElementById("themes-grid");
    if (!grid) return;
    const currentId = window.ChessStorage.getTheme();

    const miniPieces = {
      "0,0": "♜",
      "0,3": "♛",
      "1,1": "♟",
      "2,2": "♘",
      "3,0": "♖",
      "3,3": "♔",
    };

    grid.innerHTML = THEMES.map((t) => {
      const isActive = t.id === currentId;
      let squaresHtml = "";
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const isLight = (r + c) % 2 === 0;
          const piece = miniPieces[`${r},${c}`] || "";
          const textColor = piece && piece.charCodeAt(0) < 9818 ? "#f8fafc" : "#111827";
          const shadow = "0 1px 3px rgba(0,0,0,0.45)";
          squaresHtml += `<div class="theme-mini-sq" style="background:${isLight ? t.light : t.dark};color:${textColor};text-shadow:${shadow}">${piece}</div>`;
        }
      }
      return `
        <article class="theme-card glass-panel ${isActive ? "active-theme" : ""}">
          <div class="theme-mini-board" style="border-color:${t.border}">${squaresHtml}</div>
          <div class="theme-card-head">
            <div>
              <h3>${t.name}</h3>
              <p class="muted-text">${t.subtitle}</p>
            </div>
            <div class="theme-swatches">
              <span class="swatch-dot" style="background:${t.light}"></span>
              <span class="swatch-dot" style="background:${t.dark}"></span>
              <span class="swatch-dot" style="background:${t.accent}"></span>
            </div>
          </div>
          <button class="${isActive ? "btn-cyan" : "btn-secondary"} full-width" data-apply-theme="${t.id}">
            ${isActive ? "✓ Active Theme" : "Apply Theme"}
          </button>
        </article>
      `;
    }).join("");
  }

  function populateSelect(selectEl) {
    if (!selectEl) return;
    const current = window.ChessStorage.getTheme();
    selectEl.innerHTML = THEMES.map(
      (t) => `<option value="${t.id}" ${t.id === current ? "selected" : ""}>${t.name}</option>`
    ).join("");
  }

  return {
    THEMES,
    applyTheme,
    renderGallery,
    populateSelect,
  };
})();
