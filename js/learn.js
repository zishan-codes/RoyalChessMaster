/**
 * ChessMaster — Interactive Chess School (12 Visual & Playable Lessons)
 */
window.ChessLearn = (function () {
  const LESSONS = [
    {
      id: "pawn",
      category: "Piece Movement",
      icon: "♙",
      title: "The Pawn",
      desc: "Pawns move forward 1 square (or 2 squares on their very first move from the starting rank). They capture diagonally 1 square forward and never move backward.",
      tips: "Tip: Pawns are the soul of chess — advance central pawns (e4, d4) to claim space.",
      fen: "8/8/8/8/4p3/3p4/4P3/8 w - - 0 1",
      focusSquare: "e2",
      demoMove: { from: "e2", to: "d3" },
      tryText: "Tap the white Pawn on e2 to see its forward & diagonal capture squares, then move it!",
    },
    {
      id: "rook",
      category: "Piece Movement",
      icon: "♖",
      title: "The Rook",
      desc: "Rooks glide any number of unobstructed squares horizontally along ranks or vertically along files.",
      tips: "Tip: Rooks shine on open files (files with no pawns blocking them).",
      fen: "8/8/8/4p3/8/8/4R3/8 w - - 0 1",
      focusSquare: "e2",
      demoMove: { from: "e2", to: "e5" },
      tryText: "Select the Rook on e2 and slide along the file or rank!",
    },
    {
      id: "knight",
      category: "Piece Movement",
      icon: "♘",
      title: "The Knight",
      desc: "Knights move in an L-shape: 2 squares in one direction and 1 square perpendicular. It is the only piece that can leap over other pieces!",
      tips: "Tip: A Knight in the center controls up to 8 squares; 'a Knight on the rim is dim'.",
      fen: "8/8/8/3ppp2/3pNp2/3ppp2/8/8 w - - 0 1",
      focusSquare: "e4",
      demoMove: { from: "e4", to: "f6" },
      tryText: "Click the Knight on e4 — notice it jumps right over the surrounding pawns!",
    },
    {
      id: "bishop",
      category: "Piece Movement",
      icon: "♗",
      title: "The Bishop",
      desc: "Bishops travel any distance diagonally, staying forever on the same square color they started on.",
      tips: "Tip: Having both Bishops (the Bishop Pair) gives awesome long-range control.",
      fen: "8/8/8/8/3B4/8/8/8 w - - 0 1",
      focusSquare: "d4",
      demoMove: { from: "d4", to: "g7" },
      tryText: "Select the Bishop on d4 to highlight its full diagonals.",
    },
    {
      id: "queen",
      category: "Piece Movement",
      icon: "♕",
      title: "The Queen",
      desc: "The Queen combines the power of both Rook and Bishop — moving any distance horizontally, vertically, or diagonally.",
      tips: "Tip: Worth 9 points, avoid bringing your Queen out too early where minor pieces can chase her.",
      fen: "8/8/8/8/3Q4/8/8/8 w - - 0 1",
      focusSquare: "d4",
      demoMove: { from: "d4", to: "h8" },
      tryText: "Click the Queen on d4 to inspect her sweeping 8-direction range.",
    },
    {
      id: "king",
      category: "Piece Movement",
      icon: "♔",
      title: "The King",
      desc: "The King moves 1 square in any direction, but can never move onto a square attacked by an enemy piece.",
      tips: "Tip: Protect the King behind pawns in the opening, then activate him in the endgame!",
      fen: "8/8/8/8/4K3/8/8/8 w - - 0 1",
      focusSquare: "e4",
      demoMove: { from: "e4", to: "e5" },
      tryText: "Click the King on e4 and step safely to an adjacent square.",
    },
    {
      id: "check",
      category: "Core Rules",
      icon: "⚠️",
      title: "Check",
      desc: "A King is in Check when directly threatened with capture. You MUST immediately escape check by moving the King, blocking the attack, or capturing the attacker.",
      tips: "Tip: Remember ABC when in check: Away (move King), Block, or Capture.",
      fen: "4k3/8/8/8/8/8/4R3/4K3 w - - 0 1",
      focusSquare: "e2",
      demoMove: { from: "e2", to: "e8" },
      tryText: "Move the Rook from e2 to e8 (or e1? Try e8!) to put the Black King in Check.",
    },
    {
      id: "checkmate",
      category: "Core Rules",
      icon: "👑",
      title: "Checkmate",
      desc: "Checkmate happens when a King is in check and has NO legal move to escape. The game ends immediately in victory!",
      tips: "Tip: Always look for forcing checks that trap the enemy King on the edge of the board.",
      fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
      focusSquare: "a1",
      demoMove: { from: "a1", to: "a8" },
      tryText: "Move the Rook from a1 to a8 to deliver a classic Back-Rank Checkmate!",
    },
    {
      id: "castling",
      category: "Special Moves",
      icon: "🏰",
      title: "Castling",
      desc: "Once per game, move the King 2 squares toward a Rook and jump the Rook over to the other side. Neither piece may have moved, squares between must be empty, and the King cannot castle out of, through, or into check.",
      tips: "Tip: Castle early to tuck your King to safety and connect your Rooks!",
      fen: "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1",
      focusSquare: "e1",
      demoMove: { from: "e1", to: "g1" },
      tryText: "Click the King on e1 and tap g1 (Kingside) or c1 (Queenside) to Castle!",
    },
    {
      id: "enpassant",
      category: "Special Moves",
      icon: "⚡",
      title: "En Passant",
      desc: "When an enemy Pawn advances 2 squares from its starting rank and lands right beside your Pawn, you may capture it diagonally as if it had only moved 1 square — ONLY on your very next move!",
      tips: "Tip: Here Black just played d7-d5. Capture 'in passing' by moving e5 to d6!",
      fen: "8/8/8/3pP3/8/8/8/4K2k w - d6 0 1",
      focusSquare: "e5",
      demoMove: { from: "e5", to: "d6" },
      tryText: "Click the Pawn on e5 and capture onto d6 to perform En Passant!",
    },
    {
      id: "promotion",
      category: "Special Moves",
      icon: "🌟",
      title: "Pawn Promotion",
      desc: "When a Pawn reaches the far 8th rank (or 1st rank for Black), it immediately transforms into a Queen, Rook, Bishop, or Knight!",
      tips: "Tip: Even if you already have a Queen on the board, you can promote into a second Queen.",
      fen: "8/4P3/8/8/8/8/8/4K2k w - - 0 1",
      focusSquare: "e7",
      demoMove: { from: "e7", to: "e8", promotion: "q" },
      tryText: "Click the Pawn on e7 and advance to e8 to promote it into a Queen!",
    },
    {
      id: "strategy",
      category: "Winning Strategy",
      icon: "🧭",
      title: "Basic Strategies",
      desc: "Master the 3 golden opening principles: (1) Control the center (e4, d4, e5, d5), (2) Develop Knights & Bishops early before moving the Queen, and (3) Castle your King to safety.",
      tips: "Tip: Always check for undefended pieces ('hanging pieces') before committing to a move!",
      fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4",
      focusSquare: "e1",
      demoMove: { from: "e1", to: "g1" },
      tryText: "With Knight & Bishop developed and center controlled, castle Kingside (e1→g1)!",
    },
  ];

  let currentIdx = 0;
  let chess = null;
  let selectedSq = null;

  function init() {
    renderTopics();
    loadLesson(0);

    document.getElementById("btn-learn-demo")?.addEventListener("click", runDemo);
    document.getElementById("btn-learn-reset")?.addEventListener("click", () => loadLesson(currentIdx));
    document.getElementById("btn-learn-prev")?.addEventListener("click", () => {
      loadLesson((currentIdx - 1 + LESSONS.length) % LESSONS.length);
    });
    document.getElementById("btn-learn-next")?.addEventListener("click", () => {
      loadLesson((currentIdx + 1) % LESSONS.length);
    });
  }

  function renderTopics() {
    const list = document.getElementById("learn-topics-list");
    if (!list) return;
    list.innerHTML = LESSONS.map(
      (l, i) => `
      <button class="learn-topic-btn ${i === currentIdx ? "active" : ""}" data-lesson-idx="${i}">
        <span>${l.icon}</span>
        <span>${l.title}</span>
      </button>
    `
    ).join("");

    list.querySelectorAll("[data-lesson-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        loadLesson(Number(btn.dataset.lessonIdx));
      });
    });
  }

  function loadLesson(idx) {
    currentIdx = idx;
    const lesson = LESSONS[idx];
    chess = new window.Chess(lesson.fen);
    selectedSq = lesson.focusSquare;

    document.getElementById("learn-category-badge").textContent = lesson.category.toUpperCase();
    document.getElementById("learn-lesson-title").textContent = `${lesson.icon} ${lesson.title}`;
    document.getElementById("learn-lesson-desc").textContent = lesson.desc;
    document.getElementById("learn-lesson-tips").textContent = lesson.tips;
    document.getElementById("learn-step-counter").textContent = `${idx + 1} / ${LESSONS.length}`;
    setFeedback(lesson.tryText, false);

    renderTopics();
    renderBoard();
  }

  function setFeedback(msg, isSuccess) {
    const fb = document.getElementById("learn-practice-feedback");
    if (!fb) return;
    fb.textContent = msg;
    fb.classList.toggle("success", !!isSuccess);
  }

  function renderBoard(lastMove = null) {
    const boardEl = document.getElementById("learn-board");
    if (!boardEl || !chess) return;

    const legalTargets = new Map();
    if (selectedSq) {
      chess.moves({ square: selectedSq, verbose: true }).forEach((m) => {
        legalTargets.set(m.to, m);
      });
    }

    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    let html = "";
    for (let r = 0; r < 8; r++) {
      const rank = 8 - r;
      for (let c = 0; c < 8; c++) {
        const sq = files[c] + rank;
        const isLight = (r + c) % 2 === 0;
        const piece = chess.get(sq);
        const moveObj = legalTargets.get(sq);

        let cls = `square ${isLight ? "light" : "dark"}`;
        if (selectedSq === sq) cls += " selected";
        if (lastMove && (lastMove.from === sq || lastMove.to === sq)) cls += " last-move";
        if (moveObj) cls += moveObj.captured || moveObj.flags.includes("e") ? " legal-capture" : " legal-move";

        const pieceHtml = piece
          ? `<div class="piece-wrap ${lastMove && lastMove.to === sq ? "anim-move" : ""}">${window.ChessPieces.getPieceSvg(piece.color, piece.type)}</div>`
          : "";

        html += `<div class="${cls}" data-learn-sq="${sq}">${pieceHtml}</div>`;
      }
    }
    boardEl.innerHTML = html;

    boardEl.querySelectorAll("[data-learn-sq]").forEach((sqEl) => {
      sqEl.addEventListener("click", () => handleSquareClick(sqEl.dataset.learnSq));
    });
  }

  function handleSquareClick(sq) {
    if (!chess) return;
    const lesson = LESSONS[currentIdx];

    if (selectedSq && selectedSq !== sq) {
      const move = chess.move({ from: selectedSq, to: sq, promotion: "q" });
      if (move) {
        window.ChessAudio.playMove();
        selectedSq = null;
        renderBoard(move);
        if (chess.in_checkmate()) {
          setFeedback(`Checkmate! Perfect execution of ${lesson.title}!`, true);
          window.ChessAudio.playVictory();
        } else if (chess.in_check()) {
          setFeedback(`Check delivered! Great move (${move.san}).`, true);
          window.ChessAudio.playCheck();
        } else {
          setFeedback(`Nice move (${move.san})! Try another square or reset demo.`, true);
        }
        return;
      }
    }

    const piece = chess.get(sq);
    if (piece && piece.color === chess.turn()) {
      selectedSq = sq;
      renderBoard();
    } else {
      selectedSq = null;
      renderBoard();
    }
  }

  function runDemo() {
    loadLesson(currentIdx);
    const lesson = LESSONS[currentIdx];
    setTimeout(() => {
      const move = chess.move(lesson.demoMove);
      if (move) {
        window.ChessAudio.playMove();
        selectedSq = null;
        renderBoard(move);
        setFeedback(`Demo played: ${move.san} — click "Reset Demo" or try moving pieces yourself!`, true);
      }
    }, 320);
  }

  return { init };
})();
