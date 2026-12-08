/**
 * ChessMaster — Application Router, Screen Controllers & Initialization
 */
window.ChessApp = (function () {
  const SCREEN_TITLES = {
    home: "Main Menu",
    play: "Play Game",
    mode: "Game Mode Selection",
    difficulty: "Difficulty Selection",
    arena: "Chess Arena",
    leaderboard: "Leaderboard",
    learn: "Interactive Chess School",
    themes: "Theme Gallery",
    profile: "Player Profile",
    settings: "Settings",
    results: "Match Results",
  };

  let currentScreen = "home";
  let navHistory = [];
  let selectedDifficulty = "medium";
  let aiModeConfig = { difficulty: "medium", timeSeconds: 600, color: "w" };
  let pvpTimeSeconds = 600;
  let lbFilter = "all";
  let confirmCallback = null;

  function init() {
    injectBrandArtwork();
    spawnAmbientChessSymbols();

    window.ChessThemes.applyTheme(window.ChessStorage.getTheme());
    window.ChessThemes.populateSelect(document.getElementById("arena-theme-select"));

    window.ChessArena.init();
    window.ChessLearn.init();

    bindNavigation();
    bindHomeAndPlay();
    bindModeAndDifficulty();
    bindArenaQuickActions();
    bindLeaderboard();
    bindProfile();
    bindSettings();
    bindModals();

    applySettingsToDOM();
    refreshAllViews();
  }

  function injectBrandArtwork() {
    const logoSvg = window.ChessPieces.getLogoSvg();
    const sbLogo = document.getElementById("sidebar-logo");
    const homeLogo = document.getElementById("home-logo");
    if (sbLogo) sbLogo.innerHTML = logoSvg;
    if (homeLogo) homeLogo.innerHTML = logoSvg;

    const k = document.getElementById("hero-piece-king");
    const q = document.getElementById("hero-piece-queen");
    const n = document.getElementById("hero-piece-knight");
    if (k) k.innerHTML = window.ChessPieces.getPieceSvg("w", "k");
    if (q) q.innerHTML = window.ChessPieces.getPieceSvg("b", "q");
    if (n) n.innerHTML = window.ChessPieces.getPieceSvg("w", "n");
  }

  function spawnAmbientChessSymbols() {
    const container = document.getElementById("floating-pieces");
    if (!container) return;
    const symbols = ["♔", "♕", "♖", "♗", "♘", "♙", "♚", "♛", "♞"];
    let html = "";
    for (let i = 0; i < 14; i++) {
      const sym = symbols[i % symbols.length];
      const left = Math.round((i * 7.3 + 4) % 94);
      const top = Math.round((i * 13.7 + 8) % 90);
      const size = 24 + (i % 4) * 12;
      const dur = 12 + (i % 5) * 4;
      const delay = -(i * 1.8);
      html += `<span class="float-symbol" style="left:${left}%;top:${top}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s">${sym}</span>`;
    }
    container.innerHTML = html;
  }

  function navigateTo(screenId, pushHistory = true) {
    if (!SCREEN_TITLES[screenId]) return;
    if (pushHistory && currentScreen !== screenId) {
      navHistory.push(currentScreen);
      if (navHistory.length > 20) navHistory.shift();
    }
    currentScreen = screenId;

    document.querySelectorAll(".screen").forEach((s) => {
      s.classList.toggle("active", s.dataset.screen === screenId);
    });

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === screenId);
    });

    document.body.classList.toggle("in-arena", screenId === "arena");

    const titleEl = document.getElementById("screen-header-title");
    if (titleEl) titleEl.textContent = SCREEN_TITLES[screenId];

    const backBtn = document.getElementById("global-back-btn");
    if (backBtn) backBtn.classList.toggle("hidden", screenId === "home");

    if (screenId === "learn") {
      window.ChessStorage.markScholarVisited();
    }

    refreshAllViews();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function goBack() {
    if (navHistory.length > 0) {
      const prev = navHistory.pop();
      navigateTo(prev, false);
    } else {
      navigateTo("home", false);
    }
  }

  function bindNavigation() {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", () => {
        window.ChessAudio.playClick();
        navigateTo(el.dataset.nav);
      });
    });

    document.getElementById("global-back-btn")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      goBack();
    });
  }

  function bindHomeAndPlay() {
    document.getElementById("tile-vs-ai")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      navigateTo("difficulty");
    });

    document.getElementById("tile-vs-friend")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      navigateTo("mode");
    });

    const startDaily = () => {
      window.ChessAudio.playClick();
      const puzzle = window.ChessPuzzles.getDailyPuzzle();
      window.ChessArena.startMatch({ mode: "puzzle", puzzle });
    };

    document.getElementById("btn-hero-daily")?.addEventListener("click", startDaily);
    document.getElementById("tile-daily-card")?.addEventListener("click", startDaily);
    document.getElementById("btn-play-daily")?.addEventListener("click", startDaily);

    document.getElementById("btn-quick-play")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      window.ChessArena.startMatch({
        mode: "ai",
        difficulty: "medium",
        playerColor: "w",
        timeSeconds: 600,
      });
    });
  }

  function bindModeAndDifficulty() {
    // Mode AI segmented pills
    document.querySelectorAll("#mode-ai-difficulty .seg-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#mode-ai-difficulty .seg-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        aiModeConfig.difficulty = btn.dataset.diff;
      });
    });

    document.querySelectorAll("#mode-ai-time .seg-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#mode-ai-time .seg-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        aiModeConfig.timeSeconds = Number(btn.dataset.time);
      });
    });

    document.querySelectorAll("#mode-ai-color .seg-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#mode-ai-color .seg-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        aiModeConfig.color = btn.dataset.color;
      });
    });

    document.getElementById("btn-start-ai-mode")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      window.ChessArena.startMatch({
        mode: "ai",
        difficulty: aiModeConfig.difficulty,
        playerColor: aiModeConfig.color,
        timeSeconds: aiModeConfig.timeSeconds,
      });
    });

    // Mode PvP controls
    document.querySelectorAll("#mode-pvp-time .seg-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#mode-pvp-time .seg-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        pvpTimeSeconds = Number(btn.dataset.time);
      });
    });

    document.getElementById("btn-start-pvp-mode")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      const active = window.ChessStorage.getActiveProfile();
      const p1 = document.getElementById("p1-name-input").value.trim() || active.name;
      const p2 = document.getElementById("p2-name-input").value.trim() || "Challenger";
      const autoFlip = document.getElementById("mode-autoflip-toggle").checked;
      window.ChessArena.startMatch({
        mode: "pvp",
        whiteName: p1,
        blackName: p2,
        timeSeconds: pvpTimeSeconds,
        autoFlip,
      });
    });

    // Difficulty screen cards
    const diffNames = {
      easy: "EASY — Beginner (~900 ELO)",
      medium: "MEDIUM — Intermediate (~1500 ELO)",
      hard: "HARD — Advanced (~2200+ ELO)",
    };

    document.querySelectorAll(".diff-card").forEach((card) => {
      card.addEventListener("click", () => {
        window.ChessAudio.playClick();
        selectedDifficulty = card.dataset.difficulty;
        document.querySelectorAll(".diff-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        document.getElementById("selected-diff-summary").textContent = diffNames[selectedDifficulty];
      });
    });

    document.getElementById("btn-launch-diff-match")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      const timeSeconds = Number(document.getElementById("diff-time-select").value);
      window.ChessArena.startMatch({
        mode: "ai",
        difficulty: selectedDifficulty,
        playerColor: "w",
        timeSeconds,
      });
    });
  }

  function bindArenaQuickActions() {
    document.getElementById("arena-theme-select")?.addEventListener("change", (e) => {
      window.ChessThemes.applyTheme(e.target.value);
      toast(`Theme applied: ${window.ChessThemes.THEMES.find((t) => t.id === e.target.value)?.name || ""}`);
    });

    document.getElementById("themes-grid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-apply-theme]");
      if (!btn) return;
      window.ChessAudio.playClick();
      const theme = window.ChessThemes.applyTheme(btn.dataset.applyTheme);
      toast(`Theme applied: ${theme.name}`);
    });

    const toggleSound = () => {
      const s = window.ChessStorage.getSettings();
      window.ChessStorage.updateSetting("sound", !s.sound);
      applySettingsToDOM();
      window.ChessAudio.playClick();
    };

    document.getElementById("btn-arena-sound")?.addEventListener("click", toggleSound);
    document.getElementById("sidebar-sound-btn")?.addEventListener("click", toggleSound);
    document.getElementById("top-sound-btn")?.addEventListener("click", toggleSound);

    document.getElementById("sidebar-music-btn")?.addEventListener("click", () => {
      const s = window.ChessStorage.getSettings();
      window.ChessStorage.updateSetting("music", !s.music);
      applySettingsToDOM();
      window.ChessAudio.syncMusic();
    });

    // Results Screen Actions
    document.getElementById("btn-res-rematch")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      window.ChessArena.restartMatch();
    });
    document.getElementById("btn-res-review")?.addEventListener("click", () => {
      window.ChessAudio.playClick();
      navigateTo("arena");
    });
  }

  function bindLeaderboard() {
    document.querySelectorAll("[data-lb-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.ChessAudio.playClick();
        lbFilter = btn.dataset.lbFilter;
        document.querySelectorAll("[data-lb-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderLeaderboard();
      });
    });
  }

  function bindProfile() {
    const picker = document.getElementById("profile-avatar-picker");
    if (picker) {
      picker.innerHTML = window.ChessPieces.AVATARS.map(
        (av) => `<button class="avatar-option" data-avatar="${av}" type="button">${av}</button>`
      ).join("");

      picker.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-avatar]");
        if (!btn) return;
        window.ChessStorage.updateActiveProfile({ avatar: btn.dataset.avatar });
        window.ChessAudio.playClick();
        refreshAllViews();
      });
    }

    document.getElementById("btn-save-profile")?.addEventListener("click", () => {
      const name = document.getElementById("profile-name-input").value.trim();
      if (!name) {
        toast("Please enter a valid player name.");
        return;
      }
      window.ChessStorage.updateActiveProfile({ name });
      window.ChessAudio.playClick();
      refreshAllViews();
      toast("Profile updated!");
    });

    document.getElementById("profile-switcher")?.addEventListener("change", (e) => {
      window.ChessStorage.setActiveProfile(e.target.value);
      refreshAllViews();
      toast(`Switched to ${window.ChessStorage.getActiveProfile().name}`);
    });

    document.getElementById("btn-new-profile")?.addEventListener("click", () => {
      document.getElementById("new-player-name-input").value = "";
      document.getElementById("new-player-modal").classList.remove("hidden");
    });

    document.getElementById("new-player-cancel")?.addEventListener("click", () => {
      document.getElementById("new-player-modal").classList.add("hidden");
    });

    document.getElementById("new-player-create")?.addEventListener("click", () => {
      const name = document.getElementById("new-player-name-input").value.trim();
      if (!name) {
        toast("Enter a player name first.");
        return;
      }
      window.ChessStorage.addProfile(name);
      document.getElementById("new-player-modal").classList.add("hidden");
      refreshAllViews();
      toast(`Profile created: ${name}`);
    });
  }

  function bindSettings() {
    const map = [
      ["set-sound", "sound"],
      ["set-music", "music"],
      ["set-legal-hints", "legalHints"],
      ["set-coords", "coords"],
      ["set-animations", "animations"],
      ["set-autoflip", "autoFlip"],
    ];

    map.forEach(([elId, key]) => {
      document.getElementById(elId)?.addEventListener("change", (e) => {
        window.ChessStorage.updateSetting(key, e.target.checked);
        applySettingsToDOM();
        if (key === "music") window.ChessAudio.syncMusic();
        if (currentScreen === "arena") window.ChessArena.renderAll();
      });
    });

    document.getElementById("btn-reset-storage")?.addEventListener("click", () => {
      showConfirm(
        "Reset All Local Data?",
        "All local profiles, leaderboard rankings, achievements, and match history will be permanently cleared.",
        () => {
          window.ChessStorage.resetAll();
          window.ChessThemes.applyTheme("midnight-gold");
          applySettingsToDOM();
          refreshAllViews();
          toast("Local data has been reset.");
        }
      );
    });
  }

  function bindModals() {
    document.getElementById("confirm-cancel-btn")?.addEventListener("click", () => {
      document.getElementById("confirm-modal").classList.add("hidden");
      confirmCallback = null;
    });
    document.getElementById("confirm-ok-btn")?.addEventListener("click", () => {
      document.getElementById("confirm-modal").classList.add("hidden");
      if (confirmCallback) {
        const fn = confirmCallback;
        confirmCallback = null;
        fn();
      }
    });
  }

  function showConfirm(title, message, onConfirm) {
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;
    confirmCallback = onConfirm;
    document.getElementById("confirm-modal").classList.remove("hidden");
  }

  function applySettingsToDOM() {
    const s = window.ChessStorage.getSettings();
    const bindCheck = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.checked = !!val;
    };
    bindCheck("set-sound", s.sound);
    bindCheck("set-music", s.music);
    bindCheck("set-legal-hints", s.legalHints);
    bindCheck("set-coords", s.coords);
    bindCheck("set-animations", s.animations);
    bindCheck("set-autoflip", s.autoFlip);
    bindCheck("mode-autoflip-toggle", s.autoFlip);

    document.body.classList.toggle("no-animations", !s.animations);

    const soundIcon = s.sound ? "🔊" : "🔇";
    ["sidebar-sound-btn", "top-sound-btn", "arena-sound-icon"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = soundIcon;
        el.classList.toggle("muted", !s.sound);
      }
    });

    const musicBtn = document.getElementById("sidebar-music-btn");
    if (musicBtn) {
      musicBtn.classList.toggle("muted", !s.music);
    }
  }

  function refreshAllViews() {
    const p = window.ChessStorage.getActiveProfile();
    const daily = window.ChessPuzzles.getDailyPuzzle();
    const dailyDone = p.dailyCompletedDate === daily.dateKey;

    // Sidebar & Home Stats
    document.getElementById("sidebar-avatar").textContent = p.avatar;
    document.getElementById("sidebar-player-name").textContent = p.name;
    document.getElementById("sidebar-player-score").textContent = `${p.score} pts • ${p.currentStreak} streak`;

    document.getElementById("home-welcome-msg").textContent =
      `Welcome back, ${p.name}! Challenge Stockfish AI, solve today's puzzle, or duel a friend locally.`;
    document.getElementById("home-stat-score").textContent = String(p.score);
    document.getElementById("home-stat-wins").textContent = String(p.wins);
    document.getElementById("home-stat-streak").textContent = `${p.currentStreak} 🔥`;
    document.getElementById("home-stat-puzzles").textContent = String(p.puzzlesSolved);
    document.getElementById("home-daily-status").textContent = dailyDone ? "Completed today ✓" : `${daily.title} (${daily.theme})`;

    const p1Input = document.getElementById("p1-name-input");
    if (p1Input && !p1Input.value) p1Input.value = p.name;

    renderPuzzleBank();
    renderLeaderboard();
    renderProfile();
  }

  function renderPuzzleBank() {
    const grid = document.getElementById("puzzle-list-grid");
    const pill = document.getElementById("puzzle-progress-pill");
    if (!grid) return;

    const p = window.ChessStorage.getActiveProfile();
    const puzzles = window.ChessPuzzles.getAll();
    if (pill) pill.textContent = `${p.solvedPuzzleIds.length} / ${puzzles.length} Solved`;

    grid.innerHTML = puzzles
      .map((pz) => {
        const solved = p.solvedPuzzleIds.includes(pz.id);
        return `
        <button class="puzzle-card ${solved ? "solved" : ""}" data-puzzle-id="${pz.id}">
          <div class="puzzle-card-top">
            <span>${pz.theme}</span>
            <span>${solved ? "✓ Solved" : pz.difficulty}</span>
          </div>
          <strong>${pz.title}</strong>
          <span class="muted-text">${pz.prompt.slice(0, 48)}...</span>
        </button>
      `;
      })
      .join("");

    grid.querySelectorAll("[data-puzzle-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.ChessAudio.playClick();
        const pz = window.ChessPuzzles.getById(btn.dataset.puzzleId);
        window.ChessArena.startMatch({ mode: "puzzle", puzzle: pz });
      });
    });
  }

  function renderLeaderboard() {
    const podiumEl = document.getElementById("leaderboard-podium");
    const listEl = document.getElementById("leaderboard-list");
    const countEl = document.getElementById("lb-count-label");
    if (!podiumEl || !listEl) return;

    const active = window.ChessStorage.getActiveProfile();
    let profiles = [...window.ChessStorage.getProfiles()];

    // Sort based on filter
    if (lbFilter === "recent") {
      profiles.sort((a, b) => (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0));
    } else if (lbFilter === "ai") {
      profiles.sort((a, b) => b.aiWins - a.aiWins || b.score - a.score);
    } else if (lbFilter === "pvp") {
      profiles.sort((a, b) => b.pvpWins - a.pvpWins || b.score - a.score);
    } else {
      profiles.sort((a, b) => b.score - a.score || b.wins - a.wins);
    }

    if (countEl) countEl.textContent = `${profiles.length} Local ${profiles.length === 1 ? "Player" : "Players"}`;

    const crowns = ["👑", "🥈", "🥉"];
    podiumEl.innerHTML = profiles
      .slice(0, 3)
      .map((pl, idx) => {
        const total = pl.wins + pl.losses + pl.draws;
        const pct = total ? Math.round((pl.wins / total) * 100) : 0;
        return `
        <article class="podium-card glass-panel rank-${idx + 1}">
          <div class="podium-crown">${crowns[idx]}</div>
          <div class="avatar-badge">${pl.avatar}</div>
          <strong>${pl.name}</strong>
          <div class="podium-score">${pl.score} pts</div>
          <span class="muted-text">${pl.wins}W • ${pct}% Win • ${pl.currentStreak}🔥</span>
        </article>
      `;
      })
      .join("");

    listEl.innerHTML = profiles
      .map((pl, idx) => {
        const total = pl.wins + pl.losses + pl.draws;
        const pct = total ? Math.round((pl.wins / total) * 100) : 0;
        const isMe = pl.id === active.id;
        return `
        <div class="rank-row ${isMe ? "current-user" : ""}">
          <div class="rank-left">
            <span class="rank-pos">#${idx + 1}</span>
            <div class="avatar-badge small">${pl.avatar}</div>
            <div>
              <strong>${pl.name} ${isMe ? "(You)" : ""}</strong>
              <div class="muted-text">Best: ${pl.highestScore} pts</div>
            </div>
          </div>
          <div class="rank-metrics">
            <span><strong>${pl.wins}</strong>W</span>
            <span><strong>${pl.losses}</strong>L</span>
            <span><strong>${pl.draws}</strong>D</span>
            <span><strong>${total}</strong> Games</span>
            <span><strong>${pct}%</strong> Win</span>
            <span><strong>${pl.currentStreak}</strong>🔥 Streak</span>
          </div>
        </div>
      `;
      })
      .join("");
  }

  function renderProfile() {
    const p = window.ChessStorage.getActiveProfile();
    const total = p.wins + p.losses + p.draws;
    const pct = total ? Math.round((p.wins / total) * 100) : 0;

    document.getElementById("profile-avatar-preview").textContent = p.avatar;
    document.getElementById("profile-name-input").value = p.name;
    document.getElementById("profile-rank-title").textContent =
      p.score >= 1500 ? "Royal Grandmaster" : p.score >= 1300 ? "Tactical Master" : "Apprentice Strategist";

    document.querySelectorAll(".avatar-option").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.avatar === p.avatar);
    });

    const switcher = document.getElementById("profile-switcher");
    if (switcher) {
      switcher.innerHTML = window.ChessStorage.getProfiles()
        .map((prof) => `<option value="${prof.id}" ${prof.id === p.id ? "selected" : ""}>${prof.avatar} ${prof.name}</option>`)
        .join("");
    }

    document.getElementById("prof-total-games").textContent = String(total);
    document.getElementById("prof-wins").textContent = `${p.wins} (${pct}%)`;
    document.getElementById("prof-high-score").textContent = String(p.highestScore);
    document.getElementById("prof-streak").textContent = `${p.currentStreak} / ${p.bestStreak}`;
    document.getElementById("prof-wld-summary").textContent = `${p.wins}W • ${p.draws}D • ${p.losses}L`;

    const winW = total ? (p.wins / total) * 100 : 34;
    const drawW = total ? (p.draws / total) * 100 : 33;
    const lossW = total ? (p.losses / total) * 100 : 33;
    document.getElementById("wld-win-bar").style.width = `${winW}%`;
    document.getElementById("wld-draw-bar").style.width = `${drawW}%`;
    document.getElementById("wld-loss-bar").style.width = `${lossW}%`;

    // Achievements
    const achGrid = document.getElementById("achievements-grid");
    const unlockedCount = p.achievements.length;
    document.getElementById("prof-ach-count").textContent = `${unlockedCount} / ${window.ChessStorage.ACHIEVEMENTS.length} Unlocked`;

    if (achGrid) {
      achGrid.innerHTML = window.ChessStorage.ACHIEVEMENTS.map((a) => {
        const unlocked = p.achievements.includes(a.id);
        return `
          <div class="ach-card ${unlocked ? "unlocked" : ""}">
            <span class="ach-icon">${a.icon}</span>
            <strong>${a.title}</strong>
            <p>${a.desc}</p>
          </div>
        `;
      }).join("");
    }

    // Match History
    const histEl = document.getElementById("match-history-list");
    const matches = window.ChessStorage.getMatches().slice(0, 20);
    if (histEl) {
      if (!matches.length) {
        histEl.innerHTML = `<div class="empty-moves">Play a match to record your first game in Match History!</div>`;
      } else {
        histEl.innerHTML = matches
          .map(
            (m) => `
          <div class="match-row">
            <div>
              <strong>${m.whiteName} vs ${m.blackName}</strong>
              <div class="muted-text">${m.reason} • ${m.movesCount} moves • ${m.timeControlLabel}</div>
            </div>
            <span class="match-badge ${m.outcome}">${m.outcome.toUpperCase()}</span>
          </div>
        `
          )
          .join("");
      }
    }
  }

  function toast(msg) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    navigateTo,
    showConfirm,
    toast,
    refreshAllViews,
  };
})();
