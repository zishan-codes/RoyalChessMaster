/**
 * ChessMaster — Web Audio API Sound Effects & Ambient Music Synthesizer
 * Generates clean tactile chess audio offline without external MP3 files.
 */
window.ChessAudio = (function () {
  let ctx = null;
  let musicTimer = null;
  let musicRunning = false;
  let chordStep = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function isSoundOn() {
    return window.ChessStorage.getSettings().sound;
  }

  function playTone(freq, duration, type = "sine", gainVal = 0.14, slideTo = null) {
    if (!isSoundOn()) return;
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playMove() {
    playTone(270, 0.075, "triangle", 0.16, 175);
  }

  function playCapture() {
    playTone(190, 0.12, "sawtooth", 0.16, 85);
    setTimeout(() => playTone(360, 0.06, "triangle", 0.08, 200), 18);
  }

  function playCheck() {
    playTone(580, 0.12, "sine", 0.15, 760);
    setTimeout(() => playTone(880, 0.18, "triangle", 0.12), 70);
  }

  function playCastle() {
    playMove();
    setTimeout(playMove, 95);
  }

  function playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.28, "triangle", 0.13), idx * 95);
    });
  }

  function playDefeat() {
    [392, 349.23, 293.66].forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.25, "sine", 0.11), idx * 120);
    });
  }

  function playClick() {
    playTone(460, 0.04, "sine", 0.06, 380);
  }

  // Gentle ambient chord pad loop
  const CHORDS = [
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
    [164.81, 196.0, 246.94, 329.63], // Em7
  ];

  function playAmbientChord() {
    const settings = window.ChessStorage.getSettings();
    if (!settings.music) return;
    const ac = ensureContext();
    if (!ac) return;

    const notes = CHORDS[chordStep % CHORDS.length];
    chordStep++;
    const now = ac.currentTime;

    notes.forEach((freq) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 0.9);
      gain.gain.linearRampToValueAtTime(0.0001, now + 3.6);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 3.7);
    });
  }

  function syncMusic() {
    const shouldPlay = window.ChessStorage.getSettings().music;
    if (shouldPlay && !musicRunning) {
      musicRunning = true;
      playAmbientChord();
      musicTimer = setInterval(playAmbientChord, 3800);
    } else if (!shouldPlay && musicRunning) {
      musicRunning = false;
      if (musicTimer) clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    playMove,
    playCapture,
    playCheck,
    playCastle,
    playVictory,
    playDefeat,
    playClick,
    syncMusic,
  };
})();
