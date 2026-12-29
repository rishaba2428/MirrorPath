# MirrorPath

Responsive HTML, CSS, and JavaScript web game foundation (**Phase 2 — Game Screen**).

## Project Structure

```text
MirrorPath/
├── index.html       # Starter landing page
├── game.html        # Responsive game screen & canvas play area
├── css/
│   ├── style.css    # Shared styles, theme variables, and landing layout
│   └── game.css     # Viewport-locked desktop & mobile game screen styles
├── js/
│   ├── main.js      # Landing page theme toggle and mobile navigation
│   └── game.js      # DPR-scaled canvas play area, mirror markers, keyboard & touch input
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
2. Open `index.html` or `game.html` in your browser (or serve locally with VS Code Live Server / `npx serve` / Python `http.server`).

## Phases

- **Phase 1 — Project Setup**: Starter landing page, shared styles, JavaScript utilities, `assets/` folder, and documentation.
- **Phase 2 — Game Screen**: Responsive viewport-locked game screen (`game.html`) with a clearly framed, DPR-scaled `<canvas>` play area, mirrored symmetry axis, keyboard hints for desktop, and touch D-pad controls for mobile.
