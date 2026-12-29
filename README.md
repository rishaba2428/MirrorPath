# MirrorPath

Responsive HTML, CSS, and JavaScript web game foundation (**Phase 3 — Game Design**).

## Project Structure

```text
MirrorPath/
├── index.html       # Starter landing page
├── game.html        # Responsive game screen & symmetrical arena
├── css/
│   ├── style.css    # Shared styles, theme variables, and landing layout
│   └── game.css     # Viewport-locked desktop & mobile arena styling
├── js/
│   ├── main.js      # Landing page theme toggle and mobile navigation
│   └── game.js      # Symmetrical play area, center divider, mirrored paths & twin markers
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
- **Phase 3 — Game Design**: Symmetrical dual-realm play area (`ORIGIN · L` / `MIRROR · R`), luminous center dividing line with live axis reflection node, mathematically mirrored corridor paths with Start/Checkpoint/Goal markers, twin directional player markers with rotating reticles and tether bridge, and refined visual styling across light and dark themes.
