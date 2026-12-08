/**
 * Level-Generator: erzeugt aus einem echten Hamilton-Pfad ein spielbares Level.
 * Barrikaden landen nur auf Kanten, die der Pfad nicht benutzt, und die
 * Wegpunkte liegen in Pfadreihenfolge – die letzte Zahl also am Pfadende.
 * Dadurch ist jedes erzeugte Level garantiert lösbar.
 */
import { buildBoard, edgeKey, findSolution } from './hamiltonian.js';

/** Alle Kanten des Rasters als Paare benachbarter Felder. */
export function allEdges(rows, cols) {
  const edges = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (c < cols - 1) edges.push([i, i + 1]);
      if (r < rows - 1) edges.push([i, i + cols]);
    }
  }
  return edges;
}

/** Verteilt `count` Wegpunkte möglichst gleichmäßig über den Pfad. */
export function chooseCluePositions(pathLength, count, rng = Math.random) {
  if (count <= 1) return [0];
  const picks = [0, pathLength - 1];
  while (picks.length < count) {
    picks.sort((a, b) => a - b);
    let bestIndex = -1;
    let bestGap = 1;
    for (let i = 1; i < picks.length; i++) {
      const gap = picks[i] - picks[i - 1];
      if (gap > bestGap) {
        bestGap = gap;
        bestIndex = i;
      }
    }
    if (bestIndex < 0) break;
    const from = picks[bestIndex - 1] + 1;
    const to = picks[bestIndex] - 1;
    if (from > to) break;
    const span = to - from;
    const jitter = (rng() - 0.5) * span * 0.7;
    const pick = Math.min(to, Math.max(from, Math.round((from + to) / 2 + jitter)));
    picks.splice(bestIndex, 0, pick);
  }
  return picks;
}

/**
 * @param {{ rows: number, cols: number, barriers?: number, clues?: number }} spec
 * @param {() => number} [rng]
 * @param {number} [attempts]
 * @returns {{ name: string, rows: number, cols: number, barriers: [number, number][], clues: [number, number][] } | null}
 */
export function generateLevel(spec, rng = Math.random, attempts = 120) {
  const rows = spec.rows;
  const cols = spec.cols;
  const barrierTarget = spec.barriers ?? 0;
  const clueTarget = Math.min(spec.clues ?? 8, rows * cols - 2);

  for (let attempt = 0; attempt < attempts; attempt++) {
    const plain = buildBoard(rows, cols, [], []);
    const path = findSolution(plain, 300000, rng);
    if (!path || path.length !== plain.size) continue;

    const usedEdges = new Set();
    for (let i = 1; i < path.length; i++) usedEdges.add(edgeKey(path[i - 1], path[i]));

    const openEdges = allEdges(rows, cols).filter(([a, b]) => !usedEdges.has(edgeKey(a, b)));
    for (let i = openEdges.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = openEdges[i];
      openEdges[i] = openEdges[j];
      openEdges[j] = tmp;
    }
    if (openEdges.length < barrierTarget) continue;
    const barriers = openEdges.slice(0, barrierTarget);

    let stillValid = true;
    for (let i = 1; i < path.length; i++) {
      if (!plain.nbrs[path[i - 1]].includes(path[i])) {
        stillValid = false;
        break;
      }
    }
    if (!stillValid) continue;

    const board = buildBoard(rows, cols, barriers, []);
    for (let i = 1; i < path.length; i++) {
      if (!board.nbrs[path[i - 1]].includes(path[i])) {
        stillValid = false;
        break;
      }
    }
    if (!stillValid) continue;

    const positions = chooseCluePositions(path.length, clueTarget, rng);
    if (positions.length < 2) continue;
    const clues = positions.map((position, index) => [path[position], index + 1]);

    const full = buildBoard(rows, cols, barriers, clues);
    if (full.clueCount !== positions.length) continue;
    const check = findSolution(full, 300000);
    if (!check || check.length !== full.size) continue;

    return {
      name: `${rows}×${cols}`,
      rows,
      cols,
      barriers: barriers.map(([a, b]) => [a, b]),
      clues,
    };
  }

  return null;
}

const BOT_SIZES = [
  [6, 6],
  [6, 7],
  [7, 7],
  [7, 8],
  [8, 8],
];

/**
 * Zufällige Vorgaben für ein Bot-Level: Größe, Barrikaden und Wegpunktdichte.
 *
 * @param {() => number} [rng]
 * @returns {{ rows: number, cols: number, barriers: number, clues: number }}
 */
export function randomLevelSpec(rng = Math.random) {
  const [rows, cols] = BOT_SIZES[Math.floor(rng() * BOT_SIZES.length)];
  const cells = rows * cols;
  const clues = Math.max(7, Math.round(cells * (0.15 + rng() * 0.18)));
  const barriers = Math.floor(rng() * 12);
  return { rows, cols, barriers, clues };
}
