# MirrorPath

Responsive HTML, CSS, and JavaScript web game foundation (**Phase 5 — Laser Source**).

## Project Structure

```text
MirrorPath/
├── index.html       # Starter landing page
├── game.html        # Responsive game screen, arena, laser controls & player sprites
├── css/
│   ├── style.css    # Shared styles, theme variables, and landing layout
│   ├── game.css     # Viewport-locked desktop & mobile arena + laser HUD styling
│   └── player.css   # CSS-shape player character sprites, idle & moving animations
├── js/
│   ├── main.js      # Landing page theme toggle and mobile navigation
│   └── game.js      # Arena canvas, mirrored paths, laser emitter/beams & character sync
├── assets/
│   └── logo.svg     # MirrorPath logo mark
└── README.md        # Project documentation
```

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/rishaba2428/MirrorPath.git
   cd MirrorPath
   ```
2. Open `index.html` or `game.html` in your browser (or serve locally with VS Code Live Server / Python `http.server`).

## Phases

- **Phase 1 — Project Setup**: Starter landing page, shared styles, JavaScript utilities, `assets/` folder, and documentation.
- **Phase 2 — Game Screen**: Responsive viewport-locked game screen (`game.html`) with a DPR-scaled `<canvas>` play area, keyboard hints for desktop, and touch D-pad controls for mobile.
- **Phase 3 — Game Design**: Symmetrical dual-realm play area (`ORIGIN · L` / `MIRROR · R`), luminous center dividing line with live axis reflection node, mathematically mirrored corridor paths with Start/Checkpoint/Goal markers, and refined visual styling across light and dark themes.
- **Phase 4 — Player Character**: Twin CSS-shape runner characters (`#playerPrimary` & `#playerMirror`) placed precisely at the mirrored `START` gates with distinct **idle** and **moving** states plus a live `Char` HUD indicator.
- **Phase 5 — Laser Source**: Mirrored twin laser emitter turrets anchored beneath both `START` gates that fire a multi-layered visible laser beam along the mirrored path (with traveling photon pulses, bend reflection flares, and goal impact glow). Players can start the puzzle by clicking **Fire Laser & Start**, pressing **`L`**, clicking the HUD laser button, or clicking either emitter directly on the canvas.
