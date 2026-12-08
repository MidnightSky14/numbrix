/**
 * Erzeugt die festen Numbrix-Level über den gemeinsamen Generator
 * (src/game/generator.js) und prüft jedes Ergebnis mit dem Solver.
 *
 * Aufruf: npm run gen:levels
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBoard, countSolutions, findSolution } from '../src/game/hamiltonian.js';
import { generateLevel } from '../src/game/generator.js';

const here = dirname(fileURLToPath(import.meta.url));

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(0x51ed2026);

// Alle Level mindestens 6x6; clues = höchste Zahl, barriers = Sperren zwischen Feldern
const specs = [
  { name: 'Auftakt', rows: 6, cols: 6, barriers: 0, clues: 16 },
  { name: 'Sechs mal sechs', rows: 6, cols: 6, barriers: 2, clues: 12 },
  { name: 'Gassen', rows: 6, cols: 7, barriers: 4, clues: 11 },
  { name: 'Korridore', rows: 6, cols: 7, barriers: 6, clues: 9 },
  { name: 'Sieben mal sieben', rows: 7, cols: 7, barriers: 5, clues: 12 },
  { name: 'Irrgarten', rows: 7, cols: 7, barriers: 7, clues: 10 },
  { name: 'Verzwickt', rows: 7, cols: 8, barriers: 6, clues: 11 },
  { name: 'Schmale Wege', rows: 7, cols: 8, barriers: 9, clues: 9 },
  { name: 'Acht mal acht', rows: 8, cols: 8, barriers: 8, clues: 14 },
  { name: 'Labyrinth', rows: 8, cols: 8, barriers: 10, clues: 11 },
  { name: 'Engpass', rows: 8, cols: 8, barriers: 12, clues: 9 },
  { name: 'Finale', rows: 8, cols: 8, barriers: 14, clues: 7 },
];

const levels = [];

for (const spec of specs) {
  let level = null;
  for (let tries = 0; tries < 10 && !level; tries++) {
    level = generateLevel(spec, rand);
  }
  if (!level) throw new Error(`Kein gültiges Level gefunden für "${spec.name}"`);

  const board = buildBoard(level.rows, level.cols, level.barriers, level.clues);
  const check = findSolution(board, 400000);
  if (!check || check.length !== board.size) throw new Error(`"${spec.name}" ist nicht lösbar`);

  const solutions = countSolutions(board, 40);
  const solutionLabel = solutions > 0 ? `≥ ${String(solutions).padStart(2)} Lösungen` : 'lösbar geprüft';
  levels.push({
    name: spec.name,
    rows: level.rows,
    cols: level.cols,
    barriers: level.barriers,
    clues: level.clues,
  });
  console.log(
    `${spec.name.padEnd(16)} ${level.rows}x${level.cols}  ${String(level.barriers.length).padStart(2)} Barrikaden  ` +
      `${String(board.size).padStart(2)} Felder  ${String(level.clues.length).padStart(2)} Zahlen  ` +
      solutionLabel,
  );
}

const payload = { levels };
mkdirSync(resolve(here, '../src/data'), { recursive: true });
writeFileSync(resolve(here, '../src/data/levels.json'), `${JSON.stringify(payload, null, 2)}\n`);
console.log(`\n${levels.length} Level nach src/data/levels.json geschrieben.`);
