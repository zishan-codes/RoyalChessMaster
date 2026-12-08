/**
 * ChessMaster — Chess AI Engine (Stockfish.js UCI Web Worker + Alpha-Beta Fallback)
 * Easy: Skill Level 2, Depth 2 | Medium: Skill Level 10, Depth 6 | Hard: Skill Level 20, Depth 12
 */
window.ChessAIEngine = (function () {
  const DIFFICULTIES = {
    easy: { skill: 2, depth: 2, movetime: 280, fallbackDepth: 1, label: "Easy (~900)" },
    medium: { skill: 10, depth: 6, movetime: 650, fallbackDepth: 2, label: "Medium (~1500)" },
    hard: { skill: 20, depth: 12, movetime: 1400, fallbackDepth: 3, label: "Hard (~2200+)" },
  };

  let worker = null;
  let workerReady = false;
  let workerFailed = false;
  let pendingResolve = null;
  let searchTimer = null;

  function initWorker() {
    if (worker || workerFailed) return;
    // Web Workers cannot load relative local files under file:// in most browsers
    if (window.location.protocol === "file:") {
      workerFailed = true;
      return;
    }
    try {
      worker = new Worker("vendor/stockfish.js");
      worker.onmessage = function (e) {
        const line = typeof e.data === "string" ? e.data : "";
        if (line === "uciok" || line === "readyok") {
          workerReady = true;
        } else if (line.startsWith("bestmove ") && pendingResolve) {
          const parts = line.split(/\s+/);
          const uci = parts[1];
          const resolve = pendingResolve;
          pendingResolve = null;
          if (searchTimer) clearTimeout(searchTimer);
          resolve({ uci, engine: "Stockfish 10" });
        }
      };
      worker.onerror = function () {
        workerFailed = true;
        worker = null;
        if (pendingResolve) {
          const resolve = pendingResolve;
          pendingResolve = null;
          resolve(null);
        }
      };
      worker.postMessage("uci");
      worker.postMessage("isready");
    } catch {
      workerFailed = true;
      worker = null;
    }
  }

  function getEngineLabel() {
    initWorker();
    return workerFailed ? "Built-in Alpha-Beta" : "Stockfish 10 UCI";
  }

  // ========================================================================
  // Built-in Negamax + Alpha-Beta + Piece-Square Tables Fallback
  // Used automatically if browser blocks Worker (e.g., opened via file://)
  // ========================================================================
  const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const PST_CENTER = [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10,   0,   5,  0,  0,   0,   0, -10],
    [-10,   5,  10, 15, 15,  10,   5, -10],
    [ -5,   0,  15, 25, 25,  15,   0,  -5],
    [ -5,   5,  15, 25, 25,  15,   5,  -5],
    [-10,   5,  10, 15, 15,  10,   5, -10],
    [-10,   0,   0,  0,  0,   0,   0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ];

  function evaluateBoard(chess) {
    if (chess.in_checkmate()) {
      return chess.turn() === "w" ? -99999 : 99999;
    }
    if (chess.in_draw() || chess.in_stalemate() || chess.in_threefold_repetition()) {
      return 0;
    }
    const board = chess.board();
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (!piece) continue;
        const val = PIECE_VALUES[piece.type] + (piece.type !== "k" ? PST_CENTER[r][c] : 0);
        score += piece.color === "w" ? val : -val;
      }
    }
    return chess.turn() === "w" ? score : -score;
  }

  function orderMoves(moves) {
    return moves.sort((a, b) => {
      const scoreA = (a.captured ? PIECE_VALUES[a.captured] * 10 : 0) + (a.promotion ? 800 : 0);
      const scoreB = (b.captured ? PIECE_VALUES[b.captured] * 10 : 0) + (b.promotion ? 800 : 0);
      return scoreB - scoreA;
    });
  }

  function negamax(chess, depth, alpha, beta) {
    if (depth === 0 || chess.game_over()) {
      return evaluateBoard(chess);
    }
    const moves = orderMoves(chess.moves({ verbose: true }));
    let best = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      chess.move(moves[i]);
      const val = -negamax(chess, depth - 1, -beta, -alpha);
      chess.undo();
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }

  function fallbackBestMove(fen, difficulty) {
    const chess = new window.Chess(fen);
    const moves = orderMoves(chess.moves({ verbose: true }));
    if (!moves.length) return null;

    const cfg = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
    if (difficulty === "easy" && Math.random() < 0.25) {
      const pick = moves[Math.floor(Math.random() * Math.min(4, moves.length))];
      return { uci: pick.from + pick.to + (pick.promotion || ""), engine: "Built-in Alpha-Beta" };
    }

    let bestMove = moves[0];
    let bestScore = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      chess.move(moves[i]);
      const score = -negamax(chess, cfg.fallbackDepth - 1, -Infinity, Infinity) + (Math.random() * 6 - 3);
      chess.undo();
      if (score > bestScore) {
        bestScore = score;
        bestMove = moves[i];
      }
    }
    return {
      uci: bestMove.from + bestMove.to + (bestMove.promotion || ""),
      engine: "Built-in Alpha-Beta",
    };
  }

  function getBestMove(fen, difficulty = "medium") {
    initWorker();
    const cfg = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;

    return new Promise((resolve) => {
      if (workerFailed || !worker) {
        setTimeout(() => resolve(fallbackBestMove(fen, difficulty)), 260);
        return;
      }

      if (pendingResolve) {
        worker.postMessage("stop");
        pendingResolve = null;
      }

      pendingResolve = (res) => {
        if (res && res.uci && res.uci !== "(none)") {
          resolve(res);
        } else {
          resolve(fallbackBestMove(fen, difficulty));
        }
      };

      // Safety timeout in case worker stalls
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        if (pendingResolve) {
          const cb = pendingResolve;
          pendingResolve = null;
          cb(null);
        }
      }, cfg.movetime + 2200);

      worker.postMessage(`setoption name Skill Level value ${cfg.skill}`);
      worker.postMessage(`position fen ${fen}`);
      worker.postMessage(`go depth ${cfg.depth} movetime ${cfg.movetime}`);
    });
  }

  function stopSearch() {
    if (worker && !workerFailed) {
      worker.postMessage("stop");
    }
    if (searchTimer) clearTimeout(searchTimer);
    pendingResolve = null;
  }

  return {
    DIFFICULTIES,
    getBestMove,
    stopSearch,
    getEngineLabel,
  };
})();
