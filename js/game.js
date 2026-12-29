// MirrorPath — Phase 2 & 3 Game Screen, Symmetrical Arena & Mirrored Paths

(() => {
  const THEME_STORAGE_KEY = "mirrorpath-theme";
  const root = document.documentElement;
  const shell = document.getElementById("playareaShell");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const overlay = document.getElementById("playareaOverlay");
  const overlayBadge = document.getElementById("overlayBadge");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayText = document.getElementById("overlayText");
  const startBtn = document.getElementById("startBtn");
  const secondaryOverlayBtn = document.getElementById("secondaryOverlayBtn");
  const levelSwitchBtn = document.getElementById("levelSwitchBtn");
  const levelSwitchLabel = document.getElementById("levelSwitchLabel");
  const hintBtn = document.getElementById("hintBtn");
  const laserBtn = document.getElementById("laserBtn");
  const muteBtn = document.getElementById("muteBtn");
  const muteIcon = document.getElementById("muteIcon");
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseIcon = document.getElementById("pauseIcon");
  const resetBtn = document.getElementById("resetBtn");
  const mobileToggleBtn = document.getElementById("mobileToggleBtn");
  const mobileResetBtn = document.getElementById("mobileResetBtn");
  const hudLevel = document.getElementById("hudLevel");
  const hudSequence = document.getElementById("hudSequence");
  const hudTime = document.getElementById("hudTime");
  const hudMoves = document.getElementById("hudMoves");
  const hudScore = document.getElementById("hudScore");
  const overlayStars = document.getElementById("overlayStars");
  const overlayStats = document.getElementById("overlayStats");
  const statScore = document.getElementById("statScore");
  const statTime = document.getElementById("statTime");
  const statMoves = document.getElementById("statMoves");
  const statBest = document.getElementById("statBest");
  const hudState = document.getElementById("hudState");
  const hudLaser = document.getElementById("hudLaser");
  const hudDetect = document.getElementById("hudDetect");
  const hudMirror = document.getElementById("hudMirror");
  const hudMotion = document.getElementById("hudMotion");
  const hudPathSync = document.getElementById("hudPathSync");
  const hudDimensions = document.getElementById("hudDimensions");
  const playerPrimaryEl = document.getElementById("playerPrimary");
  const playerMirrorEl = document.getElementById("playerMirror");

  if (!shell || !canvas || !ctx) return;

  // Phase 10 — Playable Levels with required target sequence (T1 → T2 → ... → Goal).
  // Coordinates are normalized strictly inside the LEFT half (0..1, 0..1);
  // the RIGHT realm mathematically reflects position & negates mirror angles.
  const PROGRESS_STORAGE_KEY = "mirrorpath-progress-v1";

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }

  const LEVELS = [
    {
      id: 1,
      title: "First Reflection",
      description:
        "Fire the laser and rotate M1, M3 & M5 so the beam strikes targets in order: 1 → 2 → 3.",
      hint: "Align M1 (45°), M3 (−45°), and M5 (45°) to complete the chain.",
      baseScore: 1000,
      parMoves: 5,
      parTime: 45,
      pathNodes: [
        { nx: 0.24, ny: 0.84, kind: "start" },
        { nx: 0.24, ny: 0.64, kind: "bend" },
        { nx: 0.72, ny: 0.64, kind: "checkpoint" },
        { nx: 0.72, ny: 0.42, kind: "bend" },
        { nx: 0.30, ny: 0.42, kind: "checkpoint" },
        { nx: 0.30, ny: 0.24, kind: "bend" },
        { nx: 0.66, ny: 0.24, kind: "goal" },
      ],
      mirrors: [
        { id: "M1", nx: 0.24, ny: 0.64, angleDeg: 0, solvedAngleDeg: 45 },
        { id: "M2", nx: 0.72, ny: 0.64, angleDeg: 45, solvedAngleDeg: 45 },
        { id: "M3", nx: 0.72, ny: 0.42, angleDeg: 0, solvedAngleDeg: -45 },
        { id: "M4", nx: 0.30, ny: 0.42, angleDeg: -45, solvedAngleDeg: -45 },
        { id: "M5", nx: 0.30, ny: 0.24, angleDeg: 0, solvedAngleDeg: 45 },
      ],
      targets: [
        { id: "T1", order: 1, nx: 0.48, ny: 0.64, isFinal: false },
        { id: "T2", order: 2, nx: 0.51, ny: 0.42, isFinal: false },
        { id: "T3", order: 3, nx: 0.66, ny: 0.24, isFinal: true },
      ],
      obstacles: [],
    },
    {
      id: 2,
      title: "Mirror Relay",
      description:
        "Guide the beam from the inner emitter around the barrier walls across 4 targets: 1 → 2 → 3 → 4.",
      hint: "Align M1 (−45°), M2 (−45°), M4 (45°), and M5 (−45°) to bypass both barriers.",
      baseScore: 1500,
      parMoves: 8,
      parTime: 60,
      pathNodes: [
        { nx: 0.76, ny: 0.84, kind: "start" },
        { nx: 0.76, ny: 0.66, kind: "bend" },
        { nx: 0.20, ny: 0.66, kind: "checkpoint" },
        { nx: 0.20, ny: 0.44, kind: "bend" },
        { nx: 0.76, ny: 0.44, kind: "checkpoint" },
        { nx: 0.76, ny: 0.24, kind: "bend" },
        { nx: 0.20, ny: 0.24, kind: "goal" },
      ],
      mirrors: [
        { id: "M1", nx: 0.76, ny: 0.66, angleDeg: 45, solvedAngleDeg: -45 },
        { id: "M2", nx: 0.20, ny: 0.66, angleDeg: 0, solvedAngleDeg: -45 },
        { id: "M3", nx: 0.20, ny: 0.44, angleDeg: 45, solvedAngleDeg: 45 },
        { id: "M4", nx: 0.76, ny: 0.44, angleDeg: -45, solvedAngleDeg: 45 },
        { id: "M5", nx: 0.76, ny: 0.24, angleDeg: 45, solvedAngleDeg: -45 },
      ],
      targets: [
        { id: "T1", order: 1, nx: 0.48, ny: 0.66, isFinal: false },
        { id: "T2", order: 2, nx: 0.48, ny: 0.44, isFinal: false },
        { id: "T3", order: 3, nx: 0.56, ny: 0.24, isFinal: false },
        { id: "T4", order: 4, nx: 0.20, ny: 0.24, isFinal: true },
      ],
      obstacles: [
        { id: "B1", nx: 0.48, ny: 0.77, nw: 0.28, nh: 0.042 },
        { id: "B2", nx: 0.48, ny: 0.55, nw: 0.34, nh: 0.042 },
      ],
    },
  ];

  // Dynamic active-level geometry accessors (defaults to Level 1)
  let MIRROR_PATH_NODES = LEVELS[0].pathNodes;
  let START_NODE = MIRROR_PATH_NODES[0];
  let GOAL_NODE = MIRROR_PATH_NODES[MIRROR_PATH_NODES.length - 1];
  let TARGET_DEFS = LEVELS[0].targets;
  let OBSTACLE_DEFS = LEVELS[0].obstacles;
  let FINAL_TARGET_ID = TARGET_DEFS[TARGET_DEFS.length - 1].id;

  function createInitialMirrors(levelIndex = 0) {
    const level = LEVELS[levelIndex] || LEVELS[0];
    return level.mirrors.map((m) => ({
      id: m.id,
      nx: m.nx,
      ny: m.ny,
      angleDeg: m.angleDeg,
      targetAngleDeg: m.angleDeg,
      solvedAngleDeg: m.solvedAngleDeg,
    }));
  }

  function normalizeAngleDeg(deg) {
    let a = ((deg + 90) % 180 + 180) % 180 - 90;
    if (Math.abs(a + 90) < 0.001) a = 90;
    return Math.round(a * 100) / 100;
  }

  // Game screen state: "ready" | "playing" | "paused" | "complete"
  const state = {
    mode: "ready",
    levelIndex: 0,
    width: 0,
    height: 0,
    dpr: 1,
    bounds: { x: 0, y: 0, w: 0, h: 0 },
    player: {
      nx: START_NODE.nx,
      ny: START_NODE.ny,
      radius: 13,
      angle: -Math.PI / 2, // Faces upward toward the route by default
      vx: 0,
      vy: 0,
      isMoving: false,
      movingGraceTimer: 0,
      onPath: true,
      atGoal: false,
    },
    laser: {
      active: false,
      progress: 0, // 0..1 normalized beam propagation
      travelDist: 0, // Current traveled beam distance in CSS pixels
      totalDist: 0, // Full ray-cast distance in CSS pixels
      hitGoal: false,
      hitWall: false,
      wallName: "",
      bounces: 0,
      lastIncidenceDeg: 0,
      detectedMirrorIndices: new Set(),
      hitTargetIds: new Set(),
      hitTargetOrder: [],
      expectedOrder: 1,
      sequenceValid: true,
      sequenceComplete: false,
      wrongOrderTargetId: "",
      lastDetection: "Standby",
      hoveringEmitter: false,
    },
    victoryTimer: 0,
    pendingVictory: false,
    elapsedSeconds: 0,
    lastDisplayedSec: -1,
    moves: 0,
    score: 0,
    stars: 0,
    mistakes: 0,
    hintsUsed: 0,
    hintMirrorIndex: -1,
    hintTimer: 0,
    progress: loadProgress(),
    mirrors: createInitialMirrors(0),
    selectedMirrorIndex: 0,
    hoveredMirrorIndex: -1,
    trail: [],
    activeKeys: new Set(),
    activeDirs: new Set(),
    pointerActive: false,
    lastTime: 0,
    time: 0,
    pulsePhase: 0,
  };

  function getPalette() {
    const isLight = root.getAttribute("data-theme") === "light";
    return isLight
      ? {
          canvasBg: "#f1f5f9",
          fieldLeft: "rgba(2, 132, 199, 0.045)",
          fieldRight: "rgba(99, 102, 241, 0.045)",
          fieldBase: "#ffffff",
          grid: "rgba(15, 23, 42, 0.06)",
          gridMajor: "rgba(15, 23, 42, 0.11)",
          border: "rgba(2, 132, 199, 0.48)",
          borderMirror: "rgba(99, 102, 241, 0.48)",
          mirrorGlow: "rgba(99, 102, 241, 0.14)",
          mirrorLine: "rgba(79, 70, 229, 0.65)",
          mirrorCore: "#ffffff",
          labelLeft: "rgba(2, 132, 199, 0.72)",
          labelRight: "rgba(79, 70, 229, 0.72)",
          labelMuted: "rgba(71, 85, 105, 0.65)",
          primary: "#0284c7",
          secondary: "#6366f1",
          primarySoft: "rgba(2, 132, 199, 0.12)",
          secondarySoft: "rgba(99, 102, 241, 0.12)",
          primaryGlow: "rgba(2, 132, 199, 0.25)",
          secondaryGlow: "rgba(99, 102, 241, 0.24)",
          pathBedLeft: "rgba(2, 132, 199, 0.085)",
          pathBedRight: "rgba(99, 102, 241, 0.085)",
          pathEdgeLeft: "rgba(2, 132, 199, 0.36)",
          pathEdgeRight: "rgba(99, 102, 241, 0.36)",
          goalAccent: "#059669",
          goalSoft: "rgba(5, 150, 105, 0.16)",
          markerCore: "#ffffff",
          cornerLeft: "#0284c7",
          cornerRight: "#6366f1",
          tick: "rgba(15, 23, 42, 0.18)",
          emitterBody: "#334155",
          emitterTrim: "#64748b",
          emitterIdle: "#d97706",
          laserOuter: "rgba(225, 29, 72, 0.22)",
          laserMid: "rgba(244, 63, 94, 0.65)",
          laserCore: "#fff1f2",
          laserSpark: "#fb7185",
          mirrorHousing: "#334155",
          mirrorGlass: "#bae6fd",
          mirrorSheen: "#ffffff",
          mirrorSelected: "#f59e0b",
          obstacleFill: "#334155",
          obstacleStripe: "rgba(245, 158, 11, 0.55)",
          obstacleBorder: "#b45309",
        }
      : {
          canvasBg: "#070c18",
          fieldLeft: "rgba(56, 189, 248, 0.045)",
          fieldRight: "rgba(129, 140, 248, 0.045)",
          fieldBase: "#0c1425",
          grid: "rgba(148, 163, 184, 0.065)",
          gridMajor: "rgba(148, 163, 184, 0.12)",
          border: "rgba(56, 189, 248, 0.48)",
          borderMirror: "rgba(129, 140, 248, 0.48)",
          mirrorGlow: "rgba(129, 140, 248, 0.20)",
          mirrorLine: "rgba(165, 180, 252, 0.68)",
          mirrorCore: "#e0e7ff",
          labelLeft: "rgba(56, 189, 248, 0.72)",
          labelRight: "rgba(165, 180, 252, 0.72)",
          labelMuted: "rgba(148, 163, 184, 0.58)",
          primary: "#38bdf8",
          secondary: "#818cf8",
          primarySoft: "rgba(56, 189, 248, 0.13)",
          secondarySoft: "rgba(129, 140, 248, 0.13)",
          primaryGlow: "rgba(56, 189, 248, 0.28)",
          secondaryGlow: "rgba(129, 140, 248, 0.28)",
          pathBedLeft: "rgba(56, 189, 248, 0.085)",
          pathBedRight: "rgba(129, 140, 248, 0.085)",
          pathEdgeLeft: "rgba(56, 189, 248, 0.34)",
          pathEdgeRight: "rgba(129, 140, 248, 0.34)",
          goalAccent: "#34d399",
          goalSoft: "rgba(52, 211, 153, 0.18)",
          markerCore: "#f8fafc",
          cornerLeft: "#38bdf8",
          cornerRight: "#818cf8",
          tick: "rgba(148, 163, 184, 0.24)",
          emitterBody: "#1e293b",
          emitterTrim: "#64748b",
          emitterIdle: "#f59e0b",
          laserOuter: "rgba(244, 63, 94, 0.28)",
          laserMid: "rgba(251, 113, 133, 0.78)",
          laserCore: "#fff1f2",
          laserSpark: "#fda4af",
          mirrorHousing: "#1e293b",
          mirrorGlass: "#7dd3fc",
          mirrorSheen: "#f8fafc",
          mirrorSelected: "#fbbf24",
          obstacleFill: "#1e293b",
          obstacleStripe: "rgba(251, 191, 36, 0.42)",
          obstacleBorder: "#f59e0b",
        };
  }

  // Pure symmetry math helpers
  function mirrorXAcrossAxis(x, centerX) {
    return centerX + (centerX - x);
  }

  function getHalfMetrics() {
    const { x, y, w, h } = state.bounds;
    const halfW = w / 2;
    const centerX = x + halfW;
    const centerY = y + h / 2;
    const margin = Math.max(state.player.radius + 8, Math.min(26, Math.min(halfW, h) * 0.07));
    const usableW = Math.max(1, halfW - margin * 2);
    const usableH = Math.max(1, h - margin * 2);
    return { x, y, w, h, halfW, centerX, centerY, margin, usableW, usableH };
  }

  function normToPrimaryPx(nx, ny, m = getHalfMetrics()) {
    return {
      x: m.x + m.margin + nx * m.usableW,
      y: m.y + m.margin + ny * m.usableH,
    };
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
    return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
  }

  function getLaneWidth(m = getHalfMetrics()) {
    return Math.max(24, Math.min(48, Math.min(m.halfW, m.h) * 0.14));
  }

  function evaluatePathStatus() {
    const m = getHalfMetrics();
    const pos = normToPrimaryPx(state.player.nx, state.player.ny, m);
    const laneHalf = getLaneWidth(m) * 0.56;

    let minDist = Infinity;
    for (let i = 0; i < MIRROR_PATH_NODES.length - 1; i++) {
      const a = normToPrimaryPx(MIRROR_PATH_NODES[i].nx, MIRROR_PATH_NODES[i].ny, m);
      const b = normToPrimaryPx(MIRROR_PATH_NODES[i + 1].nx, MIRROR_PATH_NODES[i + 1].ny, m);
      const d = distToSegment(pos.x, pos.y, a.x, a.y, b.x, b.y);
      if (d < minDist) minDist = d;
    }

    const goalPx = normToPrimaryPx(GOAL_NODE.nx, GOAL_NODE.ny, m);
    state.player.onPath = minDist <= laneHalf;
    state.player.atGoal = Math.hypot(pos.x - goalPx.x, pos.y - goalPx.y) <= laneHalf;
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeIcon) {
      themeIcon.textContent = theme === "light" ? "☾" : "☀";
    }
    if (themeToggle) {
      const nextTheme = theme === "light" ? "dark" : "light";
      themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
    }
    render();
  }

  function initTheme() {
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      savedTheme = null;
    }
    const prefersLight =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    applyTheme(savedTheme || (prefersLight ? "light" : "dark"));
  }

  function formatClock(totalSeconds) {
    const whole = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function calculateLevelResult(level) {
    const speedBonus = Math.max(0, Math.round((level.parTime - state.elapsedSeconds) * 10));
    const moveDiff = level.parMoves - state.moves;
    const moveBonus = moveDiff >= 0 ? moveDiff * 60 : Math.max(-350, moveDiff * 35);
    const perfectBonus = state.mistakes === 0 ? 200 : 0;
    const hintPenalty = state.hintsUsed * 50;
    const score = Math.max(100, Math.round(level.baseScore + speedBonus + moveBonus + perfectBonus - hintPenalty));

    let stars = 1;
    if (state.mistakes === 0 && state.moves <= level.parMoves + 2 && state.elapsedSeconds <= level.parTime && state.hintsUsed === 0) {
      stars = 3;
    } else if (state.moves <= level.parMoves + 6 || state.elapsedSeconds <= level.parTime * 1.6) {
      stars = 2;
    }
    return { score, stars };
  }

  function recordLevelCompletion() {
    const level = LEVELS[state.levelIndex] || LEVELS[0];
    const result = calculateLevelResult(level);
    state.score = result.score;
    state.stars = result.stars;

    const key = `L${level.id}`;
    const prev = state.progress[key] || { bestScore: 0, bestStars: 0, bestTime: null };
    state.progress[key] = {
      bestScore: Math.max(prev.bestScore || 0, result.score),
      bestStars: Math.max(prev.bestStars || 0, result.stars),
      bestTime:
        prev.bestTime === null
          ? Math.round(state.elapsedSeconds)
          : Math.min(prev.bestTime, Math.round(state.elapsedSeconds)),
    };
    saveProgress(state.progress);
  }

  function getTotalBestScore() {
    return LEVELS.reduce((sum, lvl) => sum + ((state.progress[`L${lvl.id}`] || {}).bestScore || 0), 0);
  }

  function updateHud() {
    const level = LEVELS[state.levelIndex] || LEVELS[0];

    if (hudLevel) {
      hudLevel.textContent = `${level.id}/${LEVELS.length}`;
    }

    if (levelSwitchLabel) {
      levelSwitchLabel.textContent = `L${level.id}`;
    }

    if (hudState) {
      hudState.textContent =
        state.mode === "complete"
          ? "Cleared"
          : state.mode === "playing"
          ? "Active"
          : state.mode === "paused"
          ? "Paused"
          : "Ready";
    }

    if (hudMotion) {
      hudMotion.textContent = state.player.isMoving ? "Moving" : "Idle";
    }

    if (hudTime) {
      hudTime.textContent = formatClock(state.elapsedSeconds);
    }

    if (hudMoves) {
      hudMoves.textContent = String(state.moves);
    }

    if (hudScore) {
      const shownScore =
        state.mode === "complete"
          ? state.score
          : state.mode === "ready"
          ? getTotalBestScore()
          : calculateLevelResult(level).score;
      hudScore.textContent = String(shownScore);
    }

    if (hudMirror && state.mirrors[state.selectedMirrorIndex]) {
      const mObj = state.mirrors[state.selectedMirrorIndex];
      const shownAngle = Math.round(normalizeAngleDeg(mObj.angleDeg));
      hudMirror.textContent = `${mObj.id} · ${shownAngle}°`;
    }

    if (hudSequence) {
      const total = TARGET_DEFS.length;
      if (state.laser.sequenceComplete) {
        hudSequence.textContent = `Done ${total}/${total}`;
      } else if (!state.laser.sequenceValid) {
        hudSequence.textContent = "Wrong Order";
      } else {
        hudSequence.textContent = `${state.laser.hitTargetIds.size}/${total}`;
      }
      hudSequence.classList.toggle("is-error", !state.laser.sequenceValid);
      hudSequence.classList.toggle("is-complete", state.laser.sequenceComplete);
    }

    if (hudLaser) {
      if (state.laser.active) {
        if (state.laser.sequenceComplete) {
          hudLaser.textContent = `Solved · ${state.laser.bounces}b`;
        } else if (state.laser.hitGoal && state.laser.progress >= 0.999) {
          hudLaser.textContent = `Linked · ${state.laser.bounces}b`;
        } else if (state.laser.progress >= 0.999) {
          hudLaser.textContent = `Hit · ${state.laser.bounces}b`;
        } else {
          hudLaser.textContent = "Traveling";
        }
      } else {
        hudLaser.textContent = state.mode === "ready" ? "Standby" : "Off";
      }
      hudLaser.classList.toggle("is-on", state.laser.active);
    }

    if (hudDetect) {
      hudDetect.textContent = state.laser.active ? state.laser.lastDetection : state.mode === "ready" ? "Standby" : "Off";
      hudDetect.classList.toggle("is-target", state.laser.active && state.laser.sequenceComplete);
      hudDetect.classList.toggle(
        "is-wall",
        state.laser.active && (!state.laser.sequenceValid || (state.laser.hitWall && state.laser.progress >= 0.999))
      );
    }

    if (laserBtn) {
      laserBtn.classList.toggle("is-active", state.laser.active);
      laserBtn.setAttribute("aria-pressed", String(state.laser.active));
      laserBtn.setAttribute(
        "aria-label",
        state.laser.active ? "Turn off laser emitter" : "Fire laser emitter and start puzzle"
      );
    }

    if (muteBtn && muteIcon && window.MirrorAudio) {
      const muted = window.MirrorAudio.isMuted();
      muteIcon.textContent = muted ? "✕" : "♪";
      muteBtn.setAttribute("aria-pressed", String(muted));
      muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
    }

    if (hudPathSync) {
      if (state.laser.sequenceComplete) {
        hudPathSync.textContent = "Solved";
      } else if (state.mode === "ready") {
        hudPathSync.textContent = "On Start";
      } else {
        hudPathSync.textContent = state.player.onPath ? "Aligned" : "Free Move";
      }
    }

    if (hudDimensions && state.bounds.w > 0) {
      hudDimensions.textContent = `${Math.round(state.bounds.w)}×${Math.round(state.bounds.h)}`;
    }

    if (pauseBtn && pauseIcon) {
      pauseBtn.disabled = state.mode === "ready";
      pauseIcon.textContent = state.mode === "paused" ? "▶" : "❚❚";
      pauseBtn.setAttribute(
        "aria-label",
        state.mode === "paused" ? "Resume game" : "Pause game"
      );
    }

    if (mobileToggleBtn) {
      mobileToggleBtn.textContent =
        state.mode === "playing" ? "Pause" : state.mode === "paused" ? "Resume" : "Start";
    }

    if (!overlay) return;
    if (secondaryOverlayBtn) secondaryOverlayBtn.hidden = true;
    if (overlayStats) overlayStats.hidden = true;
    if (overlayStars) overlayStars.hidden = true;

    if (state.mode === "playing") {
      overlay.classList.add("is-hidden");
    } else if (state.mode === "complete") {
      const hasNext = state.levelIndex < LEVELS.length - 1;
      const lvlRecord = state.progress[`L${level.id}`] || { bestScore: state.score };
      overlay.classList.remove("is-hidden");
      if (overlayStats) overlayStats.hidden = false;
      if (overlayStars) {
        overlayStars.hidden = false;
        overlayStars.querySelectorAll(".star-icon").forEach((starEl, i) => {
          starEl.classList.toggle("is-earned", i < state.stars);
        });
      }
      if (statScore) statScore.textContent = String(state.score);
      if (statTime) statTime.textContent = formatClock(state.elapsedSeconds);
      if (statMoves) statMoves.textContent = String(state.moves);
      if (statBest) statBest.textContent = String(lvlRecord.bestScore || state.score);
      if (overlayBadge) overlayBadge.textContent = `Level ${level.id} Complete`;
      if (overlayTitle) overlayTitle.textContent = hasNext ? `${level.title} Cleared!` : "All Levels Cleared!";
      if (overlayText) {
        overlayText.textContent = hasNext
          ? `Exact target sequence (${TARGET_DEFS.map((t) => t.order).join(" → ")}) completed across both realms! Continue to Level ${level.id + 1}.`
          : `You solved both MirrorPath levels with exact reflected target sequences!`;
      }
      if (startBtn) startBtn.textContent = hasNext ? `Next Level (${level.id + 1})` : "Play Level 1";
      if (secondaryOverlayBtn) {
        secondaryOverlayBtn.hidden = false;
        secondaryOverlayBtn.textContent = "Replay Level";
      }
    } else if (state.mode === "paused") {
      overlay.classList.remove("is-hidden");
      if (overlayBadge) overlayBadge.textContent = "Paused";
      if (overlayTitle) overlayTitle.textContent = "Arena Paused";
      if (overlayText) {
        overlayText.textContent = "Resume anytime to continue aligning the mirrored laser sequence.";
      }
      if (startBtn) startBtn.textContent = "Resume";
    } else {
      overlay.classList.remove("is-hidden");
      if (overlayBadge) overlayBadge.textContent = `Level ${level.id} · Phase 10`;
      if (overlayTitle) overlayTitle.textContent = level.title;
      if (overlayText) {
        overlayText.textContent = level.description;
      }
      if (startBtn) startBtn.textContent = "Fire Laser & Start";
    }
  }

  function resizeCanvas() {
    const rect = shell.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    state.width = width;
    state.height = height;
    state.dpr = dpr;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Symmetrical inner play area frame padding scaled cleanly for mobile & desktop
    const padX = Math.max(10, Math.min(28, Math.round(width * 0.03)));
    const padY = Math.max(10, Math.min(26, Math.round(height * 0.038)));

    state.bounds = {
      x: padX,
      y: padY,
      w: Math.max(40, width - padX * 2),
      h: Math.max(40, height - padY * 2),
    };

    const baseSize = Math.min(state.bounds.w / 2, state.bounds.h);
    state.player.radius = Math.max(8, Math.min(14, baseSize * 0.044));

    evaluatePathStatus();
    updateHud();
    render();
  }

  function getMarkerPositions() {
    const m = getHalfMetrics();
    const primary = normToPrimaryPx(state.player.nx, state.player.ny, m);
    const mirrorX = mirrorXAcrossAxis(primary.x, m.centerX);
    return {
      primaryX: primary.x,
      primaryY: primary.y,
      mirrorX,
      mirrorY: primary.y,
      centerX: m.centerX,
      centerY: m.centerY,
    };
  }

  function recordTrail() {
    const { nx, ny } = state.player;
    const last = state.trail[state.trail.length - 1];
    if (!last || Math.hypot(nx - last.nx, ny - last.ny) > 0.008) {
      state.trail.push({ nx, ny });
      if (state.trail.length > 32) state.trail.shift();
    }
  }

  function movePlayerByPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    const m = getHalfMetrics();
    // Allow dragging/tapping on either realm and reflect smoothly across centerX
    const mappedX = px > m.centerX ? mirrorXAcrossAxis(px, m.centerX) : px;
    const nextNx = Math.max(0, Math.min(1, (mappedX - (m.x + m.margin)) / m.usableW));
    const nextNy = Math.max(0, Math.min(1, (py - (m.y + m.margin)) / m.usableH));

    const prev = normToPrimaryPx(state.player.nx, state.player.ny, m);
    const next = normToPrimaryPx(nextNx, nextNy, m);
    const dist = Math.hypot(next.x - prev.x, next.y - prev.y);
    if (dist > 1.2) {
      state.player.angle = Math.atan2(next.y - prev.y, next.x - prev.x);
      state.player.vx = (next.x - prev.x) / dist;
      state.player.vy = (next.y - prev.y) / dist;
      state.player.isMoving = true;
      state.player.movingGraceTimer = 0.14;
    }

    state.player.nx = nextNx;
    state.player.ny = nextNy;
    evaluatePathStatus();
    recordTrail();
    updateHud();
  }

  function syncLaserDetections(trace) {
    const prevDetect = state.laser.lastDetection;
    const prevBounces = state.laser.bounces;
    const prevGoal = state.laser.hitGoal;
    const prevWall = state.laser.hitWall;
    const prevCount = state.laser.detectedMirrorIndices.size;
    const prevSeqValid = state.laser.sequenceValid;
    const prevSeqComplete = state.laser.sequenceComplete;
    const prevExpected = state.laser.expectedOrder;
    const prevWrongId = state.laser.wrongOrderTargetId;
    const prevTargetCount = state.laser.hitTargetIds.size;

    state.laser.totalDist = trace.totalDist;
    if (trace.totalDist > 0) {
      state.laser.travelDist = Math.min(state.laser.travelDist, trace.totalDist);
      state.laser.progress = state.laser.travelDist / trace.totalDist;
    } else {
      state.laser.progress = 0;
    }

    const detected = new Set();
    const hitTargets = new Set();
    const hitOrder = [];
    let expectedOrder = 1;
    let sequenceValid = true;
    let sequenceComplete = false;
    let wrongOrderTargetId = "";
    let latestLabel = "Traveling";
    let hitGoalNow = false;
    let hitWallNow = false;
    let wallNameNow = "";

    for (const h of trace.hits) {
      if (h.dist <= state.laser.travelDist + 0.5) {
        if (h.type === "mirror") {
          detected.add(h.index);
          latestLabel = `${h.id} · ${h.incidenceDeg}°`;
        } else if (h.type === "target" || h.type === "goal") {
          const isFinal = h.type === "goal";
          if (isFinal) hitGoalNow = true;

          if (!hitTargets.has(h.id)) {
            hitOrder.push(h.id);
            if (sequenceValid && h.order === expectedOrder) {
              hitTargets.add(h.id);
              expectedOrder += 1;
              if (expectedOrder > TARGET_DEFS.length) {
                sequenceComplete = true;
                latestLabel = "Sequence!";
              } else {
                latestLabel = `${h.id} OK`;
              }
            } else if (sequenceValid && h.order !== expectedOrder) {
              sequenceValid = false;
              wrongOrderTargetId = h.id;
              latestLabel = `${h.id} ≠ T${expectedOrder}`;
            } else {
              latestLabel = `${h.id} ≠ T${expectedOrder}`;
            }
          }
        } else if (h.type === "obstacle") {
          hitWallNow = true;
          wallNameNow = "obstacle";
          if (sequenceValid) {
            latestLabel = "Blocked";
          }
        } else if (h.type === "wall") {
          hitWallNow = true;
          wallNameNow = h.wall;
          if (sequenceValid) {
            latestLabel = h.wall === "axis" ? "Axis" : "Wall";
          }
        }
      }
    }

    state.laser.detectedMirrorIndices = detected;
    state.laser.hitTargetIds = hitTargets;
    state.laser.hitTargetOrder = hitOrder;
    state.laser.expectedOrder = expectedOrder;
    state.laser.sequenceValid = sequenceValid;
    state.laser.sequenceComplete = sequenceComplete;
    state.laser.wrongOrderTargetId = wrongOrderTargetId;
    state.laser.lastDetection = latestLabel;
    state.laser.hitGoal = hitGoalNow;
    state.laser.hitWall = hitWallNow;
    state.laser.wallName = wallNameNow;
    state.laser.bounces = detected.size;
    state.laser.lastIncidenceDeg = trace.lastIncidenceDeg;

    if (!sequenceValid && prevSeqValid && state.mode === "playing") {
      state.mistakes += 1;
      if (window.MirrorAudio) window.MirrorAudio.wrongOrder();
    } else if (hitTargets.size > prevTargetCount && state.mode === "playing") {
      if (window.MirrorAudio) window.MirrorAudio.targetHit(hitTargets.size);
    }

    if (sequenceComplete && state.mode === "playing") {
      // Wait briefly so the player sees the emerald beam lock into the final target
      if (state.laser.travelDist >= trace.totalDist - 1 && !state.pendingVictory) {
        state.pendingVictory = true;
        state.victoryTimer = 0.55;
      }
      updateHud();
      return;
    } else if (!sequenceComplete && state.pendingVictory) {
      // Player moved a mirror before lock-in finished — cancel victory!
      state.pendingVictory = false;
      state.victoryTimer = 0;
    }

    if (
      prevDetect !== latestLabel ||
      prevBounces !== detected.size ||
      prevGoal !== hitGoalNow ||
      prevWall !== hitWallNow ||
      prevCount !== detected.size ||
      prevTargetCount !== hitTargets.size ||
      prevSeqValid !== sequenceValid ||
      prevSeqComplete !== sequenceComplete ||
      prevExpected !== expectedOrder ||
      prevWrongId !== wrongOrderTargetId
    ) {
      updateHud();
    }
  }

  function update(dt) {
    state.time += dt;
    state.pulsePhase += dt * 2.4;

    // Decay visual hint highlight ring
    if (state.hintTimer > 0) {
      state.hintTimer = Math.max(0, state.hintTimer - dt);
      if (state.hintTimer === 0) state.hintMirrorIndex = -1;
    }

    // Pause-safe level timer: only runs while actively playing before victory lock-in
    if (state.mode === "playing" && !state.pendingVictory) {
      state.elapsedSeconds += dt;
      const wholeSec = Math.floor(state.elapsedSeconds);
      if (wholeSec !== state.lastDisplayedSec) {
        state.lastDisplayedSec = wholeSec;
        if (hudTime) hudTime.textContent = formatClock(state.elapsedSeconds);
      }
    }

    // Constant physical beam travel speed scaled smoothly for desktop & mobile
    if (state.laser.active && state.mode === "playing") {
      const m = getHalfMetrics();
      const trace = traceLaserBeam(m, false);
      const speedPx = Math.max(460, Math.min(1250, (m.halfW + m.h) * 1.15));
      state.laser.travelDist = Math.min(trace.totalDist, state.laser.travelDist + speedPx * dt);
      syncLaserDetections(trace);

      if (state.pendingVictory && state.laser.sequenceComplete) {
        state.victoryTimer -= dt;
        if (state.victoryTimer <= 0) {
          state.pendingVictory = false;
          state.victoryTimer = 0;
          recordLevelCompletion();
          state.mode = "complete";
          state.activeKeys.clear();
          state.activeDirs.clear();
          state.player.isMoving = false;
          if (window.MirrorAudio) window.MirrorAudio.win();
          updateHud();
        }
      }
    }

    if (state.mode !== "playing") return;

    let dx = 0;
    let dy = 0;
    if (state.activeKeys.has("ArrowLeft") || state.activeKeys.has("KeyA") || state.activeDirs.has("left")) dx -= 1;
    if (state.activeKeys.has("ArrowRight") || state.activeKeys.has("KeyD") || state.activeDirs.has("right")) dx += 1;
    if (state.activeKeys.has("ArrowUp") || state.activeKeys.has("KeyW") || state.activeDirs.has("up")) dy -= 1;
    if (state.activeKeys.has("ArrowDown") || state.activeKeys.has("KeyS") || state.activeDirs.has("down")) dy += 1;

    const prevMoving = state.player.isMoving;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      const speed = 0.68; // Normalized units per second
      const m = getHalfMetrics();
      const aspect = Math.max(0.45, m.usableW / Math.max(1, m.usableH));

      const prevOnPath = state.player.onPath;
      const prevAtGoal = state.player.atGoal;

      state.player.nx = Math.max(0, Math.min(1, state.player.nx + (dx * speed * dt) / Math.max(0.85, aspect)));
      state.player.ny = Math.max(0, Math.min(1, state.player.ny + dy * speed * dt));
      state.player.angle = Math.atan2(dy, dx);
      state.player.vx = dx;
      state.player.vy = dy;
      state.player.isMoving = true;
      state.player.movingGraceTimer = 0.08;

      evaluatePathStatus();
      recordTrail();

      if (prevOnPath !== state.player.onPath || prevAtGoal !== state.player.atGoal || !prevMoving) {
        updateHud();
      }
    } else if (state.player.movingGraceTimer > 0) {
      state.player.movingGraceTimer = Math.max(0, state.player.movingGraceTimer - dt);
      if (state.player.movingGraceTimer === 0) {
        state.player.isMoving = false;
        state.player.vx = 0;
        state.player.vy = 0;
        if (prevMoving) updateHud();
      }
    } else if (state.player.isMoving) {
      state.player.isMoving = false;
      state.player.vx = 0;
      state.player.vy = 0;
      updateHud();
    }
  }

  function drawRoundedRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawDiamond(cx, cy, size) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size, cy);
    ctx.lineTo(cx, cy + size);
    ctx.lineTo(cx - size, cy);
    ctx.closePath();
  }

  function drawSymmetricalGrid(m, palette) {
    const gridSize = Math.max(24, Math.min(46, Math.round(Math.min(m.halfW, m.h) / 7)));

    // Subtle major/minor grid radiating symmetrically outward from centerX, centerY
    ctx.lineWidth = 1;
    let step = 0;
    for (let offset = gridSize; offset < m.halfW; offset += gridSize) {
      step += 1;
      ctx.strokeStyle = step % 2 === 0 ? palette.gridMajor : palette.grid;
      ctx.beginPath();
      // Left vertical
      ctx.moveTo(m.centerX - offset, m.y);
      ctx.lineTo(m.centerX - offset, m.y + m.h);
      // Right mirrored vertical
      ctx.moveTo(m.centerX + offset, m.y);
      ctx.lineTo(m.centerX + offset, m.y + m.h);
      ctx.stroke();
    }

    // Center horizontal axis line
    ctx.strokeStyle = palette.gridMajor;
    ctx.beginPath();
    ctx.moveTo(m.x, m.centerY);
    ctx.lineTo(m.x + m.w, m.centerY);
    ctx.stroke();

    step = 0;
    for (let offset = gridSize; offset < m.h / 2; offset += gridSize) {
      step += 1;
      ctx.strokeStyle = step % 2 === 0 ? palette.gridMajor : palette.grid;
      ctx.beginPath();
      ctx.moveTo(m.x, m.centerY - offset);
      ctx.lineTo(m.x + m.w, m.centerY - offset);
      ctx.moveTo(m.x, m.centerY + offset);
      ctx.lineTo(m.x + m.w, m.centerY + offset);
      ctx.stroke();
    }
  }

  function traceMirroredPolyline(m, mirrored) {
    ctx.beginPath();
    MIRROR_PATH_NODES.forEach((node, idx) => {
      const p = normToPrimaryPx(node.nx, node.ny, m);
      const px = mirrored ? mirrorXAcrossAxis(p.x, m.centerX) : p.x;
      if (idx === 0) ctx.moveTo(px, p.y);
      else ctx.lineTo(px, p.y);
    });
  }

  // Phase 6 — Rotatable mirror geometry & interaction helpers
  function getMirrorGeometry(mirrorObj, m, isMirrorRealm = false) {
    const p = normToPrimaryPx(mirrorObj.nx, mirrorObj.ny, m);
    const cx = isMirrorRealm ? mirrorXAcrossAxis(p.x, m.centerX) : p.x;
    const cy = p.y;
    const effectiveAngleDeg = isMirrorRealm ? -mirrorObj.angleDeg : mirrorObj.angleDeg;
    const rad = (-effectiveAngleDeg * Math.PI) / 180;
    const halfLen = Math.max(18, Math.min(28, getLaneWidth(m) * 0.72));
    const tx = Math.cos(rad);
    const ty = Math.sin(rad);
    return {
      cx,
      cy,
      halfLen,
      angleDeg: effectiveAngleDeg,
      rad,
      ax: cx - tx * halfLen,
      ay: cy - ty * halfLen,
      bx: cx + tx * halfLen,
      by: cy + ty * halfLen,
      tx,
      ty,
      hitRadius: Math.max(22, halfLen + 6),
    };
  }

  function findMirrorAtPoint(px, py, m) {
    for (let i = 0; i < state.mirrors.length; i++) {
      const leftG = getMirrorGeometry(state.mirrors[i], m, false);
      if (Math.hypot(px - leftG.cx, py - leftG.cy) <= leftG.hitRadius) return i;
      const rightG = getMirrorGeometry(state.mirrors[i], m, true);
      if (Math.hypot(px - rightG.cx, py - rightG.cy) <= rightG.hitRadius) return i;
    }
    return -1;
  }

  function rotateMirror(index, deltaDeg) {
    const mirror = state.mirrors[index];
    if (!mirror || state.mode === "complete" || state.mode === "paused") return;
    state.selectedMirrorIndex = index;
    mirror.angleDeg = normalizeAngleDeg(mirror.angleDeg + deltaDeg);
    mirror.targetAngleDeg = mirror.angleDeg;
    state.moves += 1;
    if (window.MirrorAudio) window.MirrorAudio.rotate();
    if (state.laser.active && state.mode === "playing") {
      const trace = traceLaserBeam(getHalfMetrics(), false);
      state.laser.travelDist = trace.totalDist; // Instant optical re-detection while tuning angles
      syncLaserDetections(trace);
    }
    updateHud();
    render();
  }

  function drawMirrors(m, palette) {
    state.mirrors.forEach((mirrorObj, idx) => {
      const isSelected = idx === state.selectedMirrorIndex;
      const isHovered = idx === state.hoveredMirrorIndex;
      const isDetected = state.laser.active && state.laser.detectedMirrorIndices.has(idx);
      const isHinted = state.hintTimer > 0 && idx === state.hintMirrorIndex;

      [false, true].forEach((isMirrorRealm) => {
        const g = getMirrorGeometry(mirrorObj, m, isMirrorRealm);
        const accent = isHinted
          ? palette.goalAccent
          : isSelected
          ? palette.mirrorSelected
          : isDetected
          ? palette.laserSpark
          : isMirrorRealm
          ? palette.secondary
          : palette.primary;

        ctx.save();
        ctx.translate(g.cx, g.cy);

        // Optional hint pulse ring showing target angle
        if (isHinted) {
          const hp = 0.5 + 0.5 * Math.sin(state.time * 9);
          ctx.beginPath();
          ctx.arc(0, 0, g.halfLen * (1.05 + hp * 0.25), 0, Math.PI * 2);
          ctx.strokeStyle = palette.goalAccent;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }

        // Phase 8 — Active detection glow halo when beam strikes this mirror
        if (isDetected) {
          ctx.beginPath();
          ctx.arc(0, 0, g.halfLen * (0.9 + Math.sin(state.time * 12) * 0.08), 0, Math.PI * 2);
          ctx.fillStyle = palette.laserOuter;
          ctx.fill();
        }

        // Hover / Selection ring
        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(0, 0, g.halfLen * 0.92, 0, Math.PI * 2);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = isSelected ? 0.48 : 0.3;
          ctx.lineWidth = isSelected ? 1.75 : 1.25;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        }

        // Rotate into mirror local frame
        ctx.rotate(g.rad);

        const bodyThick = 7.5;
        // Metallic optical housing
        drawRoundedRect(-g.halfLen, -bodyThick / 2, g.halfLen * 2, bodyThick, 3.5);
        ctx.fillStyle = palette.mirrorHousing;
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = isSelected ? 2 : 1.4;
        ctx.stroke();

        // Double-sided reflective glass strip
        ctx.beginPath();
        ctx.moveTo(-g.halfLen + 3, 0);
        ctx.lineTo(g.halfLen - 3, 0);
        ctx.strokeStyle = palette.mirrorGlass;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.stroke();

        // Crisp specular sheen highlight
        ctx.beginPath();
        ctx.moveTo(-g.halfLen * 0.65, -0.6);
        ctx.lineTo(g.halfLen * 0.65, -0.6);
        ctx.strokeStyle = palette.mirrorSheen;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // End caps
        [-g.halfLen, g.halfLen].forEach((ex) => {
          ctx.beginPath();
          ctx.arc(ex, 0, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = accent;
          ctx.fill();
        });

        ctx.restore();

        // Center pivot axle
        ctx.beginPath();
        ctx.arc(g.cx, g.cy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = palette.fieldBase;
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Compact ID / angle / hint tag for selected, hovered, or hinted mirror
        if (isSelected || isHovered || isHinted) {
          const shownDeg = Math.round(normalizeAngleDeg(g.angleDeg));
          const targetDeg = Math.round(
            normalizeAngleDeg(isMirrorRealm ? -mirrorObj.solvedAngleDeg : mirrorObj.solvedAngleDeg)
          );
          const fontSize = Math.max(8, Math.min(10, Math.round(m.w * 0.011)));
          ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.fillStyle = accent;
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText(
            isHinted ? `${mirrorObj.id} → ${targetDeg}°` : `${mirrorObj.id} ${shownDeg}°`,
            g.cx,
            g.cy - g.halfLen * 0.96 - 2
          );
        }
      });
    });
  }

  // Laser emitter geometry & beam propagation helpers
  function getEmitterGeometry(m) {
    const startPx = normToPrimaryPx(START_NODE.nx, START_NODE.ny, m);
    const housingW = Math.max(22, Math.min(34, m.w * 0.032));
    const housingH = Math.max(14, Math.min(20, m.h * 0.04));
    const baseY = m.y + m.h;
    const nozzleY = baseY - housingH;

    const left = {
      x: startPx.x,
      baseY,
      nozzleY,
      housingW,
      housingH,
      hitRadius: Math.max(24, housingW * 0.9),
    };
    const right = {
      x: mirrorXAcrossAxis(startPx.x, m.centerX),
      baseY,
      nozzleY,
      housingW,
      housingH,
      hitRadius: left.hitRadius,
    };
    return { left, right };
  }

  function hitTestEmitter(px, py, m) {
    const { left, right } = getEmitterGeometry(m);
    const hitLeft = Math.hypot(px - left.x, py - (left.baseY - left.housingH * 0.5)) <= left.hitRadius;
    const hitRight = Math.hypot(px - right.x, py - (right.baseY - right.housingH * 0.5)) <= right.hitRadius;
    return hitLeft || hitRight;
  }

  // Phase 7 — Realistic 2D ray-casting laser reflection engine
  const MAX_REFLECTIONS = 10;
  const RAY_EPSILON = 0.75;

  function reflectVector(dx, dy, nx, ny) {
    const dot = dx * nx + dy * ny;
    const rx = dx - 2 * dot * nx;
    const ry = dy - 2 * dot * ny;
    const len = Math.hypot(rx, ry) || 1;
    return { dx: rx / len, dy: ry / len };
  }

  function intersectRaySegment(ox, oy, dx, dy, ax, ay, bx, by) {
    const sx = bx - ax;
    const sy = by - ay;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null; // Parallel or grazing ray

    const qpx = ax - ox;
    const qpy = ay - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;

    if (t <= RAY_EPSILON || u < -0.001 || u > 1.001) return null;
    return {
      t,
      x: ox + dx * t,
      y: oy + dy * t,
    };
  }

  function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / 2;
    const t2 = (-b + sqrtDisc) / 2;
    const t = t1 > RAY_EPSILON ? t1 : t2 > RAY_EPSILON ? t2 : -1;
    if (t <= RAY_EPSILON) return null;
    return { t, x: ox + dx * t, y: oy + dy * t };
  }

  function intersectRayBounds(ox, oy, dx, dy, minX, minY, maxX, maxY, isMirrorRealm) {
    let bestT = Infinity;
    let nx = 0;
    let ny = 0;
    let wall = "";

    if (dx < -1e-6) {
      const t = (minX - ox) / dx;
      if (t > RAY_EPSILON && t < bestT) {
        bestT = t; nx = 1; ny = 0;
        wall = isMirrorRealm ? "axis" : "left";
      }
    } else if (dx > 1e-6) {
      const t = (maxX - ox) / dx;
      if (t > RAY_EPSILON && t < bestT) {
        bestT = t; nx = -1; ny = 0;
        wall = isMirrorRealm ? "right" : "axis";
      }
    }

    if (dy < -1e-6) {
      const t = (minY - oy) / dy;
      if (t > RAY_EPSILON && t < bestT) { bestT = t; nx = 0; ny = 1; wall = "top"; }
    } else if (dy > 1e-6) {
      const t = (maxY - oy) / dy;
      if (t > RAY_EPSILON && t < bestT) { bestT = t; nx = 0; ny = -1; wall = "bottom"; }
    }

    if (!Number.isFinite(bestT)) return null;
    return {
      t: bestT,
      x: ox + dx * bestT,
      y: oy + dy * bestT,
      nx,
      ny,
      wall,
    };
  }

  function getObstacleRect(obsDef, m, isMirrorRealm) {
    const center = normToPrimaryPx(obsDef.nx, obsDef.ny, m);
    const w = Math.max(24, obsDef.nw * m.usableW);
    const h = Math.max(8, Math.min(18, obsDef.nh * m.usableH));
    const cx = isMirrorRealm ? mirrorXAcrossAxis(center.x, m.centerX) : center.x;
    return {
      x: cx - w / 2,
      y: center.y - h / 2,
      w,
      h,
      minX: cx - w / 2,
      minY: center.y - h / 2,
      maxX: cx + w / 2,
      maxY: center.y + h / 2,
      cx,
      cy: center.y,
    };
  }

  function intersectRayRect(ox, oy, dx, dy, rect) {
    let tmin = -Infinity;
    let tmax = Infinity;
    if (Math.abs(dx) > 1e-6) {
      const tx1 = (rect.minX - ox) / dx;
      const tx2 = (rect.maxX - ox) / dx;
      tmin = Math.max(tmin, Math.min(tx1, tx2));
      tmax = Math.min(tmax, Math.max(tx1, tx2));
    } else if (ox < rect.minX || ox > rect.maxX) {
      return null;
    }

    if (Math.abs(dy) > 1e-6) {
      const ty1 = (rect.minY - oy) / dy;
      const ty2 = (rect.maxY - oy) / dy;
      tmin = Math.max(tmin, Math.min(ty1, ty2));
      tmax = Math.min(tmax, Math.max(ty1, ty2));
    } else if (oy < rect.minY || oy > rect.maxY) {
      return null;
    }

    if (tmax < Math.max(tmin, RAY_EPSILON)) return null;
    const t = tmin > RAY_EPSILON ? tmin : tmax;
    if (t <= RAY_EPSILON) return null;
    return { t, x: ox + dx * t, y: oy + dy * t };
  }

  function drawObstacles(m, palette) {
    if (!OBSTACLE_DEFS.length) return;
    OBSTACLE_DEFS.forEach((obsDef) => {
      [false, true].forEach((isMirrorRealm) => {
        const rect = getObstacleRect(obsDef, m, isMirrorRealm);
        ctx.save();
        drawRoundedRect(rect.x, rect.y, rect.w, rect.h, 4);
        ctx.fillStyle = palette.obstacleFill;
        ctx.fill();
        ctx.clip();

        // Diagonal optical hazard stripes
        ctx.strokeStyle = palette.obstacleStripe;
        ctx.lineWidth = 4;
        for (let sx = rect.x - rect.h; sx < rect.x + rect.w + rect.h; sx += 12) {
          ctx.beginPath();
          ctx.moveTo(sx, rect.y + rect.h);
          ctx.lineTo(sx + rect.h, rect.y);
          ctx.stroke();
        }
        ctx.restore();

        drawRoundedRect(rect.x, rect.y, rect.w, rect.h, 4);
        ctx.strokeStyle = palette.obstacleBorder;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });
    });
  }

  function traceLaserBeam(m, isMirrorRealm) {
    const { left, right } = getEmitterGeometry(m);
    const emitter = isMirrorRealm ? right : left;
    const goalPxLeft = normToPrimaryPx(GOAL_NODE.nx, GOAL_NODE.ny, m);
    const goalX = isMirrorRealm ? mirrorXAcrossAxis(goalPxLeft.x, m.centerX) : goalPxLeft.x;
    const goalY = goalPxLeft.y;
    const goalRadius = Math.max(12, getLaneWidth(m) * 0.48);

    // Keep each realm's ray contained inside its own symmetrical half
    const minX = isMirrorRealm ? m.centerX : m.x;
    const maxX = isMirrorRealm ? m.x + m.w : m.centerX;
    const minY = m.y;
    const maxY = m.y + m.h;

    const mirrorGeoms = state.mirrors.map((mirrorObj) =>
      getMirrorGeometry(mirrorObj, m, isMirrorRealm)
    );
    const obstacleRects = OBSTACLE_DEFS.map((obsDef) =>
      getObstacleRect(obsDef, m, isMirrorRealm)
    );

    let ox = emitter.x;
    let oy = emitter.nozzleY;
    let dx = 0;
    let dy = -1; // Emitter fires strictly upward into the arena

    const points = [{ x: ox, y: oy }];
    const hits = [];
    let totalDist = 0;
    let bounceCount = 0;
    let hitGoal = false;
    let hitWall = false;
    let wallName = "";
    let lastIncidenceDeg = 0;
    let endType = "wall";
    let lastMirrorIdx = -1;

    for (let step = 0; step <= MAX_REFLECTIONS; step++) {
      let best = null;

      // 1. Check outer wall / center divider bounds
      const wallHit = intersectRayBounds(ox, oy, dx, dy, minX, minY, maxX, maxY, isMirrorRealm);
      if (wallHit) {
        best = {
          type: "wall",
          wall: wallHit.wall,
          t: wallHit.t,
          x: wallHit.x,
          y: wallHit.y,
          nx: wallHit.nx,
          ny: wallHit.ny,
        };
      }

      // 2. Check solid barrier obstacles (Level 2+)
      for (let i = 0; i < obstacleRects.length; i++) {
        const oHit = intersectRayRect(ox, oy, dx, dy, obstacleRects[i]);
        if (oHit && (!best || oHit.t < best.t)) {
          best = {
            type: "obstacle",
            id: OBSTACLE_DEFS[i].id,
            t: oHit.t,
            x: oHit.x,
            y: oHit.y,
          };
        }
      }

      // 3. Check GOAL portal circle (target)
      const goalHit = intersectRayCircle(ox, oy, dx, dy, goalX, goalY, goalRadius);
      if (goalHit && (!best || goalHit.t < best.t)) {
        best = { type: "goal", t: goalHit.t, x: goalHit.x, y: goalHit.y };
      }

      // 3. Check rotatable mirrors
      for (let i = 0; i < mirrorGeoms.length; i++) {
        if (i === lastMirrorIdx) continue;
        const g = mirrorGeoms[i];
        const mHit = intersectRaySegment(ox, oy, dx, dy, g.ax, g.ay, g.bx, g.by);
        if (mHit && (!best || mHit.t < best.t)) {
          // Double-sided flat optical mirror: flip normal to oppose incoming ray
          let nx = -g.ty;
          let ny = g.tx;
          if (dx * nx + dy * ny > 0) {
            nx = -nx;
            ny = -ny;
          }
          best = {
            type: "mirror",
            index: i,
            id: state.mirrors[i].id,
            t: mHit.t,
            x: mHit.x,
            y: mHit.y,
            nx,
            ny,
          };
        }
      }

      if (!best) break;

      // Phase 9 — Detect pass-through sensor targets (T1, T2) intersected along this ray segment
      const segLen = best.t;
      const segHits = [];
      for (const targetDef of TARGET_DEFS) {
        if (targetDef.isFinal) continue;
        const tpLeft = normToPrimaryPx(targetDef.nx, targetDef.ny, m);
        const tx = isMirrorRealm ? mirrorXAcrossAxis(tpLeft.x, m.centerX) : tpLeft.x;
        const ty = tpLeft.y;
        const tr = Math.max(10, getLaneWidth(m) * 0.36);
        const tHit = intersectRayCircle(ox, oy, dx, dy, tx, ty, tr);
        if (tHit && tHit.t < segLen) {
          segHits.push({
            type: "target",
            id: targetDef.id,
            order: targetDef.order,
            dist: totalDist + tHit.t,
            x: tHit.x,
            y: tHit.y,
          });
        }
      }
      segHits.sort((a, b) => a.dist - b.dist);
      for (const sh of segHits) hits.push(sh);

      totalDist += best.t;
      points.push({ x: best.x, y: best.y });

      if (best.type === "goal") {
        hitGoal = true;
        endType = "goal";
        hits.push({
          x: best.x,
          y: best.y,
          type: "goal",
          id: FINAL_TARGET_ID,
          order: TARGET_DEFS.length,
          dist: totalDist,
        });
        break;
      }

      if (best.type === "obstacle") {
        hitWall = true;
        wallName = "obstacle";
        endType = "obstacle";
        hits.push({
          x: best.x,
          y: best.y,
          type: "obstacle",
          id: best.id,
          dist: totalDist,
        });
        break;
      }

      if (best.type === "wall") {
        hitWall = true;
        wallName = best.wall;
        endType = "wall";
        hits.push({
          x: best.x,
          y: best.y,
          type: "wall",
          wall: best.wall,
          dist: totalDist,
          nx: best.nx,
          ny: best.ny,
        });
        break;
      }

      // Realistic mirror reflection using r = d - 2(d · n)n
      const cosTheta = Math.max(0, Math.min(1, -(dx * best.nx + dy * best.ny)));
      lastIncidenceDeg = Math.round((Math.acos(cosTheta) * 180) / Math.PI);
      const reflected = reflectVector(dx, dy, best.nx, best.ny);

      bounceCount += 1;
      lastMirrorIdx = best.index;
      hits.push({
        x: best.x,
        y: best.y,
        type: "mirror",
        index: best.index,
        id: best.id,
        dist: totalDist,
        nx: best.nx,
        ny: best.ny,
        incidenceDeg: lastIncidenceDeg,
      });

      ox = best.x;
      oy = best.y;
      dx = reflected.dx;
      dy = reflected.dy;
    }

    return { points, hits, totalDist, bounceCount, hitGoal, hitWall, wallName, endType, lastIncidenceDeg };
  }

  function getPartialPolyline(points, progress) {
    if (progress <= 0 || points.length < 2) return [];
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < points.length - 1; i++) {
      const d = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
      segLens.push(d);
      totalLen += d;
    }
    if (totalLen <= 0) return [points[0]];

    const targetDist = totalLen * Math.min(1, progress);
    const out = [points[0]];
    let walked = 0;
    for (let i = 0; i < segLens.length; i++) {
      const seg = segLens[i];
      if (walked + seg >= targetDist) {
        const t = seg === 0 ? 1 : (targetDist - walked) / seg;
        out.push({
          x: points[i].x + (points[i + 1].x - points[i].x) * t,
          y: points[i].y + (points[i + 1].y - points[i].y) * t,
        });
        break;
      }
      out.push(points[i + 1]);
      walked += seg;
    }
    return out;
  }

  function tracePointArray(points) {
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
  }

  // Phase 9 & 10 — Render visible targets with required sequence order & validation state
  function drawTargets(m, palette) {
    const laneW = getLaneWidth(m);
    const pulse = 1 + Math.sin(state.pulsePhase) * 0.09;

    TARGET_DEFS.forEach((tDef) => {
      const isHitValid = state.laser.active && state.laser.hitTargetIds.has(tDef.id);
      const isWrongOrder = state.laser.active && state.laser.wrongOrderTargetId === tDef.id;
      const isNextRequired =
        state.laser.sequenceValid && !state.laser.sequenceComplete && tDef.order === state.laser.expectedOrder;
      const r = tDef.isFinal ? Math.max(13, laneW * 0.48) : Math.max(11, laneW * 0.38);

      [false, true].forEach((isMirrorRealm) => {
        const p = normToPrimaryPx(tDef.nx, tDef.ny, m);
        const cx = isMirrorRealm ? mirrorXAcrossAxis(p.x, m.centerX) : p.x;
        const cy = p.y;
        const ringColor = isWrongOrder
          ? palette.laserSpark
          : isHitValid
          ? palette.goalAccent
          : isNextRequired
          ? palette.mirrorSelected
          : tDef.isFinal
          ? palette.goalAccent
          : isMirrorRealm
          ? palette.secondary
          : palette.primary;

        ctx.save();

        // Outer ambient target glow
        ctx.beginPath();
        ctx.arc(cx, cy, r * (isHitValid || isWrongOrder || isNextRequired ? 1.52 : 1.25) * pulse, 0, Math.PI * 2);
        ctx.fillStyle = isWrongOrder
          ? palette.laserOuter
          : isHitValid || tDef.isFinal
          ? palette.goalSoft
          : isMirrorRealm
          ? palette.secondarySoft
          : palette.primarySoft;
        ctx.fill();

        // Solid inner target aperture
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = palette.fieldBase;
        ctx.fill();
        ctx.lineWidth = isHitValid || isWrongOrder || isNextRequired ? 2.6 : 2;
        ctx.strokeStyle = ringColor;
        ctx.stroke();

        // Rotating dashed reticle ticks indicating next required target or active lock
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((isMirrorRealm ? -1 : 1) * state.time * (isHitValid || isNextRequired ? 1.9 : 0.6));
        ctx.beginPath();
        ctx.arc(0, 0, r + (isNextRequired ? 5.5 : 4), 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.globalAlpha = isHitValid || isWrongOrder || isNextRequired ? 0.85 : 0.36;
        ctx.lineWidth = isNextRequired ? 2 : 1.4;
        ctx.setLineDash([4, 5]);
        ctx.stroke();
        ctx.restore();

        // Visible numeric badge inside target center
        ctx.font = `800 ${Math.max(9, Math.min(12, Math.round(r * 0.78)))}px system-ui, sans-serif`;
        ctx.fillStyle = ringColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isHitValid ? "✓" : isWrongOrder ? "!" : String(tDef.order), cx, cy + 0.5);

        // Crisp target ID / sequence warning label underneath
        const tagText = isWrongOrder
          ? "ORDER!"
          : isNextRequired && state.mode === "playing"
          ? `NEXT ${tDef.id}`
          : tDef.id;
        ctx.font = `700 ${Math.max(8, Math.min(10, Math.round(m.w * 0.011)))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.fillStyle = isWrongOrder ? palette.laserSpark : isHitValid ? palette.goalAccent : isNextRequired ? palette.mirrorSelected : palette.labelMuted;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(tagText, cx, cy + r + 6);

        ctx.restore();
      });
    });
  }

  function drawLaserBeams(m, palette) {
    if (!state.laser.active || state.laser.travelDist <= 1) return;

    const flicker = 0.92 + Math.sin(state.time * 28) * 0.08;
    const beamOuterW = Math.max(12, Math.min(18, getLaneWidth(m) * 0.42)) * flicker;
    const beamMidW = Math.max(4.5, Math.min(7, beamOuterW * 0.36));
    const beamCoreW = Math.max(1.8, Math.min(2.8, beamMidW * 0.42));

    const leftTrace = traceLaserBeam(m, false);
    const rightTrace = traceLaserBeam(m, true);

    const progress =
      leftTrace.totalDist > 0
        ? Math.min(1, state.laser.travelDist / leftTrace.totalDist)
        : 0;

    [
      { trace: leftTrace, isMirror: false },
      { trace: rightTrace, isMirror: true },
    ].forEach(({ trace, isMirror }) => {
      const pts = getPartialPolyline(trace.points, progress);
      if (pts.length < 2) return;
      const reachedEnd = progress >= 0.999;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // 1. Wide outer bloom
      tracePointArray(pts);
      ctx.strokeStyle = palette.laserOuter;
      ctx.lineWidth = beamOuterW;
      ctx.stroke();

      // 2. Saturated crimson-rose laser sheath
      tracePointArray(pts);
      ctx.strokeStyle = palette.laserMid;
      ctx.lineWidth = beamMidW;
      ctx.stroke();

      // 3. White-hot razor laser core
      tracePointArray(pts);
      ctx.strokeStyle = palette.laserCore;
      ctx.lineWidth = beamCoreW;
      ctx.stroke();

      // 4. Traveling photon pulse beads along the reflected beam
      ctx.setLineDash([8, 28]);
      ctx.lineDashOffset = -state.time * 95;
      tracePointArray(pts);
      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = beamCoreW + 1.2;
      ctx.stroke();
      ctx.restore();

      // 5. Realistic reflection impact flares at each reached mirror bounce
      for (let i = 1; i < pts.length - 1; i++) {
        const bp = pts[i];
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, beamMidW * 1.3 * flicker, 0, Math.PI * 2);
        ctx.fillStyle = palette.laserOuter;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, beamCoreW * 1.35, 0, Math.PI * 2);
        ctx.fillStyle = palette.laserCore;
        ctx.fill();
      }

      // 6. Tip spark / Wall impact flare / Target confirmation ring
      const tip = pts[pts.length - 1];
      const isGoalImpact = reachedEnd && trace.hitGoal;
      const isWallImpact = reachedEnd && trace.hitWall;
      const tipRadius =
        (isGoalImpact ? 19 : isWallImpact ? 14 : 10) * (0.9 + Math.sin(state.time * 20) * 0.14);

      ctx.beginPath();
      ctx.arc(tip.x, tip.y, tipRadius, 0, Math.PI * 2);
      ctx.fillStyle = isGoalImpact ? palette.goalSoft : palette.laserOuter;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, isGoalImpact ? 5.8 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = isGoalImpact ? palette.goalAccent : palette.laserCore;
      ctx.fill();

      // Expanding emerald TARGET LOCKED ring
      if (isGoalImpact) {
        const ringPhase = (state.time * 1.4) % 1;
        const goalPxLeft = normToPrimaryPx(GOAL_NODE.nx, GOAL_NODE.ny, m);
        const gx = isMirror ? mirrorXAcrossAxis(goalPxLeft.x, m.centerX) : goalPxLeft.x;
        const gr = Math.max(12, getLaneWidth(m) * 0.48);
        ctx.save();
        ctx.beginPath();
        ctx.arc(gx, goalPxLeft.y, gr + ringPhase * 18, 0, Math.PI * 2);
        ctx.strokeStyle = palette.goalAccent;
        ctx.globalAlpha = 1 - ringPhase;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Crisp wall / center-axis / barrier detection badge at impact site
      if (isWallImpact) {
        const label =
          trace.wallName === "obstacle"
            ? "BLOCK"
            : trace.wallName === "axis"
            ? "AXIS"
            : "WALL";
        ctx.save();
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 9, 0, Math.PI * 2);
        ctx.strokeStyle = palette.laserSpark;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const tagX = Math.max(m.x + 22, Math.min(m.x + m.w - 22, tip.x + (isMirror ? -24 : 24)));
        const tagY = Math.max(m.y + 14, Math.min(m.y + m.h - 14, tip.y));
        ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = palette.laserSpark;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, tagX, tagY);
        ctx.restore();
      }
    });
  }

  function drawLaserEmitters(m, palette) {
    const { left, right } = getEmitterGeometry(m);
    const pulse = 0.5 + 0.5 * Math.sin(state.pulsePhase * 1.6);

    [
      { geom: left, accent: palette.primary },
      { geom: right, accent: palette.secondary },
    ].forEach(({ geom, accent }) => {
      const { x, baseY, nozzleY, housingW, housingH } = geom;
      const lensColor = state.laser.active ? palette.laserSpark : palette.emitterIdle;

      ctx.save();

      // Subtle hover/standby target ring inviting clicks
      if (!state.laser.active || state.laser.hoveringEmitter) {
        ctx.beginPath();
        ctx.arc(
          x,
          nozzleY + 2,
          housingW * (state.laser.hoveringEmitter ? 0.72 : 0.52 + pulse * 0.12),
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = state.laser.active ? palette.laserMid : palette.emitterIdle;
        ctx.globalAlpha = state.laser.hoveringEmitter ? 0.75 : 0.35 + pulse * 0.25;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Base mounting trapezoid housing anchored cleanly to bottom edge
      ctx.beginPath();
      ctx.moveTo(x - housingW / 2, baseY);
      ctx.lineTo(x + housingW / 2, baseY);
      ctx.lineTo(x + housingW * 0.34, nozzleY + 4);
      ctx.lineTo(x - housingW * 0.34, nozzleY + 4);
      ctx.closePath();
      ctx.fillStyle = palette.emitterBody;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Side collimator fins
      ctx.strokeStyle = palette.emitterTrim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - housingW * 0.42, baseY - 3);
      ctx.lineTo(x - housingW * 0.28, nozzleY + 6);
      ctx.moveTo(x + housingW * 0.42, baseY - 3);
      ctx.lineTo(x + housingW * 0.28, nozzleY + 6);
      ctx.stroke();

      // Aperture collar / barrel tip
      const barrelW = Math.max(10, housingW * 0.44);
      drawRoundedRect(x - barrelW / 2, nozzleY - 2, barrelW, 7, 2);
      ctx.fillStyle = palette.fieldBase;
      ctx.fill();
      ctx.strokeStyle = state.laser.active ? palette.laserMid : accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Glowing lens aperture
      ctx.beginPath();
      ctx.arc(x, nozzleY, state.laser.active ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = lensColor;
      ctx.fill();

      // Active muzzle flare starburst
      if (state.laser.active) {
        const flareR = 10 + Math.sin(state.time * 24) * 2.5;
        ctx.beginPath();
        ctx.arc(x, nozzleY - 1, flareR, 0, Math.PI * 2);
        ctx.fillStyle = palette.laserOuter;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, nozzleY - 1, 3, 0, Math.PI * 2);
        ctx.fillStyle = palette.laserCore;
        ctx.fill();
      }

      ctx.restore();
    });
  }

  function drawMirroredPaths(m, palette) {
    const laneWidth = getLaneWidth(m);
    const dashOffset = -state.time * 26;

    [false, true].forEach((isMirror) => {
      const bedColor = isMirror ? palette.pathBedRight : palette.pathBedLeft;
      const edgeColor = isMirror ? palette.pathEdgeRight : palette.pathEdgeLeft;
      const coreColor = isMirror ? palette.secondary : palette.primary;
      const softGlow = isMirror ? palette.secondarySoft : palette.primarySoft;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // 1. Soft outer architectural halo
      traceMirroredPolyline(m, isMirror);
      ctx.strokeStyle = softGlow;
      ctx.lineWidth = laneWidth + 14;
      ctx.stroke();

      // 2. Outer lane edge border
      traceMirroredPolyline(m, isMirror);
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = laneWidth + 2;
      ctx.stroke();

      // 3. Recessed corridor bed
      traceMirroredPolyline(m, isMirror);
      ctx.strokeStyle = bedColor;
      ctx.lineWidth = laneWidth - 3;
      ctx.stroke();

      // 4. Inner crisp dashed centerline flowing from Start → Goal
      ctx.setLineDash([7, 9]);
      ctx.lineDashOffset = dashOffset;
      traceMirroredPolyline(m, isMirror);
      ctx.strokeStyle = coreColor;
      ctx.globalAlpha = state.player.onPath ? 0.72 : 0.45;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // 5. Waypoint checkpoints, Start Gate, and Goal Portal
      MIRROR_PATH_NODES.forEach((node) => {
        const p = normToPrimaryPx(node.nx, node.ny, m);
        const cx = isMirror ? mirrorXAcrossAxis(p.x, m.centerX) : p.x;
        const cy = p.y;

        if (node.kind === "start") {
          const sr = Math.max(11, laneWidth * 0.44);
          ctx.beginPath();
          ctx.arc(cx, cy, sr, 0, Math.PI * 2);
          ctx.fillStyle = softGlow;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = coreColor;
          ctx.stroke();

          drawDiamond(cx, cy, sr * 0.42);
          ctx.fillStyle = coreColor;
          ctx.fill();

          ctx.font = `700 ${Math.max(8, Math.min(10, Math.round(m.w * 0.012)))}px system-ui, sans-serif`;
          ctx.fillStyle = isMirror ? palette.labelRight : palette.labelLeft;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText("START", cx, cy + sr + 5);
        } else if (node.kind === "goal") {
          const pulse = 1 + Math.sin(state.pulsePhase) * 0.1;
          const gr = Math.max(12, laneWidth * 0.48);

          ctx.beginPath();
          ctx.arc(cx, cy, gr * 1.25 * pulse, 0, Math.PI * 2);
          ctx.fillStyle = palette.goalSoft;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(cx, cy, gr, 0, Math.PI * 2);
          ctx.strokeStyle = palette.goalAccent;
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy, gr * 0.48, 0, Math.PI * 2);
          ctx.fillStyle = palette.goalAccent;
          ctx.fill();

          ctx.font = `700 ${Math.max(8, Math.min(10, Math.round(m.w * 0.012)))}px system-ui, sans-serif`;
          ctx.fillStyle = palette.goalAccent;
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText("GOAL", cx, cy - gr - 5);
        } else if (node.kind === "checkpoint") {
          const cr = Math.max(6, laneWidth * 0.24);
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fillStyle = palette.fieldBase;
          ctx.fill();
          ctx.strokeStyle = coreColor;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy, cr * 0.36, 0, Math.PI * 2);
          ctx.fillStyle = coreColor;
          ctx.fill();
        }
      });
    });
  }

  function drawCenterDivider(m, palette, primaryY) {
    // Luminous outer axis ribbon
    const ribbonW = Math.max(12, Math.min(24, m.w * 0.025));
    const grad = ctx.createLinearGradient(m.centerX - ribbonW, 0, m.centerX + ribbonW, 0);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.5, palette.mirrorGlow);
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(m.centerX - ribbonW, m.y, ribbonW * 2, m.h);

    // Subtle solid hairline core
    ctx.save();
    ctx.strokeStyle = palette.mirrorGlow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(m.centerX, m.y);
    ctx.lineTo(m.centerX, m.y + m.h);
    ctx.stroke();

    // Crisp dashed dividing line
    ctx.strokeStyle = palette.mirrorLine;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -state.time * 14;
    ctx.beginPath();
    ctx.moveTo(m.centerX, m.y);
    ctx.lineTo(m.centerX, m.y + m.h);
    ctx.stroke();
    ctx.restore();

    // Symmetric traveling shimmer beads moving away from centerY
    const cycle = (state.time * 0.28) % 1;
    const beadOffset = cycle * (m.h / 2 - 14);
    [m.centerY - beadOffset, m.centerY + beadOffset].forEach((by) => {
      drawDiamond(m.centerX, by, 3.5);
      ctx.fillStyle = palette.mirrorCore;
      ctx.fill();
    });

    // Center axis hub ornament
    drawDiamond(m.centerX, m.centerY, 5.5);
    ctx.fillStyle = palette.fieldBase;
    ctx.fill();
    ctx.strokeStyle = palette.mirrorLine;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Top & bottom anchor diamonds pinned cleanly to the dividing line
    [m.y, m.y + m.h].forEach((ay) => {
      drawDiamond(m.centerX, ay, 6);
      ctx.fillStyle = palette.mirrorLine;
      ctx.fill();
      drawDiamond(m.centerX, ay, 2.5);
      ctx.fillStyle = palette.mirrorCore;
      ctx.fill();
    });

    // Live reflection node tracking player Y coordinate along the mirror axis
    drawDiamond(m.centerX, primaryY, 6);
    ctx.fillStyle = palette.fieldBase;
    ctx.fill();
    ctx.strokeStyle = state.player.atGoal ? palette.goalAccent : palette.mirrorLine;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawDiamond(m.centerX, primaryY, 2.6);
    ctx.fillStyle = state.player.atGoal ? palette.goalAccent : palette.mirrorCore;
    ctx.fill();
  }

  function drawTrails(m, palette) {
    if (state.trail.length < 2) return;

    [false, true].forEach((isMirror) => {
      ctx.save();
      ctx.beginPath();
      state.trail.forEach((pt, idx) => {
        const p = normToPrimaryPx(pt.nx, pt.ny, m);
        const tx = isMirror ? mirrorXAcrossAxis(p.x, m.centerX) : p.x;
        if (idx === 0) ctx.moveTo(tx, p.y);
        else ctx.lineTo(tx, p.y);
      });
      ctx.strokeStyle = isMirror ? palette.secondaryGlow : palette.primaryGlow;
      ctx.lineWidth = Math.max(3, state.player.radius * 0.42);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
    });
  }

  function syncPlayerCharacters(positions, m) {
    const laneWidth = getLaneWidth(m);
    const scale = Math.max(0.76, Math.min(1.18, laneWidth / 34));
    const motion = state.player.isMoving ? "moving" : "idle";
    const lookX = state.player.isMoving ? state.player.vx * 2.2 : 0;
    const lookY = state.player.isMoving ? state.player.vy * 1.6 : -0.6;
    const leanDeg = state.player.isMoving ? state.player.vx * 11 : 0;

    const entries = [
      { el: playerPrimaryEl, x: positions.primaryX, y: positions.primaryY, sign: 1 },
      { el: playerMirrorEl, x: positions.mirrorX, y: positions.mirrorY, sign: -1 },
    ];

    entries.forEach(({ el, x, y, sign }) => {
      if (!el) return;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -64%)`;
      el.style.setProperty("--char-scale", scale.toFixed(3));
      el.style.setProperty("--char-look-x", `${(lookX * sign).toFixed(2)}px`);
      el.style.setProperty("--char-look-y", `${lookY.toFixed(2)}px`);
      el.style.setProperty("--char-lean", `${(leanDeg * sign).toFixed(2)}deg`);

      el.classList.toggle("is-moving", state.player.isMoving);
      el.classList.toggle("is-idle", !state.player.isMoving);
      el.classList.toggle("is-goal", state.player.atGoal);
      el.setAttribute("data-motion", motion);
    });
  }

  function drawPlayerMarker(cx, cy, r, angle, color, glowColor, palette, isMirror) {
    const pulse = 1 + Math.sin(state.pulsePhase) * (state.player.isMoving ? 0.18 : 0.1);
    const rot = isMirror ? -state.time * (state.player.isMoving ? 2.4 : 1.1) : state.time * (state.player.isMoving ? 2.4 : 1.1);
    const facing = isMirror ? Math.PI - angle : angle;

    // 1. Soft ground aura underneath the CSS player character sprite
    ctx.beginPath();
    ctx.arc(cx, cy, r * (state.player.isMoving ? 1.95 : 1.55) * pulse, 0, Math.PI * 2);
    ctx.fillStyle = state.player.atGoal ? palette.goalSoft : glowColor;
    ctx.fill();

    // 2. Rotating dual ground reticle arcs around feet anchor
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = state.player.atGoal ? palette.goalAccent : color;
    ctx.lineWidth = state.player.isMoving ? 2 : 1.5;
    ctx.globalAlpha = state.player.isMoving ? 0.85 : 0.55;
    const ringR = r * 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, -0.55, 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, ringR, Math.PI - 0.55, Math.PI + 0.55);
    ctx.stroke();
    ctx.restore();

    // 3. Subtle ground directional arrow chevron when moving
    if (state.player.isMoving) {
      const tipDist = r * 1.8;
      const tipX = cx + Math.cos(facing) * tipDist;
      const tipY = cy + Math.sin(facing) * tipDist;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(
        cx + Math.cos(facing + 0.34) * (r * 1.28),
        cy + Math.sin(facing + 0.34) * (r * 1.28)
      );
      ctx.lineTo(
        cx + Math.cos(facing - 0.34) * (r * 1.28),
        cy + Math.sin(facing - 0.34) * (r * 1.28)
      );
      ctx.closePath();
      ctx.fillStyle = state.player.atGoal ? palette.goalAccent : color;
      ctx.fill();
    }

    // 4. Crisp base anchor center dot under the character's feet
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(3, r * 0.3), 0, Math.PI * 2);
    ctx.fillStyle = state.player.atGoal ? palette.goalAccent : color;
    ctx.fill();
  }

  function drawFrameAndTicks(m, palette, cornerRadius) {
    // Split-colored symmetrical play-area border (cyan left, indigo right)
    const borderGrad = ctx.createLinearGradient(m.x, 0, m.x + m.w, 0);
    borderGrad.addColorStop(0, palette.border);
    borderGrad.addColorStop(0.5, palette.mirrorLine);
    borderGrad.addColorStop(1, palette.borderMirror);

    drawRoundedRect(m.x, m.y, m.w, m.h, cornerRadius);
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Symmetric scale notches along top and bottom edges
    const tickSpacing = Math.max(24, Math.min(48, Math.round(m.halfW / 7)));
    ctx.strokeStyle = palette.tick;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let offset = tickSpacing; offset < m.halfW - 22; offset += tickSpacing) {
      const len = offset % (tickSpacing * 2) === 0 ? 7 : 4;
      // Top
      ctx.moveTo(m.centerX - offset, m.y);
      ctx.lineTo(m.centerX - offset, m.y + len);
      ctx.moveTo(m.centerX + offset, m.y);
      ctx.lineTo(m.centerX + offset, m.y + len);
      // Bottom
      ctx.moveTo(m.centerX - offset, m.y + m.h);
      ctx.lineTo(m.centerX - offset, m.y + m.h - len);
      ctx.moveTo(m.centerX + offset, m.y + m.h);
      ctx.lineTo(m.centerX + offset, m.y + m.h - len);
    }
    ctx.stroke();

    // Symmetrical corner brackets (cyan left, indigo right)
    const tick = Math.max(12, Math.min(20, Math.min(m.w, m.h) * 0.048));
    ctx.lineWidth = 2.75;
    ctx.lineCap = "round";

    ctx.strokeStyle = palette.cornerLeft;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(m.x + tick, m.y);
    ctx.lineTo(m.x, m.y);
    ctx.lineTo(m.x, m.y + tick);
    // Bottom-left
    ctx.moveTo(m.x, m.y + m.h - tick);
    ctx.lineTo(m.x, m.y + m.h);
    ctx.lineTo(m.x + tick, m.y + m.h);
    ctx.stroke();

    ctx.strokeStyle = palette.cornerRight;
    ctx.beginPath();
    // Top-right
    ctx.moveTo(m.x + m.w - tick, m.y);
    ctx.lineTo(m.x + m.w, m.y);
    ctx.lineTo(m.x + m.w, m.y + tick);
    // Bottom-right
    ctx.moveTo(m.x + m.w, m.y + m.h - tick);
    ctx.lineTo(m.x + m.w, m.y + m.h);
    ctx.lineTo(m.x + m.w - tick, m.y + m.h);
    ctx.stroke();
  }

  function render() {
    const { width, height } = state;
    if (!width || !height) return;

    const m = getHalfMetrics();
    const palette = getPalette();
    const cornerRadius = Math.max(10, Math.min(18, m.w * 0.018));

    ctx.clearRect(0, 0, width, height);

    // Outer frame background
    ctx.fillStyle = palette.canvasBg;
    ctx.fillRect(0, 0, width, height);

    // Play area clipped interior
    ctx.save();
    drawRoundedRect(m.x, m.y, m.w, m.h, cornerRadius);
    ctx.clip();

    // Base fill
    ctx.fillStyle = palette.fieldBase;
    ctx.fillRect(m.x, m.y, m.w, m.h);

    // Distinct subtle left/right realm washes for instant visual clarity
    ctx.fillStyle = palette.fieldLeft;
    ctx.fillRect(m.x, m.y, m.halfW, m.h);
    ctx.fillStyle = palette.fieldRight;
    ctx.fillRect(m.centerX, m.y, m.halfW, m.h);

    // Symmetrical centered grid
    drawSymmetricalGrid(m, palette);

    // Original realm labels (clean, minimal, non-intrusive)
    const labelFontSize = Math.max(9, Math.min(11, Math.round(m.w * 0.014)));
    ctx.font = `700 ${labelFontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textBaseline = "top";
    ctx.fillStyle = palette.labelLeft;
    ctx.textAlign = "left";
    ctx.fillText("ORIGIN · L", m.x + 14, m.y + 12);

    ctx.fillStyle = palette.labelRight;
    ctx.textAlign = "right";
    ctx.fillText("MIRROR · R", m.x + m.w - 14, m.y + 12);

    ctx.textBaseline = "bottom";
    ctx.textAlign = "center";
    ctx.fillStyle = palette.labelMuted;
    ctx.fillText("AXIS", m.centerX, m.y + m.h - 10);

    // Structured mirrored corridor paths
    drawMirroredPaths(m, palette);

    // Solid optical barrier obstacles (Level 2+)
    drawObstacles(m, palette);

    // Multiple visible optical targets (T1, T2, T3...) on both realms
    drawTargets(m, palette);

    // Visible mirrored laser beams fired from the bottom laser emitters
    drawLaserBeams(m, palette);

    // Rotatable optical mirror objects mounted at route bends
    drawMirrors(m, palette);

    // Motion trails
    drawTrails(m, palette);

    // Live tether bridge connecting Player ↔ Mirror through center divider
    const positions = getMarkerPositions();
    const { primaryX, primaryY, mirrorX, mirrorY } = positions;
    const tetherGrad = ctx.createLinearGradient(primaryX, primaryY, mirrorX, mirrorY);
    tetherGrad.addColorStop(0, palette.primary);
    tetherGrad.addColorStop(0.5, palette.mirrorLine);
    tetherGrad.addColorStop(1, palette.secondary);

    ctx.save();
    ctx.strokeStyle = tetherGrad;
    ctx.globalAlpha = 0.36;
    ctx.lineWidth = 1.75;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(primaryX, primaryY);
    ctx.lineTo(mirrorX, mirrorY);
    ctx.stroke();
    ctx.restore();

    // Luminous center dividing line + dynamic reflection node
    drawCenterDivider(m, palette, primaryY);

    // Twin ground anchors underneath CSS character sprites
    drawPlayerMarker(
      primaryX,
      primaryY,
      state.player.radius,
      state.player.angle,
      palette.primary,
      palette.primaryGlow,
      palette,
      false
    );
    drawPlayerMarker(
      mirrorX,
      mirrorY,
      state.player.radius,
      state.player.angle,
      palette.secondary,
      palette.secondaryGlow,
      palette,
      true
    );

    ctx.restore();

    // Outer frame border, scale ticks, and bracket corners
    drawFrameAndTicks(m, palette, cornerRadius);

    // Twin laser emitter turrets mounted on the bottom frame edge
    drawLaserEmitters(m, palette);

    // Sync CSS player character sprites pixel-precisely to canvas positions
    syncPlayerCharacters(positions, m);
  }

  function loop(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - state.lastTime) / 1000);
    state.lastTime = timestamp;

    update(dt);
    render();
    window.requestAnimationFrame(loop);
  }

  function resetLaserState(active) {
    state.laser.active = active;
    state.laser.progress = 0;
    state.laser.travelDist = 0;
    state.laser.totalDist = 0;
    state.laser.hitGoal = false;
    state.laser.hitWall = false;
    state.laser.wallName = "";
    state.laser.bounces = 0;
    state.laser.detectedMirrorIndices = new Set();
    state.laser.hitTargetIds = new Set();
    state.laser.hitTargetOrder = [];
    state.laser.expectedOrder = 1;
    state.laser.sequenceValid = true;
    state.laser.sequenceComplete = false;
    state.laser.wrongOrderTargetId = "";
    state.laser.lastDetection = active ? "Traveling" : state.mode === "ready" ? "Standby" : "Off";
    state.pendingVictory = false;
    state.victoryTimer = 0;
  }

  function loadLevel(index, autoStart = false) {
    const safeIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    const level = LEVELS[safeIndex];
    state.levelIndex = safeIndex;
    MIRROR_PATH_NODES = level.pathNodes;
    START_NODE = MIRROR_PATH_NODES[0];
    GOAL_NODE = MIRROR_PATH_NODES[MIRROR_PATH_NODES.length - 1];
    TARGET_DEFS = level.targets;
    OBSTACLE_DEFS = level.obstacles || [];
    FINAL_TARGET_ID = TARGET_DEFS[TARGET_DEFS.length - 1].id;

    state.player.nx = START_NODE.nx;
    state.player.ny = START_NODE.ny;
    state.player.angle = -Math.PI / 2;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.isMoving = false;
    state.player.movingGraceTimer = 0;
    state.mirrors = createInitialMirrors(safeIndex);
    state.selectedMirrorIndex = 0;
    state.hoveredMirrorIndex = -1;
    state.trail = [];
    state.activeKeys.clear();
    state.activeDirs.clear();
    state.elapsedSeconds = 0;
    state.lastDisplayedSec = 0;
    state.moves = 0;
    state.score = 0;
    state.stars = 0;
    state.mistakes = 0;
    state.hintsUsed = 0;
    state.hintMirrorIndex = -1;
    state.hintTimer = 0;
    state.mode = autoStart ? "playing" : "ready";
    resetLaserState(autoStart);
    evaluatePathStatus();
    updateHud();
    render();
  }

  function startOrResume() {
    if (state.mode === "complete") {
      const nextIndex = state.levelIndex < LEVELS.length - 1 ? state.levelIndex + 1 : 0;
      loadLevel(nextIndex, true);
      return;
    }
    if (state.mode === "ready") {
      resetLaserState(true);
      if (window.MirrorAudio) window.MirrorAudio.laserOn();
    }
    state.mode = "playing";
    evaluatePathStatus();
    updateHud();
  }

  function toggleLaser() {
    if (state.mode === "ready") {
      // Starting from the emitter fires the laser AND begins the puzzle
      resetLaserState(true);
      state.mode = "playing";
      if (window.MirrorAudio) window.MirrorAudio.laserOn();
    } else if (state.laser.active) {
      resetLaserState(false);
    } else {
      resetLaserState(true);
      if (window.MirrorAudio) window.MirrorAudio.laserOn();
      if (state.mode === "paused") state.mode = "playing";
    }
    evaluatePathStatus();
    updateHud();
    render();
  }

  function togglePause() {
    if (state.mode === "ready") {
      startOrResume();
    } else if (state.mode === "playing") {
      state.mode = "paused";
      state.activeKeys.clear();
      state.activeDirs.clear();
      state.player.isMoving = false;
      state.player.movingGraceTimer = 0;
      state.player.vx = 0;
      state.player.vy = 0;
      updateHud();
    } else {
      startOrResume();
    }
  }

  function resetPlayArea() {
    loadLevel(state.levelIndex, true);
  }

  // Event bindings (preserved from Phase 2)
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "light" ? "dark" : "light";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    });
  }

  if (startBtn) startBtn.addEventListener("click", startOrResume);
  if (secondaryOverlayBtn) secondaryOverlayBtn.addEventListener("click", resetPlayArea);
  function triggerHint() {
    if (state.mode === "complete") return;
    const unalignedIdx = state.mirrors.findIndex(
      (mObj) => Math.abs(normalizeAngleDeg(mObj.angleDeg - mObj.solvedAngleDeg)) > 0.5
    );
    if (unalignedIdx === -1) return;
    state.selectedMirrorIndex = unalignedIdx;
    state.hintMirrorIndex = unalignedIdx;
    state.hintTimer = 4.0;
    state.hintsUsed += 1;
    if (window.MirrorAudio) window.MirrorAudio.targetHit(1);
    updateHud();
    render();
  }

  if (levelSwitchBtn) {
    levelSwitchBtn.addEventListener("click", () => {
      loadLevel(state.levelIndex + 1, false);
    });
  }
  if (hintBtn) hintBtn.addEventListener("click", triggerHint);
  if (laserBtn) laserBtn.addEventListener("click", toggleLaser);
  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      if (window.MirrorAudio) window.MirrorAudio.toggleMute();
      updateHud();
    });
  }
  if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
  if (resetBtn) resetBtn.addEventListener("click", resetPlayArea);
  if (mobileToggleBtn) mobileToggleBtn.addEventListener("click", togglePause);
  if (mobileResetBtn) mobileResetBtn.addEventListener("click", resetPlayArea);

  window.addEventListener("keydown", (event) => {
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)
    ) {
      event.preventDefault();
    }

    if (event.code === "Space") {
      if (!event.repeat) togglePause();
      return;
    }

    if (event.code === "Enter" && !event.repeat && state.mode !== "playing") {
      startOrResume();
      return;
    }

    if (event.code === "KeyR" && !event.ctrlKey && !event.metaKey) {
      if (!event.repeat) resetPlayArea();
      return;
    }

    if (event.code === "KeyL" && !event.ctrlKey && !event.metaKey) {
      if (!event.repeat) toggleLaser();
      return;
    }

    if (event.code === "KeyM" && !event.ctrlKey && !event.metaKey) {
      if (!event.repeat && window.MirrorAudio) {
        window.MirrorAudio.toggleMute();
        updateHud();
      }
      return;
    }

    if (event.code === "KeyH" && !event.ctrlKey && !event.metaKey) {
      if (!event.repeat) triggerHint();
      return;
    }

    if (event.code === "KeyQ" && !event.ctrlKey && !event.metaKey) {
      rotateMirror(state.selectedMirrorIndex, -15);
      return;
    }

    if (event.code === "KeyE" && !event.ctrlKey && !event.metaKey) {
      rotateMirror(state.selectedMirrorIndex, 15);
      return;
    }

    if (event.code === "Digit1" && !event.ctrlKey && !event.metaKey) {
      loadLevel(0, true);
      return;
    }

    if (event.code === "Digit2" && !event.ctrlKey && !event.metaKey) {
      loadLevel(1, true);
      return;
    }

    if (event.code === "Tab") {
      event.preventDefault();
      state.selectedMirrorIndex =
        (state.selectedMirrorIndex + (event.shiftKey ? -1 : 1) + state.mirrors.length) %
        state.mirrors.length;
      updateHud();
      render();
      return;
    }

    state.activeKeys.add(event.code);
  });

  window.addEventListener("keyup", (event) => {
    state.activeKeys.delete(event.code);
  });

  window.addEventListener("blur", () => {
    state.activeKeys.clear();
    state.activeDirs.clear();
    state.pointerActive = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.mode === "playing") {
      togglePause();
    }
  });

  // Pointer drag / tap support + direct clicks on emitters & rotatable mirrors
  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const m = getHalfMetrics();

    if (hitTestEmitter(px, py, m)) {
      toggleLaser();
      return;
    }

    const mirrorIdx = findMirrorAtPoint(px, py, m);
    if (mirrorIdx !== -1) {
      const stepDeg = event.button === 2 || event.shiftKey ? -45 : 45;
      rotateMirror(mirrorIdx, stepDeg);
      return;
    }

    if (event.button === 2 || state.mode !== "playing") return;
    state.pointerActive = true;
    canvas.setPointerCapture(event.pointerId);
    movePlayerByPointer(event.clientX, event.clientY);
  });

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const m = getHalfMetrics();
    state.laser.hoveringEmitter = hitTestEmitter(px, py, m);
    state.hoveredMirrorIndex = findMirrorAtPoint(px, py, m);
    canvas.style.cursor =
      state.laser.hoveringEmitter || state.hoveredMirrorIndex !== -1 ? "pointer" : "crosshair";

    if (!state.pointerActive || state.mode !== "playing") return;
    movePlayerByPointer(event.clientX, event.clientY);
  });

  function stopPointer() {
    state.pointerActive = false;
  }

  canvas.addEventListener("pointerup", stopPointer);
  canvas.addEventListener("pointercancel", stopPointer);
  canvas.addEventListener("contextmenu", (event) => {
    const rect = canvas.getBoundingClientRect();
    const m = getHalfMetrics();
    if (findMirrorAtPoint(event.clientX - rect.left, event.clientY - rect.top, m) !== -1) {
      event.preventDefault();
    }
  });

  // Mobile D-pad touch bindings
  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.getAttribute("data-dir");
    if (!dir) return;

    const press = (event) => {
      event.preventDefault();
      if (state.mode === "ready") startOrResume();
      state.activeDirs.add(dir);
      btn.classList.add("is-pressed");
    };

    const release = () => {
      state.activeDirs.delete(dir);
      btn.classList.remove("is-pressed");
    };

    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("pointerleave", release);
  });

  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(shell);
  }
  window.addEventListener("resize", resizeCanvas);

  initTheme();
  resizeCanvas();
  evaluatePathStatus();
  updateHud();
  window.requestAnimationFrame(loop);
})();
