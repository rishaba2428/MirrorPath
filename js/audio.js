// MirrorPath — Zero-dependency Web Audio sound effects synthesizer

(() => {
  const MUTE_STORAGE_KEY = "mirrorpath-muted";
  let audioCtx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) {
      try {
        audioCtx = new AudioCtor();
      } catch {
        return null;
      }
    }
    if (audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, endFreq, duration, type = "sine", gainPeak = 0.08, delay = 0) {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  window.MirrorAudio = {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
      } catch {
        // Ignore storage errors
      }
      if (!muted) playTone(520, 680, 0.09, "triangle", 0.05);
      return muted;
    },
    laserOn() {
      playTone(260, 740, 0.16, "sawtooth", 0.04);
      playTone(520, 1040, 0.18, "sine", 0.045, 0.03);
    },
    rotate() {
      playTone(440, 320, 0.055, "triangle", 0.055);
    },
    targetHit(order = 1) {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const freq = notes[Math.min(notes.length - 1, Math.max(0, order - 1))];
      playTone(freq, freq * 1.01, 0.18, "sine", 0.075);
    },
    wrongOrder() {
      playTone(190, 145, 0.14, "square", 0.045);
      playTone(155, 115, 0.16, "square", 0.04, 0.09);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(f, f, 0.28, "triangle", 0.07, idx * 0.085);
      });
    },
  };
})();
