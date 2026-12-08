/**
 * ChessMaster — Chess Arena Controller
 * Manages board rendering, chess.js rules, Stockfish AI turns, timers,
 * promotion modal, captures, undo, pause, confetti, and results.
 */
window.ChessArena = (function () {
  const PIECE_WEIGHTS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const STARTING_COUNTS = { p: 8, n: 2, b: 2, r: 2, q: 1 };

  let chess = null;
  let config = null; // { mode: 'ai'|'pvp'|'puzzle', ... }
  let orientation = "w";
  let selectedSq = null;
  let lastMove = null;
  let hintSquares = [];
  let isPaused = false;
  let isAIThinking = false;
  let gameEnded = false;
  let pendingPromo = null;

  let clocks = { w: 600, b: 600 };
  let clockInterval = null;
  let matchStartTime = 0;

  function startMatch(newConfig) {
    window.ChessAIEngine.stopSearch();
    stopClock();

    const activeProfile = window.ChessStorage.getActiveProfile();
    const settings = window.ChessStorage.getSettings();

    let playerColor = newConfig.playerColor || "w";
    if (playerColor === "random") {
      playerColor = Math.random() < 0.5 ? "w" : "b";
    }

    config = {
      mode: newConfig.mode || "ai",
      difficulty: newConfig.difficulty || "medium",
      playerColor,
      timeSeconds: Number(newConfig.timeSeconds ?? 600),
      whiteName:
        newConfig.mode === "pvp"
          ? newConfig.whiteName || activeProfile.name
          : playerColor === "w"
          ? activeProfile.name
          : `Stockfish (${capitalize(newConfig.difficulty || "medium")})`,
      blackName:
        newConfig.mode === "pvp"
          ? newConfig.blackName || "Challenger"
          : playerColor === "b"
          ? activeProfile.name
          : `Stockfish (${capitalize(newConfig.difficulty || "medium")})`,
      autoFlip: newConfig.autoFlip ?? settings.autoFlip,
      puzzle: newConfig.puzzle || null,
    };

    chess = config.mode === "puzzle" && config.puzzle
      ? new window.Chess(config.puzzle.fen)
      : new window.Chess();

    orientation = config.mode === "ai" ? config.playerColor : chess.turn();
    selectedSq = null;
    lastMove = null;
    hintSquares = [];
    isPaused = false;
    isAIThinking = false;
    gameEnded = false;
    pendingPromo = null;
    matchStartTime = Date.now();

    clocks = {
      w: config.timeSeconds,
      b: config.timeSeconds,
    };

    document.getElementById("arena-pause-overlay")?.classList.add("hidden");
    updatePauseButton();
    setupPuzzleBanner();
    updateEngineBadge();
    renderAll();

    if (config.mode !== "puzzle" && config.timeSeconds > 0) {
      startClock();
    }

    window.ChessApp.navigateTo("arena");

    // If AI plays White, trigger AI first move
    if (config.mode === "ai" && config.playerColor === "b") {
      triggerAIMove();
    }
  }

  function capitalize(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  function setupPuzzleBanner() {
    const banner = document.getElementById("puzzle-arena-banner");
    if (!banner) return;
    if (config.mode === "puzzle" && config.puzzle) {
      banner.classList.remove("hidden");
      document.getElementById("puzzle-banner-tag").textContent = config.puzzle.isDaily
        ? "⚡ DAILY CHALLENGE"
        : `🧩 ${config.puzzle.theme.toUpperCase()}`;
      document.getElementById("puzzle-banner-title").textContent = config.puzzle.title;
      document.getElementById("puzzle-banner-prompt").textContent = config.puzzle.prompt;
    } else {
      banner.classList.add("hidden");
    }
  }

  function updateEngineBadge() {
    const badge = document.getElementById("arena-engine-badge");
    if (!badge) return;
    if (config.mode === "ai") {
      badge.textContent = `${window.ChessAIEngine.getEngineLabel()} • ${capitalize(config.difficulty)}`;
    } else if (config.mode === "pvp") {
      badge.textContent = "Local 2-Player";
    } else {
      badge.textContent = config.puzzle?.difficulty || "Tactic";
    }
  }

  function startClock() {
    stopClock();
    clockInterval = setInterval(() => {
      if (isPaused || gameEnded || config.timeSeconds <= 0) return;
      const turn = chess.turn();
      clocks[turn] = Math.max(0, clocks[turn] - 1);
      renderTimers();

      if (clocks[turn] <= 0) {
        stopClock();
        const winnerColor = turn === "w" ? "b" : "w";
        finishGame(winnerColor, "Time Out");
      }
    }, 1000);
  }

  function stopClock() {
    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
  }

  function formatClock(sec) {
    if (config.timeSeconds <= 0 || config.mode === "puzzle") return "∞";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderTimers() {
    const topColor = orientation === "w" ? "b" : "w";
    const botColor = orientation;
    const topEl = document.getElementById("hud-top-timer");
    const botEl = document.getElementById("hud-bottom-timer");
    if (topEl) {
      topEl.textContent = formatClock(clocks[topColor]);
      topEl.classList.toggle("low-time", config.timeSeconds > 0 && clocks[topColor] <= 20);
    }
    if (botEl) {
      botEl.textContent = formatClock(clocks[botColor]);
      botEl.classList.toggle("low-time", config.timeSeconds > 0 && clocks[botColor] <= 20);
    }
  }

  function renderHUDs() {
    const profile = window.ChessStorage.getActiveProfile();
    const topColor = orientation === "w" ? "b" : "w";
    const botColor = orientation;
    const turn = chess.turn();

    const nameFor = (c) => (c === "w" ? config.whiteName : config.blackName);
    const avatarFor = (c) => {
      if (config.mode === "ai") {
        return c === config.playerColor ? profile.avatar : "🤖";
      }
      if (config.mode === "puzzle") {
        return c === "w" ? profile.avatar : "🧩";
      }
      return c === "w" ? "♔" : "♚";
    };

    document.getElementById("hud-top-name").textContent = nameFor(topColor);
    document.getElementById("hud-top-avatar").textContent = avatarFor(topColor);
    document.getElementById("hud-bottom-name").textContent = nameFor(botColor);
    document.getElementById("hud-bottom-avatar").textContent = avatarFor(botColor);

    document.getElementById("hud-top").classList.toggle("active-turn", !gameEnded && turn === topColor);
    document.getElementById("hud-bottom").classList.toggle("active-turn", !gameEnded && turn === botColor);

    renderCapturesAndMaterial(topColor, botColor);
    renderTimers();
  }

  function renderCapturesAndMaterial(topColor, botColor) {
    // Compute missing pieces from starting counts (accurate even in FEN puzzles)
    const board = chess.board();
    const current = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    let matW = 0;
    let matB = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        if (p.type !== "k") {
          current[p.color][p.type]++;
          if (p.color === "w") matW += PIECE_WEIGHTS[p.type];
          else matB += PIECE_WEIGHTS[p.type];
        }
      }
    }

    const renderCapturedBy = (capturerColor) => {
      if (config.mode === "puzzle") return "";
      const victimColor = capturerColor === "w" ? "b" : "w";
      let html = "";
      ["q", "r", "b", "n", "p"].forEach((t) => {
        const diff = Math.max(0, STARTING_COUNTS[t] - current[victimColor][t]);
        for (let i = 0; i < diff; i++) {
          html += `<span class="captured-mini">${window.ChessPieces.getPieceSvg(victimColor, t)}</span>`;
        }
      });
      return html;
    };

    document.getElementById("hud-top-captured").innerHTML = renderCapturedBy(topColor);
    document.getElementById("hud-bottom-captured").innerHTML = renderCapturedBy(botColor);

    const diffTop = topColor === "w" ? matW - matB : matB - matW;
    const diffBot = -diffTop;

    const topAdv = document.getElementById("hud-top-adv");
    const botAdv = document.getElementById("hud-bottom-adv");
    topAdv.classList.toggle("hidden", diffTop <= 0);
    if (diffTop > 0) topAdv.textContent = `+${diffTop}`;
    botAdv.classList.toggle("hidden", diffBot <= 0);
    if (diffBot > 0) botAdv.textContent = `+${diffBot}`;
  }

  function findCheckedKingSquare() {
    if (!chess.in_check()) return null;
    const turn = chess.turn();
    const board = chess.board();
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === "k" && p.color === turn) {
          return files[c] + (8 - r);
        }
      }
    }
    return null;
  }

  function renderBoard(captureSquare = null) {
    const boardEl = document.getElementById("chessboard");
    if (!boardEl || !chess) return;

    const settings = window.ChessStorage.getSettings();
    boardEl.classList.toggle("hide-coords", !settings.coords);

    const legalTargets = new Map();
    if (selectedSq && settings.legalHints && !isPaused && !gameEnded) {
      chess.moves({ square: selectedSq, verbose: true }).forEach((m) => {
        legalTargets.set(m.to, m);
      });
    }

    const checkSq = findCheckedKingSquare();
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const ranks = orientation === "w" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
    const colIndices = orientation === "w" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

    let html = "";
    ranks.forEach((rank, rIdx) => {
      colIndices.forEach((cVal, cIdx) => {
        const file = files[cVal];
        const sq = file + rank;
        const isLight = (8 - rank + cVal) % 2 === 0;
        const piece = chess.get(sq);
        const moveObj = legalTargets.get(sq);

        let cls = `square ${isLight ? "light" : "dark"}`;
        if (lastMove && (lastMove.from === sq || lastMove.to === sq)) cls += " last-move";
        if (selectedSq === sq) cls += " selected";
        if (checkSq === sq) cls += " in-check";
        if (hintSquares.includes(sq)) cls += " hint-square";
        if (captureSquare === sq) cls += " capture-flash";
        if (moveObj) {
          cls += moveObj.captured || moveObj.flags.includes("e") ? " legal-capture" : " legal-move";
        }

        const rankLabel = cIdx === 0 ? `<span class="coord-rank">${rank}</span>` : "";
        const fileLabel = rIdx === 7 ? `<span class="coord-file">${file}</span>` : "";
        const pieceHtml = piece
          ? `<div class="piece-wrap ${lastMove && lastMove.to === sq ? "anim-move" : ""}">${window.ChessPieces.getPieceSvg(piece.color, piece.type)}</div>`
          : "";

        html += `<div class="${cls}" data-sq="${sq}" role="gridcell" aria-label="${sq}">${rankLabel}${fileLabel}${pieceHtml}</div>`;
      });
    });

    boardEl.innerHTML = html;
    boardEl.querySelectorAll("[data-sq]").forEach((el) => {
      el.addEventListener("click", () => onSquareTap(el.dataset.sq));
    });
  }

  function renderMoveHistory() {
    const listEl = document.getElementById("move-history-list");
    const countEl = document.getElementById("arena-move-count");
    if (!listEl || !chess) return;

    const history = chess.history();
    if (countEl) countEl.textContent = `${history.length} ${history.length === 1 ? "move" : "moves"}`;

    if (!history.length) {
      listEl.innerHTML = `<div class="empty-moves">No moves played yet.</div>`;
      return;
    }

    let rows = "";
    for (let i = 0; i < history.length; i += 2) {
      const num = Math.floor(i / 2) + 1;
      const wSan = history[i] || "";
      const bSan = history[i + 1] || "";
      const wLatest = i === history.length - 1 ? "latest" : "";
      const bLatest = i + 1 === history.length - 1 ? "latest" : "";
      rows += `
        <div class="move-row">
          <span class="move-num">${num}.</span>
          <span class="move-san ${wLatest}">${wSan}</span>
          <span class="move-san ${bLatest}">${bSan}</span>
        </div>
      `;
    }
    listEl.innerHTML = rows;
    listEl.scrollTop = listEl.scrollHeight;
  }

  function renderStatus() {
    const pill = document.getElementById("arena-status-pill");
    const sub = document.getElementById("arena-status-subtext");
    if (!pill || !sub) return;

    pill.classList.remove("check", "thinking");

    if (gameEnded) {
      pill.textContent = "Match Over";
      return;
    }
    if (isPaused) {
      pill.textContent = "Paused";
      sub.textContent = "Press Resume to continue the match.";
      return;
    }
    if (isAIThinking) {
      pill.textContent = "AI Thinking...";
      pill.classList.add("thinking");
      sub.textContent = "Stockfish is evaluating candidate lines.";
      return;
    }

    const turnName = chess.turn() === "w" ? "White" : "Black";
    if (chess.in_check()) {
      pill.textContent = `${turnName} in Check!`;
      pill.classList.add("check");
      sub.textContent = `${turnName} King must escape check immediately.`;
    } else {
      pill.textContent = `${turnName}'s Turn`;
      sub.textContent =
        config.mode === "puzzle"
          ? config.puzzle.prompt
          : lastMove
          ? `Last move: ${lastMove.san}`
          : "Select a piece to make your opening move.";
    }
  }

  function renderAll(captureSquare = null) {
    renderHUDs();
    renderBoard(captureSquare);
    renderMoveHistory();
    renderStatus();
    const undoBtn = document.getElementById("btn-undo");
    if (undoBtn) {
      undoBtn.disabled = gameEnded || isAIThinking || chess.history().length === 0;
    }
  }

  function canHumanInteract() {
    if (gameEnded || isPaused || isAIThinking || pendingPromo) return false;
    if (config.mode === "ai" && chess.turn() !== config.playerColor) return false;
    return true;
  }

  function onSquareTap(sq) {
    if (!canHumanInteract()) return;

    if (selectedSq && selectedSq !== sq) {
      const legal = chess.moves({ square: selectedSq, verbose: true }).filter((m) => m.to === sq);
      if (legal.length > 0) {
        if (legal.some((m) => m.flags.includes("p"))) {
          openPromotionModal(selectedSq, sq);
          return;
        }
        executeMove({ from: selectedSq, to: sq });
        return;
      }
    }

    const piece = chess.get(sq);
    if (piece && piece.color === chess.turn()) {
      selectedSq = selectedSq === sq ? null : sq;
      renderBoard();
    } else {
      selectedSq = null;
      renderBoard();
    }
  }

  function openPromotionModal(from, to) {
    pendingPromo = { from, to };
    const modal = document.getElementById("promotion-modal");
    const choices = document.getElementById("promotion-choices");
    const color = chess.turn();
    choices.innerHTML = ["q", "r", "b", "n"]
      .map(
        (type) => `
        <button class="promo-btn" data-promo="${type}" aria-label="Promote to ${type}">
          ${window.ChessPieces.getPieceSvg(color, type)}
        </button>
      `
      )
      .join("");
    choices.querySelectorAll("[data-promo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const promo = btn.dataset.promo;
        const moveSpec = { from: pendingPromo.from, to: pendingPromo.to, promotion: promo };
        pendingPromo = null;
        modal.classList.add("hidden");
        executeMove(moveSpec);
      });
    });
    modal.classList.remove("hidden");
  }

  function executeMove(moveSpec) {
    const move = chess.move(moveSpec);
    if (!move) return false;

    selectedSq = null;
    hintSquares = [];
    lastMove = move;

    const captureSquare = move.captured || move.flags.includes("e") ? move.to : null;
    if (chess.in_check()) {
      window.ChessAudio.playCheck();
    } else if (move.flags.includes("k") || move.flags.includes("q")) {
      window.ChessAudio.playCastle();
    } else if (captureSquare) {
      window.ChessAudio.playCapture();
    } else {
      window.ChessAudio.playMove();
    }

    // Handle Puzzle Validation
    if (config.mode === "puzzle" && config.puzzle) {
      renderAll(captureSquare);
      handlePuzzleMove(move);
      return true;
    }

    // Auto-Flip in 2P mode if enabled
    if (config.mode === "pvp" && config.autoFlip && !chess.game_over()) {
      orientation = chess.turn();
    }

    renderAll(captureSquare);

    if (checkGameOver()) return true;

    if (config.mode === "ai" && chess.turn() !== config.playerColor) {
      triggerAIMove();
    }
    return true;
  }

  function handlePuzzleMove(move) {
    const expected = config.puzzle.solution[0];
    if (move.san === expected || chess.in_checkmate()) {
      gameEnded = true;
      window.ChessAudio.playVictory();
      launchConfetti();
      const unlockedNow = window.ChessStorage.recordPuzzleSolved(
        config.puzzle.id,
        !!config.puzzle.isDaily,
        config.puzzle.dateKey || window.ChessPuzzles.getTodayKey()
      );
      window.ChessApp.toast("Brilliant! Puzzle solved! +15 pts");
      setTimeout(() => {
        showResultsScreen({
          outcome: "win",
          title: config.puzzle.isDaily ? "Daily Challenge Solved!" : "Puzzle Solved!",
          subtitle: `You found the winning move: ${move.san}`,
          winnerName: window.ChessStorage.getActiveProfile().name,
          scoreDelta: 15,
          movesCount: 1,
          modeLabel: "Tactical Puzzle",
          unlockedNow,
        });
      }, 850);
    } else {
      window.ChessApp.toast("Not the strongest move — try again!");
      setTimeout(() => {
        chess.undo();
        lastMove = null;
        renderAll();
      }, 650);
    }
  }

  async function triggerAIMove() {
    if (gameEnded || isPaused) return;
    isAIThinking = true;
    renderStatus();

    const result = await window.ChessAIEngine.getBestMove(chess.fen(), config.difficulty);
    isAIThinking = false;
    if (gameEnded || !result || !result.uci) {
      renderStatus();
      return;
    }

    const from = result.uci.slice(0, 2);
    const to = result.uci.slice(2, 4);
    const promotion = result.uci.length > 4 ? result.uci[4] : "q";

    const move = chess.move({ from, to, promotion });
    if (move) {
      lastMove = move;
      const captureSq = move.captured || move.flags.includes("e") ? move.to : null;
      if (chess.in_check()) window.ChessAudio.playCheck();
      else if (captureSq) window.ChessAudio.playCapture();
      else window.ChessAudio.playMove();
      renderAll(captureSq);
      checkGameOver();
    } else {
      renderStatus();
    }
  }

  function checkGameOver() {
    if (!chess.game_over()) return false;

    if (chess.in_checkmate()) {
      const winnerColor = chess.turn() === "w" ? "b" : "w";
      finishGame(winnerColor, "Checkmate");
    } else if (chess.in_stalemate()) {
      finishGame("draw", "Stalemate");
    } else if (chess.in_threefold_repetition()) {
      finishGame("draw", "Threefold Repetition");
    } else if (chess.insufficient_material()) {
      finishGame("draw", "Insufficient Material");
    } else {
      finishGame("draw", "50-Move Draw");
    }
    return true;
  }

  function finishGame(winnerColor, reason) {
    gameEnded = true;
    stopClock();
    window.ChessAIEngine.stopSearch();
    renderAll();

    const movesCount = Math.ceil(chess.history().length / 2);
    const timeLabel = config.timeSeconds > 0 ? `${config.timeSeconds / 60}+0` : "Untimed";

    let outcome = "draw";
    if (winnerColor !== "draw") {
      if (config.mode === "ai") {
        outcome = winnerColor === config.playerColor ? "win" : "loss";
      } else {
        outcome = "win";
      }
    }

    const { scoreDelta, unlockedNow } = window.ChessStorage.recordMatch({
      mode: config.mode,
      difficulty: config.difficulty,
      outcome,
      winnerColor,
      whiteName: config.whiteName,
      blackName: config.blackName,
      movesCount,
      reason,
      timeControlLabel: timeLabel,
    });

    if (outcome === "win") {
      window.ChessAudio.playVictory();
      launchConfetti();
    } else if (outcome === "loss") {
      window.ChessAudio.playDefeat();
    } else {
      window.ChessAudio.playCheck();
    }

    const winnerName =
      winnerColor === "draw"
        ? "Draw Game"
        : winnerColor === "w"
        ? config.whiteName
        : config.blackName;

    const title =
      outcome === "draw"
        ? "Match Drawn"
        : config.mode === "pvp"
        ? `${winnerName} Wins!`
        : outcome === "win"
        ? "Victory!"
        : "Defeat";

    setTimeout(() => {
      showResultsScreen({
        outcome,
        title,
        subtitle: `${reason} after ${movesCount} moves`,
        winnerName,
        scoreDelta,
        movesCount,
        modeLabel: config.mode === "ai" ? `Vs AI (${capitalize(config.difficulty)})` : "Local 2-Player",
        unlockedNow,
      });
    }, 950);
  }

  function showResultsScreen(summary) {
    const trophy = document.getElementById("results-trophy");
    const badge = document.getElementById("results-badge");
    const title = document.getElementById("results-title");
    const sub = document.getElementById("results-subtitle");
    const deltaEl = document.getElementById("res-score-delta");

    trophy.textContent = summary.outcome === "win" ? "👑" : summary.outcome === "draw" ? "🤝" : "🛡️";
    badge.textContent = summary.outcome === "win" ? "CHAMPION" : summary.outcome === "draw" ? "DRAW" : "GOOD EFFORT";
    title.textContent = summary.title;
    sub.textContent = summary.subtitle;

    document.getElementById("res-winner").textContent = summary.winnerName;
    deltaEl.textContent = `${summary.scoreDelta >= 0 ? "+" : ""}${summary.scoreDelta} pts`;
    deltaEl.className = summary.scoreDelta >= 0 ? "text-emerald" : "text-coral";
    document.getElementById("res-moves").textContent = String(summary.movesCount);
    document.getElementById("res-mode").textContent = summary.modeLabel;

    const unlockBox = document.getElementById("results-unlocked-box");
    const unlockList = document.getElementById("results-unlocked-list");
    if (summary.unlockedNow && summary.unlockedNow.length) {
      unlockBox.classList.remove("hidden");
      unlockList.innerHTML = summary.unlockedNow
        .map((a) => `<div style="margin-top:6px"><strong>${a.icon} ${a.title}</strong> — ${a.desc}</div>`)
        .join("");
    } else {
      unlockBox.classList.add("hidden");
    }

    window.ChessApp.navigateTo("results");
  }

  function undoMove() {
    if (gameEnded || isAIThinking || !chess || !chess.history().length) return;
    if (config.mode === "ai") {
      chess.undo();
      if (chess.turn() !== config.playerColor && chess.history().length) {
        chess.undo();
      }
    } else {
      chess.undo();
      if (config.mode === "pvp" && config.autoFlip) {
        orientation = chess.turn();
      }
    }
    selectedSq = null;
    lastMove = null;
    window.ChessAudio.playClick();
    renderAll();
  }

  function flipBoard() {
    orientation = orientation === "w" ? "b" : "w";
    window.ChessAudio.playClick();
    renderAll();
  }

  function togglePause() {
    if (gameEnded || config.mode === "puzzle") return;
    isPaused = !isPaused;
    document.getElementById("arena-pause-overlay")?.classList.toggle("hidden", !isPaused);
    updatePauseButton();
    renderStatus();
  }

  function updatePauseButton() {
    const icon = document.getElementById("pause-btn-icon");
    const txt = document.getElementById("pause-btn-text");
    if (icon) icon.textContent = isPaused ? "▶️" : "⏸️";
    if (txt) txt.textContent = isPaused ? "Resume" : "Pause";
  }

  function restartMatch() {
    if (!config) return;
    startMatch(config);
  }

  function resignMatch() {
    if (gameEnded || config.mode === "puzzle") return;
    const loserColor = config.mode === "ai" ? config.playerColor : chess.turn();
    const winnerColor = loserColor === "w" ? "b" : "w";
    finishGame(winnerColor, "Resignation");
  }

  function showPuzzleHint() {
    if (config.mode !== "puzzle" || !config.puzzle) return;
    const legal = chess.moves({ verbose: true });
    const match = legal.find((m) => m.san === config.puzzle.solution[0]);
    if (match) {
      hintSquares = [match.from, match.to];
      renderBoard();
    }
    window.ChessApp.toast(config.puzzle.hint);
  }

  // Confetti Particle Burst
  function launchConfetti() {
    const settings = window.ChessStorage.getSettings();
    if (!settings.animations || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#fbbf24", "#7c3aed", "#22d3ee", "#10b981", "#fb7185", "#ffffff"];
    const particles = Array.from({ length: 95 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 10 - 3,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      life: 1,
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vRot;
        p.life -= 0.011;
        if (p.life > 0 && p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      });
      frame++;
      if (alive && frame < 180) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  function init() {
    document.getElementById("btn-undo")?.addEventListener("click", undoMove);
    document.getElementById("btn-flip")?.addEventListener("click", flipBoard);
    document.getElementById("btn-pause")?.addEventListener("click", togglePause);
    document.getElementById("btn-resume-game")?.addEventListener("click", togglePause);

    document.getElementById("btn-restart")?.addEventListener("click", () => {
      window.ChessApp.showConfirm(
        "Restart Match?",
        "This will reset the current board and timers to the starting position.",
        restartMatch
      );
    });

    document.getElementById("btn-resign")?.addEventListener("click", () => {
      if (gameEnded || config?.mode === "puzzle") {
        window.ChessApp.navigateTo("play");
        return;
      }
      window.ChessApp.showConfirm(
        "Resign Match?",
        "Are you sure you want to resign? This counts as a loss for the resigning player.",
        resignMatch
      );
    });

    document.getElementById("btn-puzzle-hint")?.addEventListener("click", showPuzzleHint);
    document.getElementById("btn-puzzle-reset")?.addEventListener("click", () => {
      if (config?.mode === "puzzle") startMatch(config);
    });
  }

  return {
    init,
    startMatch,
    restartMatch,
    renderAll,
    getConfig: () => config,
  };
})();
