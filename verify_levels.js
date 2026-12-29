// MirrorPath — Level configuration & puzzle integrity verification script
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const repoRoot = __dirname;
const requiredFiles = [
  "index.html",
  "game.html",
  "css/style.css",
  "css/game.css",
  "css/player.css",
  "js/main.js",
  "js/audio.js",
  "js/game.js"
];

for (const rel of requiredFiles) {
  const full = path.join(repoRoot, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required file: ${rel}`);
  }
}

const gameSrc = fs.readFileSync(path.join(repoRoot, "js/game.js"), "utf8");
const levelsMatch = gameSrc.match(/const LEVELS = (\[[\s\S]*?\n  \]);/);
if (!levelsMatch) {
  throw new Error("Could not locate LEVELS definition in js/game.js");
}

const levels = vm.runInNewContext(levelsMatch[1]);
if (!Array.isArray(levels) || levels.length < 2) {
  throw new Error(`Expected at least 2 levels, found ${levels && levels.length}`);
}

for (const lvl of levels) {
  if (!lvl.targets || lvl.targets.length < 3) {
    throw new Error(`Level ${lvl.id} has fewer than 3 targets`);
  }
  const orders = lvl.targets.map((t) => t.order);
  for (let i = 0; i < orders.length; i++) {
    if (orders[i] !== i + 1) {
      throw new Error(`Level ${lvl.id} target ordering mismatch at index ${i}`);
    }
  }
  if (!lvl.mirrors || lvl.mirrors.length === 0) {
    throw new Error(`Level ${lvl.id} has no mirrors`);
  }
  if (lvl.parTime <= 0 || lvl.parMoves <= 0) {
    throw new Error(`Level ${lvl.id} has invalid par metrics`);
  }
  console.log(
    `OK Level ${lvl.id} (${lvl.title}): ${lvl.targets.length} targets, ${lvl.mirrors.length} mirrors, ${lvl.obstacles.length} obstacles`
  );
}

console.log(`All ${levels.length} levels verified successfully.`);
