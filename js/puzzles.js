/**
 * ChessMaster — Curated Tactical Puzzles & Daily Chess Challenge
 * Every FEN and solution move is validated against chess.js.
 */
window.ChessPuzzles = (function () {
  const PUZZLES = [
    {
      id: "pz_1",
      title: "Back Rank Strike",
      theme: "Mate in 1",
      difficulty: "Easy",
      prompt: "White to move — deliver an instant back-rank checkmate.",
      fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
      solution: ["Ra8#"],
      hint: "Move your Rook all the way to the 8th rank!",
    },
    {
      id: "pz_2",
      title: "Scholar's Finale",
      theme: "Mate in 1",
      difficulty: "Easy",
      prompt: "White to move — capture the weak f7 square with checkmate.",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
      solution: ["Qxf7#"],
      hint: "Your Queen and Bishop both target the f7 pawn.",
    },
    {
      id: "pz_3",
      title: "Smothered Knight",
      theme: "Mate in 1",
      difficulty: "Medium",
      prompt: "White to move — the Black King is boxed in by its own pieces.",
      fen: "6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1",
      solution: ["Nf7#"],
      hint: "Jump your Knight to attack the cornered King.",
    },
    {
      id: "pz_4",
      title: "Arabian Checkmate",
      theme: "Mate in 1",
      difficulty: "Medium",
      prompt: "White to move — coordinate Rook and Knight in the corner.",
      fen: "7k/R7/5N2/8/8/8/8/6K1 w - - 0 1",
      solution: ["Rh7#"],
      hint: "Your Knight guards h7 and g8 — bring the Rook up!",
    },
    {
      id: "pz_5",
      title: "Queen & Bishop Battery",
      theme: "Mate in 1",
      difficulty: "Easy",
      prompt: "White to move — strike on the dark-squared diagonal.",
      fen: "r1bqk2r/ppp2ppp/2np4/2b1p3/2B1P3/3P1Q2/PPP2PPP/RNB1K1NR w KQkq - 0 5",
      solution: ["Qxf7#"],
      hint: "The f7 pawn is defended only by the King.",
    },
    {
      id: "pz_6",
      title: "Dovetail Mate",
      theme: "Mate in 1",
      difficulty: "Medium",
      prompt: "White to move — trap the King between its own pawns.",
      fen: "8/8/3p1p2/4k3/8/3P1Q2/8/4K3 w - - 0 1",
      solution: ["Qe4#"],
      hint: "Place your Queen right in front of the King on e4, guarded by your d3 pawn!",
    },
    {
      id: "pz_7",
      title: "Anastasia's Finish",
      theme: "Mate in 1",
      difficulty: "Hard",
      prompt: "White to move — seal the h-file checkmate.",
      fen: "8/4N1pk/8/8/8/4R3/8/6K1 w - - 0 1",
      solution: ["Rh3#"],
      hint: "Your Knight on e7 controls g8 and g6 — swing your Rook to the h-file!",
    },
    {
      id: "pz_8",
      title: "Twin Rook Ladder",
      theme: "Mate in 1",
      difficulty: "Easy",
      prompt: "White to move — complete the classic lawnmower mate.",
      fen: "4k3/R7/8/8/8/8/1R6/6K1 w - - 0 1",
      solution: ["Rb8#"],
      hint: "Cut off the 7th rank with one Rook and deliver mate on the 8th.",
    },
  ];

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function getDailyPuzzle() {
    const d = new Date();
    const dayIndex = (d.getFullYear() * 366 + d.getMonth() * 31 + d.getDate()) % PUZZLES.length;
    return { ...PUZZLES[dayIndex], isDaily: true, dateKey: getTodayKey() };
  }

  function getAll() {
    return PUZZLES;
  }

  function getById(id) {
    return PUZZLES.find((p) => p.id === id) || PUZZLES[0];
  }

  return {
    getAll,
    getById,
    getDailyPuzzle,
    getTodayKey,
  };
})();
