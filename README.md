# MirrorPath

A symmetrical laser-reflection puzzle game built with vanilla HTML, CSS, and JavaScript.

## Game Purpose

**MirrorPath** is a dual-realm optical symmetry puzzle. Everything in the left realm (`ORIGIN · L`) is mathematically reflected across the luminous center axis into the right realm (`MIRROR · R`). Fire the twin laser emitters and rotate the optical mirrors so the reflected beam travels through **every numbered target in exact sequence** (`1 → 2 → 3 ...`) and locks into the final Goal portal without hitting walls, barrier obstacles, or out-of-order targets.

## Level 1 vs Level 2

| Feature | Level 1 — First Reflection | Level 2 — Mirror Relay |
| --- | --- | --- |
| **Emitter Start** | Outer left (`nx: 0.24`) | Inner side near center axis (`nx: 0.76`) |
| **Targets & Order** | 3 targets (`T1 → T2 → T3`) | 4 targets (`T1 → T2 → T3 → T4`) |
| **Mirrors to Adjust** | 3 mirrors (`M1`, `M3`, `M5`) | 4 mirrors (`M1`, `M2`, `M4`, `M5`) |
| **Solid Barriers** | None (clean intro) | **2 hazard barriers** (`B1`, `B2`) blocking wrong rays |
| **Par Moves / Time** | `5` moves · `45s` | `8` moves · `60s` |
| **Base Score** | `1,000` pts | `1,500` pts |
| **Solution Hint** | `M1=45°`, `M3=-45°`, `M5=45°` | `M1=-45°`, `M2=-45°`, `M4=45°`, `M5=-45°` |

## Scoring & Stars

- **Score**: Base points (`1000` / `1500`) + Speed bonus + Move efficiency bonus + **Perfect Sequence bonus (`+200` if zero wrong-order hits)** − Hint penalty (`-50` per hint).
- **Stars**:
  - **★★★ (3 stars)**: Clear with 0 mistakes, 0 hints, within `parTime`, and within `parMoves + 2`.
  - **★★ (2 stars)**: Clear within `parMoves + 6` or `1.6× parTime`.
  - **★ (1 star)**: Complete the level.
- Best scores, times, and stars are saved automatically in `localStorage`.

## How to Play

1. Open `index.html` and click **Play MirrorPath** (or open `game.html` directly).
2. **Start / Fire laser**: Click **Fire Laser & Start**, press **`L`**, click **`✦`**, or click either emitter turret.
3. **Rotate mirrors**: Left-click/tap any mirror (`+45°`), **Right-click** or `Shift+Click` (`-45°`), or press **`Tab`** + **`Q`/`E`** (`±15°`).
4. **Controls**: **`Enter`** start/next level · **`1`/`2`** or **`L1`/`L2`** switch levels · **`H`** or **`?`** hint · **`M`** or **`♪`** mute audio · **`Space`** pause/resume · **`R`** reset · **`WASD`/Arrows/D-pad** move twin characters.

## Project Structure

```text
MirrorPath/
├── index.html       # Starter landing page
├── game.html        # Viewport-locked game screen, HUD, overlays & controls
├── css/
│   ├── style.css    # Shared theme variables & landing layout
│   ├── game.css     # Arena, HUD chips, stars, stats & mobile responsive layout
│   └── player.css   # CSS-shape twin character sprites (idle & moving animations)
├── js/
│   ├── main.js      # Landing page theme toggle & mobile nav
│   ├── audio.js     # Zero-dependency Web Audio sound effects synthesizer
│   └── game.js      # 2-level puzzle engine, ray-cast reflection, obstacles, timer & scoring
├── assets/
│   └── logo.svg     # MirrorPath logo mark
└── README.md        # Documentation
```
