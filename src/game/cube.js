/**
 * Würfel-Modus: sechs Flächen mit je n×n Feldern. Die Felder liegen als Punkte
 * auf der Würfeloberfläche. Zwei Felder sind benachbart, wenn ihr Abstand 1 ist
 * (gleiche Fläche) oder √½ (über eine Würfelkante, auch an den Ecken).
 *
 * Die Zahlen sind wie im Raster-Modus Wegpunkte auf einem Pfad. Der Pfad läuft
 * über alle sechs Flächen. Jedes erzeugte Level stammt von einem echten
 * Hamilton-Pfad und ist darum lösbar.
 */
import { edgeKey, findSolution } from './hamiltonian.js';
import { chooseCluePositions } from './generator.js';

const SQ_EDGE = 0.5;
const SQ_FACE = 1;

/**
 * Mittelpunkte aller Felder in Würfel-Koordinaten:
 * x nach rechts, y nach unten, z zum Betrachter. Die Würfelkante ist n.
 *
 * @param {number} n
 * @returns {number[][]}
 */
export function cubePositions(n) {
  const half = n / 2;
  const pos = [];
  for (let face = 0; face < 6; face++) {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x = c + 0.5 - half;
        const y = r + 0.5 - half;
        let p;
        if (face === 0) p = [x, y, half];
        else if (face === 1) p = [-x, y, -half];
        else if (face === 2) p = [half, y, -x];
        else if (face === 3) p = [-half, y, x];
        else if (face === 4) p = [x, -half, y];
        else p = [x, half, -y];
        pos.push(p);
      }
    }
  }
  return pos;
}

/**
 * @param {number} a
 * @param {number} b
 * @param {number[][]} pos
 * @returns {boolean}
 */
export function cubeAdjacent(a, b, pos) {
  if (a === b) return false;
  const pa = pos[a];
  const pb = pos[b];
  const dx = pa[0] - pb[0];
  const dy = pa[1] - pb[1];
  const dz = pa[2] - pb[2];
  const sq = dx * dx + dy * dy + dz * dz;
  return Math.abs(sq - SQ_FACE) < 1e-9 || Math.abs(sq - SQ_EDGE) < 1e-9;
}

/**
 * Würfel-Board mit denselben Feldern wie ein Raster-Board, damit Solver und
 * Tipp dieselben Funktionen nutzen können.
 *
 * @param {number} n
 * @param {Array<[number, number]>} [barriers]
 * @param {Array<[number, number]>} [clues]
 * @returns {{
 *   kind: 'cube', n: number, rows: number, cols: number, size: number,
 *   blocked: boolean[], nbrs: number[][], freeCount: number, freeCells: number[],
 *   clueValues: number[], clueCount: number, barriers: [number, number][],
 *   positions: number[][]
 * }}
 */
export function buildCubeBoard(n, barriers = [], clues = []) {
  const faceCells = n * n;
  const size = 6 * faceCells;
  const positions = cubePositions(n);

  const blockedEdges = new Set();
  const barrierList = [];
  for (const entry of barriers) {
    if (!Array.isArray(entry) || entry.length < 2) continue;
    const a = entry[0];
    const b = entry[1];
    if (!Number.isInteger(a) || !Number.isInteger(b)) continue;
    if (a < 0 || b < 0 || a >= size || b >= size) continue;
    if (!cubeAdjacent(a, b, positions)) continue;
    const key = edgeKey(a, b);
    if (blockedEdges.has(key)) continue;
    blockedEdges.add(key);
    barrierList.push([a, b]);
  }

  const clueValues = new Array(size).fill(0);
  for (const entry of clues) {
    if (!Array.isArray(entry) || entry.length < 2) continue;
    const cell = entry[0];
    const value = entry[1];
    if (!Number.isInteger(cell) || cell < 0 || cell >= size) continue;
    if (!Number.isFinite(value) || value <= 0) continue;
    clueValues[cell] = value;
  }
  let clueCount = 0;
  for (let i = 0; i < size; i++) if (clueValues[i] > 0) clueCount += 1;

  const nbrs = [];
  for (let i = 0; i < size; i++) nbrs.push([]);
  for (let a = 0; a < size; a++) {
    for (let b = a + 1; b < size; b++) {
      if (!cubeAdjacent(a, b, positions)) continue;
      if (blockedEdges.has(edgeKey(a, b))) continue;
      nbrs[a].push(b);
      nbrs[b].push(a);
    }
  }

  const freeCells = [];
  for (let i = 0; i < size; i++) freeCells.push(i);

  return {
    kind: 'cube',
    n,
    rows: n,
    cols: n,
    size,
    blocked: new Array(size).fill(false),
    nbrs,
    freeCount: size,
    freeCells,
    clueValues,
    clueCount,
    barriers: barrierList,
    positions,
  };
}

/**
 * Erzeugt ein Würfel-Level aus einem echten Hamilton-Pfad.
 *
 * @param {{ n?: number, barriers?: number, clues?: number }} spec
 * @param {() => number} [rng]
 * @param {number} [attempts]
 * @returns {{ kind: 'cube', name: string, n: number, rows: number, cols: number, barriers: [number, number][], clues: [number, number][], solution: number[] } | null}
 */
export function generateCubeLevel(spec, rng = Math.random, attempts = 60) {
  const n = spec.n ?? 3;
  const faceCells = n * n;
  const barrierTarget = spec.barriers ?? 0;
  const clueTarget = Math.min(spec.clues ?? 8, 6 * faceCells - 2);

  for (let attempt = 0; attempt < attempts; attempt++) {
    const plain = buildCubeBoard(n, [], []);
    const path = findSolution(plain, 400000, rng);
    if (!path || path.length !== plain.size) continue;

    const used = new Set();
    for (let i = 1; i < path.length; i++) used.add(edgeKey(path[i - 1], path[i]));

    // Barrikaden nur auf Kanten innerhalb einer Fläche. Über eine Würfelkante
    // wären sie in der 3D-Ansicht kaum zu sehen.
    const open = [];
    for (let face = 0; face < 6; face++) {
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const i = face * faceCells + r * n + c;
          if (c < n - 1 && !used.has(edgeKey(i, i + 1))) open.push([i, i + 1]);
          if (r < n - 1 && !used.has(edgeKey(i, i + n))) open.push([i, i + n]);
        }
      }
    }
    for (let i = open.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = open[i];
      open[i] = open[j];
      open[j] = tmp;
    }
    if (open.length < barrierTarget) continue;
    const barriers = open.slice(0, barrierTarget);

    const board = buildCubeBoard(n, barriers, []);
    let stillValid = true;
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

    const full = buildCubeBoard(n, barriers, clues);
    if (full.clueCount !== positions.length) continue;

    // Der gefundene Pfad ist der Beweis: Er läuft über alle Felder und trifft
    // die Zahlen in der richtigen Reihenfolge. Ein Solver-Lauf ist darum nicht
    // nötig – und würde hier mehrere Sekunden kosten.
    let expected = 1;
    let valid = true;
    for (let i = 0; i < path.length; i++) {
      const cell = path[i];
      if (i > 0 && !full.nbrs[path[i - 1]].includes(cell)) {
        valid = false;
        break;
      }
      const clue = full.clueValues[cell];
      if (clue > 0) {
        if (clue !== expected) {
          valid = false;
          break;
        }
        expected += 1;
      }
    }
    if (!valid || expected !== full.clueCount + 1) continue;

    return {
      kind: 'cube',
      name: `Würfel ${n}×${n}`,
      n,
      rows: n,
      cols: n,
      barriers,
      clues,
      solution: [...path],
    };
  }

  return null;
}

/**
 * Zufällige Vorgaben für ein Bot-Würfel-Level.
 *
 * @param {() => number} [rng]
 * @returns {{ n: number, barriers: number, clues: number }}
 */
export function randomCubeSpec(rng = Math.random) {
  const n = rng() < 0.65 ? 3 : 4;
  const cells = 6 * n * n;
  const clues = Math.max(8, Math.round(cells * (0.13 + rng() * 0.1)));
  const barriers = Math.floor(rng() * 5);
  return { n, barriers, clues };
}
