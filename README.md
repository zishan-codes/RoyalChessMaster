# ChessMaster — Royal Strategy Arena

A 5th Semester B.Tech CSE **Internet and Web Technology (IWT)** academic project built with **HTML5, CSS3, Vanilla JavaScript, chess.js, and Stockfish.js**.

## Folder Structure

```
Royal Chess Master/
├── index.html          # Semantic SPA shell containing all 11 independent screens
├── server.js           # Zero-dependency Node.js static server
├── README.md           # Project documentation
├── css/
│   ├── themes.css      # 8 CSS-variable-driven board & accent themes
│   └── styles.css      # Design system, aurora animations, desktop & mobile layouts
├── js/
│   ├── pieces.js       # Custom vector SVG chess pieces & emblem artwork
│   ├── storage.js      # LocalStorage persistence (profiles, stats, leaderboard, achievements)
│   ├── audio.js        # Web Audio API sound effects & ambient synth music
│   ├── themes.js       # Theme gallery & live theme switcher
│   ├── ai-engine.js    # Stockfish.js UCI Web Worker + Alpha-Beta fallback
│   ├── puzzles.js      # Verified Daily Chess Challenge & Tactical Puzzles
│   ├── learn.js        # Interactive Chess School (12 visual + playable lessons)
│   ├── game.js         # Chess Arena controller (chess.js rules, timers, confetti)
│   └── app.js          # Screen router, navigation history, leaderboard, profile & settings
└── vendor/
    ├── chess.js        # chess.js v0.12.1 (legal move validation, FEN, PGN, checkmate)
    └── stockfish.js    # Stockfish.js v10.0.2 (real UCI chess engine)
```

## How to Run

### Option 1: Using Node.js (Recommended — enables Stockfish Web Worker)
```bash
node server.js
```
Then open `http://127.0.0.1:3000` in your browser.

### Option 2: VS Code Live Server
Right-click `index.html` and select **Open with Live Server**.

### Option 3: Direct File Open
Opening `index.html` directly via `file://` works too (if the browser blocks local Web Workers on `file://`, `ai-engine.js` automatically switches to its built-in Negamax Alpha-Beta engine).
