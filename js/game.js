// MirrorPath — Phase 2 Responsive Game Screen & Play Area Canvas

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
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseIcon = document.getElementById("pauseIcon");
  const resetBtn = document.getElementById("resetBtn");
  const mobileToggleBtn = document.getElementById("mobileToggleBtn");
  const mobileResetBtn = document.getElementById("mobileResetBtn");
  const hudState = document.getElementById("hudState");
  const hudDimensions = document.getElementById("hudDimensions");

  if (!shell || !canvas || !ctx) return;

  // Game screen state: "ready" | "playing" | "paused"
  const state = {
    mode: "ready",
    width: 0,
    height: 0,
    dpr: 1,
    bounds: { x: 0, y: 0, w: 0, h: 0 },
    // Normalized player position within the left half of the play area (0..1)
    player: { nx: 0.5, ny: 0.5, radius: 13 },
    trail: [],
    activeKeys: new Set(),
    activeDirs: new Set(),
    pointerActive: false,
    lastTime: 0,
    pulsePhase: 0,
  };

  function getPalette() {
    const isLight = root.getAttribute("data-theme") === "light";
    return isLight
      ? {
          canvasBg: "#f8fafc",
          fieldBg: "#ffffff",
          grid: "rgba(15, 23, 42, 0.06)",
          border: "rgba(2, 132, 199, 0.45)",
          mirrorLine: "rgba(99, 102, 241, 0.55)",
          label: "rgba(71, 85, 105, 0.68)",
          primary: "#0284c7",
          secondary: "#6366f1",
          primaryGlow: "rgba(2, 132, 199, 0.22)",
          secondaryGlow: "rgba(99, 102, 241, 0.2)",
          markerCore: "#ffffff",
          corner: "#0284c7",
        }
      : {
          canvasBg: "#0b1120",
          fieldBg: "#0f172a",
          grid: "rgba(148, 163, 184, 0.08)",
          border: "rgba(56, 189, 248, 0.45)",
          mirrorLine: "rgba(129, 140, 248, 0.55)",
          label: "rgba(148, 163, 184, 0.68)",
          primary: "#38bdf8",
          secondary: "#818cf8",
          primaryGlow: "rgba(56, 189, 248, 0.28)",
          secondaryGlow: "rgba(129, 140, 248, 0.25)",
          markerCore: "#f8fafc",
          corner: "#38bdf8",
        };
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

  function updateHud() {
    if (hudState) {
      hudState.textContent =
        state.mode === "playing" ? "Active" : state.mode === "paused" ? "Paused" : "Ready";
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
    if (state.mode === "playing") {
      overlay.classList.add("is-hidden");
    } else if (state.mode === "paused") {
      overlay.classList.remove("is-hidden");
      if (overlayBadge) overlayBadge.textContent = "Paused";
      if (overlayTitle) overlayTitle.textContent = "Game Paused";
      if (overlayText) {
        overlayText.textContent = "Resume anytime to continue testing the mirrored play area.";
      }
      if (startBtn) startBtn.textContent = "Resume";
    } else {
      overlay.classList.remove("is-hidden");
      if (overlayBadge) overlayBadge.textContent = "Phase 2 · Play Area";
      if (overlayTitle) overlayTitle.textContent = "MirrorPath Canvas";
      if (overlayText) {
        overlayText.textContent =
          "Responsive mirror play area ready for desktop and mobile. Press Start to test movement and symmetry bounds.";
      }
      if (startBtn) startBtn.textContent = "Start";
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

    // Safe inner play area padding scaled for mobile vs desktop
    const padX = Math.max(12, Math.min(28, width * 0.032));
    const padY = Math.max(12, Math.min(28, height * 0.04));

    state.bounds = {
      x: padX,
      y: padY,
      w: Math.max(40, width - padX * 2),
      h: Math.max(40, height - padY * 2),
    };

    const baseSize = Math.min(state.bounds.w / 2, state.bounds.h);
    state.player.radius = Math.max(8, Math.min(15, baseSize * 0.048));

    updateHud();
    render();
  }

  function getMarkerPositions() {
    const { x, y, w, h } = state.bounds;
    const halfW = w / 2;
    const margin = state.player.radius + 6;
    const usableW = Math.max(1, halfW - margin * 2);
    const usableH = Math.max(1, h - margin * 2);

    const primaryX = x + margin + state.player.nx * usableW;
    const primaryY = y + margin + state.player.ny * usableH;

    // Mirrored across the vertical center axis
    const centerX = x + halfW;
    const mirrorX = centerX + (centerX - primaryX);
    const mirrorY = primaryY;

    return { primaryX, primaryY, mirrorX, mirrorY, centerX };
  }

  function recordTrail() {
    const { nx, ny } = state.player;
    const last = state.trail[state.trail.length - 1];
    if (!last || Math.hypot(nx - last.nx, ny - last.ny) > 0.008) {
      state.trail.push({ nx, ny });
      if (state.trail.length > 26) state.trail.shift();
    }
  }

  function movePlayerByPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    const { x, y, w, h } = state.bounds;
    const halfW = w / 2;
    const margin = state.player.radius + 6;
    const usableW = Math.max(1, halfW - margin * 2);
    const usableH = Math.max(1, h - margin * 2);
    const centerX = x + halfW;

    // Allow touching either side of the mirror play area
    const mappedX = px > centerX ? centerX - (px - centerX) : px;
    state.player.nx = Math.max(0, Math.min(1, (mappedX - (x + margin)) / usableW));
    state.player.ny = Math.max(0, Math.min(1, (py - (y + margin)) / usableH));
    recordTrail();
  }

  function update(dt) {
    state.pulsePhase += dt * 2.2;

    if (state.mode !== "playing") return;

    let dx = 0;
    let dy = 0;
    if (state.activeKeys.has("ArrowLeft") || state.activeKeys.has("KeyA") || state.activeDirs.has("left")) dx -= 1;
    if (state.activeKeys.has("ArrowRight") || state.activeKeys.has("KeyD") || state.activeDirs.has("right")) dx += 1;
    if (state.activeKeys.has("ArrowUp") || state.activeKeys.has("KeyW") || state.activeDirs.has("up")) dy -= 1;
    if (state.activeKeys.has("ArrowDown") || state.activeKeys.has("KeyS") || state.activeDirs.has("down")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      const speed = 0.72; // Normalized play-area units per second
      const { w, h } = state.bounds;
      const aspect = Math.max(0.4, (w / 2) / Math.max(1, h));

      state.player.nx = Math.max(0, Math.min(1, state.player.nx + (dx * speed * dt) / Math.max(0.85, aspect)));
      state.player.ny = Math.max(0, Math.min(1, state.player.ny + dy * speed * dt));
      recordTrail();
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

  function render() {
    const { width, height, bounds } = state;
    if (!width || !height) return;

    const palette = getPalette();
    ctx.clearRect(0, 0, width, height);

    // Background fill
    ctx.fillStyle = palette.canvasBg;
    ctx.fillRect(0, 0, width, height);

    // Play area surface
    const cornerRadius = Math.max(10, Math.min(18, bounds.w * 0.02));
    drawRoundedRect(bounds.x, bounds.y, bounds.w, bounds.h, cornerRadius);
    ctx.fillStyle = palette.fieldBg;
    ctx.fill();

    // Clip grid & trails inside play area
    ctx.save();
    drawRoundedRect(bounds.x, bounds.y, bounds.w, bounds.h, cornerRadius);
    ctx.clip();

    // Responsive coordinate grid
    const gridSize = Math.max(24, Math.min(48, Math.round(Math.min(bounds.w, bounds.h) / 9)));
    const centerX = bounds.x + bounds.w / 2;

    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = centerX; gx <= bounds.x + bounds.w; gx += gridSize) {
      ctx.moveTo(gx, bounds.y);
      ctx.lineTo(gx, bounds.y + bounds.h);
    }
    for (let gx = centerX - gridSize; gx >= bounds.x; gx -= gridSize) {
      ctx.moveTo(gx, bounds.y);
      ctx.lineTo(gx, bounds.y + bounds.h);
    }
    for (let gy = bounds.y + bounds.h / 2; gy <= bounds.y + bounds.h; gy += gridSize) {
      ctx.moveTo(bounds.x, gy);
      ctx.lineTo(bounds.x + bounds.w, gy);
    }
    for (let gy = bounds.y + bounds.h / 2 - gridSize; gy >= bounds.y; gy -= gridSize) {
      ctx.moveTo(bounds.x, gy);
      ctx.lineTo(bounds.x + bounds.w, gy);
    }
    ctx.stroke();

    // Subtle zone labels
    const labelFontSize = Math.max(10, Math.min(12, Math.round(bounds.w * 0.018)));
    ctx.font = `600 ${labelFontSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = palette.label;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText("PLAY AREA", bounds.x + 14, bounds.y + 12);
    ctx.textAlign = "right";
    ctx.fillText("MIRROR ZONE", bounds.x + bounds.w - 14, bounds.y + 12);

    // Symmetry axis line
    ctx.save();
    ctx.strokeStyle = palette.mirrorLine;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(centerX, bounds.y);
    ctx.lineTo(centerX, bounds.y + bounds.h);
    ctx.stroke();
    ctx.restore();

    // Subtle motion trails
    if (state.trail.length > 1) {
      const halfW = bounds.w / 2;
      const margin = state.player.radius + 6;
      const usableW = Math.max(1, halfW - margin * 2);
      const usableH = Math.max(1, bounds.h - margin * 2);

      // Left trail
      ctx.beginPath();
      state.trail.forEach((pt, idx) => {
        const tx = bounds.x + margin + pt.nx * usableW;
        const ty = bounds.y + margin + pt.ny * usableH;
        if (idx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      });
      ctx.strokeStyle = palette.primaryGlow;
      ctx.lineWidth = Math.max(3, state.player.radius * 0.45);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();

      // Right mirrored trail
      ctx.beginPath();
      state.trail.forEach((pt, idx) => {
        const tx = bounds.x + margin + pt.nx * usableW;
        const mx = centerX + (centerX - tx);
        const ty = bounds.y + margin + pt.ny * usableH;
        if (idx === 0) ctx.moveTo(mx, ty);
        else ctx.lineTo(mx, ty);
      });
      ctx.strokeStyle = palette.secondaryGlow;
      ctx.lineWidth = Math.max(3, state.player.radius * 0.45);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }

    // Draw mirrored connector and player markers
    const { primaryX, primaryY, mirrorX, mirrorY } = getMarkerPositions();
    const r = state.player.radius;
    const pulse = 1 + Math.sin(state.pulsePhase) * 0.14;

    // Horizontal symmetry link
    ctx.save();
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(primaryX, primaryY);
    ctx.lineTo(mirrorX, mirrorY);
    ctx.stroke();
    ctx.restore();

    // Primary marker glow & node
    ctx.beginPath();
    ctx.arc(primaryX, primaryY, r * 1.75 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = palette.primaryGlow;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(primaryX, primaryY, r, 0, Math.PI * 2);
    ctx.fillStyle = palette.primary;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(primaryX, primaryY, r * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = palette.markerCore;
    ctx.fill();

    // Mirrored marker glow & node
    ctx.beginPath();
    ctx.arc(mirrorX, mirrorY, r * 1.75 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = palette.secondaryGlow;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(mirrorX, mirrorY, r, 0, Math.PI * 2);
    ctx.fillStyle = palette.secondary;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(mirrorX, mirrorY, r * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = palette.markerCore;
    ctx.fill();

    ctx.restore();

    // Play area outer frame border
    drawRoundedRect(bounds.x, bounds.y, bounds.w, bounds.h, cornerRadius);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crisp corner guide ticks
    const tick = Math.max(10, Math.min(18, Math.min(bounds.w, bounds.h) * 0.045));
    ctx.strokeStyle = palette.corner;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    // Top-left
    ctx.moveTo(bounds.x + tick, bounds.y);
    ctx.lineTo(bounds.x, bounds.y);
    ctx.lineTo(bounds.x, bounds.y + tick);
    // Top-right
    ctx.moveTo(bounds.x + bounds.w - tick, bounds.y);
    ctx.lineTo(bounds.x + bounds.w, bounds.y);
    ctx.lineTo(bounds.x + bounds.w, bounds.y + tick);
    // Bottom-left
    ctx.moveTo(bounds.x, bounds.y + bounds.h - tick);
    ctx.lineTo(bounds.x, bounds.y + bounds.h);
    ctx.lineTo(bounds.x + tick, bounds.y + bounds.h);
    // Bottom-right
    ctx.moveTo(bounds.x + bounds.w, bounds.y + bounds.h - tick);
    ctx.lineTo(bounds.x + bounds.w, bounds.y + bounds.h);
    ctx.lineTo(bounds.x + bounds.w - tick, bounds.y + bounds.h);
    ctx.stroke();
  }

  function loop(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - state.lastTime) / 1000);
    state.lastTime = timestamp;

    update(dt);
    render();
    window.requestAnimationFrame(loop);
  }

  function startOrResume() {
    state.mode = "playing";
    updateHud();
  }

  function togglePause() {
    if (state.mode === "ready") {
      startOrResume();
    } else if (state.mode === "playing") {
      state.mode = "paused";
      state.activeKeys.clear();
      state.activeDirs.clear();
      updateHud();
    } else {
      startOrResume();
    }
  }

  function resetPlayArea() {
    state.player.nx = 0.5;
    state.player.ny = 0.5;
    state.trail = [];
    state.activeKeys.clear();
    state.activeDirs.clear();
    state.mode = "playing";
    updateHud();
    render();
  }

  // Event bindings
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

    if (event.code === "KeyR" && !event.ctrlKey && !event.metaKey) {
      if (!event.repeat) resetPlayArea();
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

  // Pointer drag / tap support inside canvas
  canvas.addEventListener("pointerdown", (event) => {
    if (state.mode !== "playing") return;
    state.pointerActive = true;
    canvas.setPointerCapture(event.pointerId);
    movePlayerByPointer(event.clientX, event.clientY);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!state.pointerActive || state.mode !== "playing") return;
    movePlayerByPointer(event.clientX, event.clientY);
  });

  function stopPointer() {
    state.pointerActive = false;
  }

  canvas.addEventListener("pointerup", stopPointer);
  canvas.addEventListener("pointercancel", stopPointer);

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
  updateHud();
  window.requestAnimationFrame(loop);
})();
