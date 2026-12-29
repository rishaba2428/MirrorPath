# MirrorPath

A symmetrical laser-reflection puzzle game built with vanilla HTML, CSS, and JavaScript (**Phase 10 — Target Sequence & Levels 1–2**).

## Game Purpose

**MirrorPath** is a dual-realm optical symmetry puzzle. Everything inside the left arena (`ORIGIN · L`) is mathematically mirrored across the luminous center axis into the right arena (`MIRROR · R`). Your goal is to fire the twin laser emitters and rotate the optical mirrors so the reflected beam travels through every numbered target **in exact sequence** (`1 → 2 → 3 ...`) and locks into the final Goal portal without stopping at an outer wall or the center divider.

## How to Play

1. Open `index.html` and click **Play MirrorPath** (or open `game.html` directly).
2. **Start the laser**: Click **Fire Laser & Start**, press **`L`**, click the HUD **`✦`** button, or click either bottom laser emitter turret.
3. **Rotate mirrors**:
   - **Click / tap** any mirror on either side to rotate **`+45°`** (`Shift+Click` for **`-45°`**).
   - Press **`Tab`** (`Shift+Tab`) to cycle mirrors and **`Q`** / **`E`** to fine-tune by **`±15°`**.
4. **Follow the target sequence**:
   - Targets glow **amber** with `NEXT T#` to show the required next target.
   - Hitting targets in exact order turns them **emerald** (`✓`).
   - Hitting a target out of order triggers **`Wrong Order`** / `ORDER!` and blocks level completion until you fix the beam path.
5. **Switch levels**: Press **`1`** or **`2`**, click **`L1`/`L2`** in the header, or click **Next Level** upon clearing a level.
6. **Move characters & reset**: Use **`W A S D` / Arrow keys**, pointer drag, or the mobile D-pad to move the twin animated characters. Press **`Space`** to pause/resume and **`R`** to reset the current level.

## Levels Included

- **Level 1 — First Reflection** (`T1 → T2 → T3`): Learn how `45°` mirrors bend the upward laser beam rightward across 3 sequential targets. *(Hint: click `M1` once and `M5` once.)*
- **Level 2 — Mirror Relay** (`T1 → T2 → T3 → T4`): Start from the inner emitter near the center axis and relay the beam through 4 sequential targets while avoiding the dividing wall. *(Hint: align `M1 = -45°`, `M2 = -45°`, `M4 = 45°`, `M5 = -45°`.)*

## Project Structure

```text
MirrorPath/
├── index.html       # Starter landing page
├── game.html        # Responsive game screen, HUD, overlays & mobile controls
├── css/
│   ├── style.css    # Shared theme variables and landing layout
│   ├── game.css     # Viewport-locked arena, level/sequence HUD & responsive rules
│   └── player.css   # CSS-shape twin character sprites (idle & moving animations)
├── js/
│   ├── main.js      # Landing page theme toggle and mobile navigation
│   └── game.js      # 2-level puzzle engine, ray-cast reflection, detection & sequence logic
├── assets/
│   └── logo.svg     # MirrorPath logo mark
└── README.md        # Project documentation
```

## Phase Progress

- **Phase 1 — Project Setup**: Starter HTML/CSS/JS structure, `assets/`, and README.
- **Phase 2 — Game Screen**: Viewport-locked desktop & mobile game screen with DPR-scaled canvas.
- **Phase 3 — Game Design**: Symmetrical dual-realm play area, luminous center divider, and mirrored paths.
- **Phase 4 — Player Character**: Twin CSS-shape characters placed on `START` with idle & moving states.
- **Phase 5 — Laser Source**: Twin emitter turrets firing visible laser beams to start the puzzle.
- **Phase 6 — Mirror Creation**: Rotatable optical mirror objects (`M1`–`M5`) synced across both realms.
- **Phase 7 — Laser Reflection**: 2D ray-casting reflection physics (`r = d - 2(d·n)n`).
- **Phase 8 — Laser Path Detection**: Progressive travel detecting mirrors, outer walls, center axis, and targets.
- **Phase 9 — Target Creation**: Multiple numbered visible targets across both realms.
- **Phase 10 — Target Sequence & Levels 1–2**: Strict ordered sequence validation (`1 → 2 → 3 ...`), next-target hints, wrong-order warnings, completion overlays, and 2 playable levels.
