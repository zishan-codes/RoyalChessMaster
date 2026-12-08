/**
 * ChessMaster — LocalStorage Persistence, Profiles, Leaderboard & Achievements
 */
window.ChessStorage = (function () {
  const STORAGE_KEY = "royal_chessmaster_v1";

  const ACHIEVEMENTS = [
    { id: "first_win", icon: "🏆", title: "First Blood", desc: "Win your first chess match." },
    { id: "ai_slayer", icon: "🤖", title: "Silicon Slayer", desc: "Defeat the Computer on Medium or Hard." },
    { id: "hard_master", icon: "👑", title: "Grand Tactician", desc: "Defeat Stockfish on Hard difficulty." },
    { id: "streak_3", icon: "🔥", title: "On Fire", desc: "Reach a 3-game winning streak." },
    { id: "pvp_champ", icon: "⚔️", title: "Local Legend", desc: "Complete a Local 2-Player match." },
    { id: "puzzle_solver", icon: "🧩", title: "Puzzle Ace", desc: "Solve 3 tactical chess puzzles." },
    { id: "daily_hero", icon: "⚡", title: "Daily Warrior", desc: "Complete today's Daily Chess Challenge." },
    { id: "scholar", icon: "🎓", title: "Chess Scholar", desc: "Explore the Interactive Chess School." },
  ];

  function createProfile(name, avatar = "♔") {
    return {
      id: "p_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      name: name || "Strategist",
      avatar,
      wins: 0,
      losses: 0,
      draws: 0,
      aiWins: 0,
      pvpWins: 0,
      score: 1200,
      highestScore: 1200,
      currentStreak: 0,
      bestStreak: 0,
      puzzlesSolved: 0,
      solvedPuzzleIds: [],
      dailyCompletedDate: null,
      achievements: [],
      lastPlayedAt: Date.now(),
    };
  }

  function defaultState() {
    const mainProfile = createProfile("Grandmaster", "♔");
    return {
      activeProfileId: mainProfile.id,
      profiles: [mainProfile],
      matches: [],
      theme: "midnight-gold",
      settings: {
        sound: true,
        music: false,
        legalHints: true,
        coords: true,
        animations: true,
        autoFlip: false,
      },
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        profiles: Array.isArray(parsed.profiles) && parsed.profiles.length ? parsed.profiles : base.profiles,
        matches: Array.isArray(parsed.matches) ? parsed.matches : [],
      };
    } catch {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  function getActiveProfile() {
    let found = state.profiles.find((p) => p.id === state.activeProfileId);
    if (!found) {
      found = state.profiles[0];
      state.activeProfileId = found.id;
      save();
    }
    return found;
  }

  function getProfiles() {
    return state.profiles;
  }

  function setActiveProfile(id) {
    if (state.profiles.some((p) => p.id === id)) {
      state.activeProfileId = id;
      save();
    }
  }

  function addProfile(name, avatar = "♞") {
    const clean = (name || "").trim().slice(0, 18);
    if (!clean) return null;
    const existing = state.profiles.find((p) => p.name.toLowerCase() === clean.toLowerCase());
    if (existing) {
      state.activeProfileId = existing.id;
      save();
      return existing;
    }
    const created = createProfile(clean, avatar);
    state.profiles.push(created);
    state.activeProfileId = created.id;
    save();
    return created;
  }

  function ensurePlayerByName(name) {
    const clean = (name || "").trim().slice(0, 18);
    if (!clean) return getActiveProfile();
    let found = state.profiles.find((p) => p.name.toLowerCase() === clean.toLowerCase());
    if (!found) {
      const avatars = window.ChessPieces ? window.ChessPieces.AVATARS : ["♞"];
      found = createProfile(clean, avatars[state.profiles.length % avatars.length]);
      state.profiles.push(found);
      save();
    }
    return found;
  }

  function updateActiveProfile({ name, avatar }) {
    const p = getActiveProfile();
    if (typeof name === "string" && name.trim()) p.name = name.trim().slice(0, 20);
    if (typeof avatar === "string" && avatar) p.avatar = avatar;
    save();
    return p;
  }

  function unlockAchievement(profile, achId, unlockedNow) {
    if (!profile.achievements.includes(achId)) {
      profile.achievements.push(achId);
      const meta = ACHIEVEMENTS.find((a) => a.id === achId);
      if (meta && unlockedNow) unlockedNow.push(meta);
    }
  }

  function recordMatch({
    mode, // "ai" | "pvp"
    difficulty,
    outcome, // "win" | "loss" | "draw" (from active player perspective in AI, or winnerColor in PvP)
    winnerColor, // "w" | "b" | "draw"
    whiteName,
    blackName,
    movesCount,
    reason,
    timeControlLabel,
  }) {
    const unlockedNow = [];
    const active = getActiveProfile();
    let scoreDelta = 0;

    if (mode === "ai") {
      const diffMult = difficulty === "hard" ? 40 : difficulty === "medium" ? 25 : 15;
      if (outcome === "win") {
        active.wins += 1;
        active.aiWins += 1;
        active.currentStreak += 1;
        active.bestStreak = Math.max(active.bestStreak, active.currentStreak);
        scoreDelta = diffMult;
        active.score += scoreDelta;
        active.highestScore = Math.max(active.highestScore, active.score);
        unlockAchievement(active, "first_win", unlockedNow);
        if (difficulty === "medium" || difficulty === "hard") unlockAchievement(active, "ai_slayer", unlockedNow);
        if (difficulty === "hard") unlockAchievement(active, "hard_master", unlockedNow);
        if (active.currentStreak >= 3) unlockAchievement(active, "streak_3", unlockedNow);
      } else if (outcome === "loss") {
        active.losses += 1;
        active.currentStreak = 0;
        scoreDelta = -10;
        active.score = Math.max(800, active.score + scoreDelta);
      } else {
        active.draws += 1;
        scoreDelta = 5;
        active.score += scoreDelta;
        active.highestScore = Math.max(active.highestScore, active.score);
      }
      active.lastPlayedAt = Date.now();
    } else if (mode === "pvp") {
      const p1 = ensurePlayerByName(whiteName || active.name);
      const p2 = ensurePlayerByName(blackName || "Challenger");
      if (winnerColor === "w") {
        p1.wins += 1;
        p1.pvpWins += 1;
        p1.currentStreak += 1;
        p1.bestStreak = Math.max(p1.bestStreak, p1.currentStreak);
        p1.score += 20;
        p1.highestScore = Math.max(p1.highestScore, p1.score);
        p2.losses += 1;
        p2.currentStreak = 0;
        p2.score = Math.max(800, p2.score - 10);
        scoreDelta = 20;
      } else if (winnerColor === "b") {
        p2.wins += 1;
        p2.pvpWins += 1;
        p2.currentStreak += 1;
        p2.bestStreak = Math.max(p2.bestStreak, p2.currentStreak);
        p2.score += 20;
        p2.highestScore = Math.max(p2.highestScore, p2.score);
        p1.losses += 1;
        p1.currentStreak = 0;
        p1.score = Math.max(800, p1.score - 10);
        scoreDelta = 20;
      } else {
        p1.draws += 1;
        p2.draws += 1;
        p1.score += 5;
        p2.score += 5;
        scoreDelta = 5;
      }
      p1.lastPlayedAt = Date.now();
      p2.lastPlayedAt = Date.now();
      unlockAchievement(p1, "pvp_champ", unlockedNow);
      if (winnerColor === "w") unlockAchievement(p1, "first_win", unlockedNow);
      if (p1.currentStreak >= 3) unlockAchievement(p1, "streak_3", unlockedNow);
    }

    state.matches.unshift({
      id: "m_" + Date.now(),
      date: new Date().toISOString(),
      mode,
      difficulty: difficulty || "local",
      outcome: mode === "ai" ? outcome : winnerColor === "draw" ? "draw" : "win",
      winnerName:
        winnerColor === "draw"
          ? "Draw"
          : winnerColor === "w"
          ? whiteName
          : blackName,
      whiteName,
      blackName,
      movesCount,
      reason,
      timeControlLabel,
      scoreDelta,
    });
    state.matches = state.matches.slice(0, 40);
    save();
    return { scoreDelta, unlockedNow };
  }

  function recordPuzzleSolved(puzzleId, isDaily, todayKey) {
    const active = getActiveProfile();
    const unlockedNow = [];
    if (!active.solvedPuzzleIds.includes(puzzleId)) {
      active.solvedPuzzleIds.push(puzzleId);
      active.puzzlesSolved = active.solvedPuzzleIds.length;
      active.score += 15;
      active.highestScore = Math.max(active.highestScore, active.score);
    }
    if (isDaily) {
      active.dailyCompletedDate = todayKey;
      unlockAchievement(active, "daily_hero", unlockedNow);
    }
    if (active.puzzlesSolved >= 3) {
      unlockAchievement(active, "puzzle_solver", unlockedNow);
    }
    save();
    return unlockedNow;
  }

  function markScholarVisited() {
    const active = getActiveProfile();
    if (!active.achievements.includes("scholar")) {
      active.achievements.push("scholar");
      save();
    }
  }

  function getSettings() {
    return state.settings;
  }

  function updateSetting(key, val) {
    state.settings[key] = val;
    save();
  }

  function getTheme() {
    return state.theme;
  }

  function setTheme(themeId) {
    state.theme = themeId;
    save();
  }

  function getMatches() {
    return state.matches;
  }

  function resetAll() {
    state = defaultState();
    save();
  }

  return {
    ACHIEVEMENTS,
    getActiveProfile,
    getProfiles,
    setActiveProfile,
    addProfile,
    updateActiveProfile,
    recordMatch,
    recordPuzzleSolved,
    markScholarVisited,
    getSettings,
    updateSetting,
    getTheme,
    setTheme,
    getMatches,
    resetAll,
  };
})();
