# ♟️ Royal Chess Master — Royal Strategy Arena

<p align="center">

**A Premium Chess Gaming Experience Built with HTML5, CSS3 & Vanilla JavaScript**

An interactive, feature-rich chess application developed as a 5th Semester B.Tech Computer Science Engineering academic project for **Internet and Web Technology (IWT)**.

[Features](#-key-features) · [Installation](#-getting-started) · [Project Structure](#-project-structure) · [Technology Stack](#-technology-stack)

</p>

---

## 📖 About the Project

**Royal Chess Master** is a modern, interactive chess application designed to combine traditional chess gameplay with a polished gaming experience.

The project brings together a complete chess rules engine, computer opponent powered by Stockfish, customizable visual themes, player statistics, interactive chess lessons, and tactical puzzles.

Unlike a traditional static website, the application follows a multi-screen interface with dedicated sections for gameplay, learning, customization, and player progress.

### 🎯 Project Objectives

- Develop an interactive chess application using core web technologies.
- Implement standard chess rules and legal move validation.
- Integrate a computer opponent using Stockfish.js.
- Create a responsive and engaging user interface.
- Demonstrate JavaScript-based application architecture and browser storage.
- Apply HTML5, CSS3, and JavaScript concepts in a practical academic project.

---

## ✨ Key Features

### ♟️ Chess Gameplay
- Complete 8×8 interactive chessboard.
- Player vs Player mode on the same device.
- Player vs Computer mode.
- Legal move validation and move highlighting.
- Check, checkmate, stalemate, and draw detection.
- Castling, en passant, and pawn promotion.
- Move history and captured-piece tracking.
- Undo, restart, and board-flip controls.
- Configurable timers and time controls.
- Game result screen with rematch functionality.

### 🤖 AI Opponent
- Stockfish.js integration using the UCI protocol.
- Three difficulty levels: Easy, Medium, and Hard.
- Web Worker-based engine execution where supported.
- Built-in Alpha-Beta search fallback for unsupported environments.

### 🎨 Customization & Themes
Eight customizable visual themes:

1. Midnight Gold
2. Emerald Forest
3. Ocean Breeze
4. Royal Purple
5. Sunset Royale
6. Classic Wood
7. Marble Luxe
8. Cyber Neon

Themes customize the chessboard, highlights, and interface accents.

### 🏆 Player Progress & Statistics
- Player profile and avatar customization.
- Local leaderboard.
- Wins, losses, draws, and win percentage.
- Playing statistics and recent game records.
- Achievement badges and milestones.
- Persistent preferences and progress using LocalStorage.

### 📚 Chess Learning & Puzzles
- Interactive Chess School.
- 12 visual and playable chess lessons.
- Daily Chess Challenge.
- Tactical puzzles.
- Learning resources for chess pieces, rules, and special moves.

### 🎵 Interactive Experience
- Web Audio API sound effects.
- Optional ambient background music.
- Smooth screen transitions.
- Animated chess pieces and interface elements.
- Victory animations and visual feedback.
- Responsive desktop and mobile layouts.

---

## 🖥️ Application Screens

The application includes 11 dedicated screens:

| Screen | Description |
|---|---|
| Main Menu | Main dashboard and navigation |
| Play Game | Game mode selection |
| Difficulty Selection | Choose AI difficulty |
| Chess Arena | Main chess gameplay |
| Leaderboard | Local player rankings |
| How to Play | Interactive chess learning |
| Theme Gallery | Visual theme customization |
| Player Profile | Player information and achievements |
| Settings | Sound, preferences, and controls |
| Daily Challenge | Daily chess puzzles |
| Game Results | Match outcome and statistics |

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure and semantic markup |
| CSS3 | Styling, animations, themes, and responsive layouts |
| Vanilla JavaScript | Application logic and screen navigation |
| chess.js v0.12.1 | Chess rules, legal moves, FEN, and PGN |
| Stockfish.js v10.0.2 | Computer opponent and chess analysis |
| LocalStorage | Local profiles, statistics, and preferences |
| Web Audio API | Sound effects and ambient audio |
| SVG | Custom chess pieces and visual artwork |
| Node.js | Optional local development server |

---

## 📁 Project Structure

```text
Royal Chess Master/
│
├── index.html
├── server.js
├── README.md
│
├── css/
│   ├── themes.css
│   └── styles.css
│
├── js/
│   ├── pieces.js
│   ├── storage.js
│   ├── audio.js
│   ├── themes.js
│   ├── ai-engine.js
│   ├── puzzles.js
│   ├── learn.js
│   ├── game.js
│   └── app.js
│
└── vendor/
    ├── chess.js
    └── stockfish.js
```

### 📌 Important Modules

- **pieces.js:** Custom SVG chess pieces and artwork.
- **storage.js:** LocalStorage management for profiles, statistics, and achievements.
- **audio.js:** Sound effects and ambient audio.
- **themes.js:** Theme selection and customization.
- **ai-engine.js:** Stockfish integration and fallback engine.
- **puzzles.js:** Daily challenges and tactical puzzles.
- **learn.js:** Interactive chess lessons.
- **game.js:** Chessboard, gameplay, timers, and game rules integration.
- **app.js:** Application navigation, screen management, and other interface features.

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Google Chrome, Microsoft Edge, or Firefox).
- Node.js installed (recommended for local server execution).
- VS Code (optional, for development).

### 1. Clone the Repository

```bash
git clone https://github.com/zishan-codes/RoyalChessMaster.git
```

### 2. Open the Project Directory

```bash
cd "Royal Chess Master"
```

### 3. Start the Application

**Option 1: Node.js Server (Recommended)**

```bash
node server.js
```

Open the following address in your browser:

```text
http://127.0.0.1:3000
```

**Option 2: VS Code Live Server**

1. Open the project folder in VS Code.
2. Install the Live Server extension if required.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

**Option 3: Direct Browser Access**

Open `index.html` directly in your browser.

Note: Browser security restrictions may prevent Web Workers from running through `file://`. In that case, the application may use its built-in fallback engine if implemented and supported by the browser.

---

## 🎮 How to Play

1. Launch Royal Chess Master.
2. Select **Play Now** from the main menu.
3. Choose Player vs Player or Player vs Computer.
4. Select an AI difficulty if playing against the computer.
5. Choose a time control if available.
6. Make moves by selecting and moving chess pieces.
7. Use the available controls to undo, restart, or flip the board.
8. Complete the match and view your game result.

---

## 💾 Data Storage

The application uses browser LocalStorage to maintain locally stored information, including:

- Player profiles.
- Game statistics.
- Leaderboard records.
- Selected themes.
- Application preferences.
- Achievement progress.

**Note:** The current leaderboard and player records are stored locally in the browser. They are not shared across devices and do not represent a global online ranking system.

---

## 🧪 Testing & Verification

The application should be verified against the following scenarios:

- [ ] Chessboard renders correctly.
- [ ] Legal and illegal moves are handled correctly.
- [ ] Check and checkmate detection works.
- [ ] Castling and en passant work.
- [ ] Pawn promotion works.
- [ ] Draw and stalemate conditions are handled.
- [ ] Computer opponent makes valid moves.
- [ ] All three difficulty levels work as intended.
- [ ] Undo and restart controls work.
- [ ] Themes apply correctly.
- [ ] Statistics persist after refreshing the browser.
- [ ] Navigation and back buttons work across screens.
- [ ] Mobile and desktop layouts remain usable.

---

## 🔮 Future Scope

Potential future enhancements include:

- Online multiplayer chess.
- User authentication and cloud-based profiles.
- Global leaderboard and competitive rankings.
- Online tournaments and matchmaking.
- Game replay and PGN export.
- Advanced chess analysis and move evaluation.
- Cloud synchronization across devices.
- Progressive Web App (PWA) support.

---

## 🎓 Academic Information

| Field | Details |
|---|---|
| Project Title | Royal Chess Master — Royal Strategy Arena |
| Course | Internet and Web Technology (IWT) |
| Degree | Bachelor of Technology (B.Tech) |
| Branch | Computer Science & Engineering |
| Semester | 5th Semester |
| Institution | Indore Institute of Science & Technology (IIST) |
| Project Type | Academic Web Development Project |

---

## 👨‍💻 Author

**Mohammad Zishan**  
B.Tech — Computer Science & Engineering  
Indore Institute of Science & Technology

---

## 📄 License

This project is developed for academic and educational purposes.

Third-party libraries such as chess.js and Stockfish.js remain subject to their respective licenses. Refer to their original license files for usage and distribution terms.

---

<p align="center">

**♟️ Think Strategically. Play Brilliantly. Rule the Board.**

*Royal Chess Master — Where Strategy Meets Experience.*

</p>
