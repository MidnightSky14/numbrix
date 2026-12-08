/**
 * Spiellogik: Auf dem Feld stehen vorgegebene Zahlen (Wegpunkte). Der gezeichnete
 * Pfad startet auf der 1, verbindet die Zahlen aufsteigend, besucht jedes Feld
 * genau einmal und endet auf der letzten Zahl. Barrikaden liegen zwischen zwei
 * Feldern und dürfen nicht überquert werden.
 */

/**
 * @typedef {Object} Board
 * @property {number} rows
 * @property {number} cols
 * @property {number} size
 * @property {boolean[]} blocked
 * @property {number[][]} nbrs
 * @property {number} freeCount
 * @property {number[]} freeCells
 * @property {number[]} clueValues
 * @property {number} clueCount
 * @property {Array<[number, number]>} barriers
 */

const DEFAULT_BUDGET = 60000;

/**
 * @param {number} a
 * @param {number} b
 * @returns {string}
 */
export function edgeKey(a, b) {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

/**
 * @param {number} rows
 * @param {number} cols
 * @param {Array<[number, number]>} [barriers] Paare benachbarter Felder
 * @param {Array<[number, number]>} [clues] Paare aus Feld und Zahl
 * @returns {Board}
 */
export function buildBoard(rows, cols, barriers = [], clues = []) {
  const size = rows * cols;
  const blocked = new Array(size).fill(false);

  const blockedEdges = new Set();
  const barrierList = [];
  for (const entry of barriers) {
    if (!Array.isArray(entry) || entry.length < 2) continue;
    const a = entry[0];
    const b = entry[1];
    if (!Number.isInteger(a) || !Number.isInteger(b)) continue;
    if (a < 0 || b < 0 || a >= size || b >= size) continue;
    const ra = Math.floor(a / cols);
    const ca = a % cols;
    const rb = Math.floor(b / cols);
    const cb = b % cols;
    if (Math.abs(ra - rb) + Math.abs(ca - cb) !== 1) continue;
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
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (r > 0 && !blockedEdges.has(edgeKey(i, i - cols))) nbrs[i].push(i - cols);
      if (r < rows - 1 && !blockedEdges.has(edgeKey(i, i + cols))) nbrs[i].push(i + cols);
      if (c > 0 && !blockedEdges.has(edgeKey(i, i - 1))) nbrs[i].push(i - 1);
      if (c < cols - 1 && !blockedEdges.has(edgeKey(i, i + 1))) nbrs[i].push(i + 1);
    }
  }

  const freeCells = [];
  for (let i = 0; i < size; i++) if (!blocked[i]) freeCells.push(i);

  return {
    rows,
    cols,
    size,
    blocked,
    nbrs,
    freeCount: freeCells.length,
    freeCells,
    clueValues,
    clueCount,
    barriers: barrierList,
  };
}

/**
 * Nummer, die als Nächstes erreicht werden muss.
 *
 * @param {Board} board
 * @param {number[]} prefix
 * @returns {number}
 */
export function nextClueValue(board, prefix) {
  let collected = 0;
  for (const cell of prefix) if (board.clueValues[cell] > 0) collected += 1;
  return collected + 1;
}

/**
 * Darf `cell` als nächster Schritt gesetzt werden? Nach der letzten Zahl darf
 * der Pfad nicht weiterlaufen.
 *
 * @param {Board} board
 * @param {number[]} prefix
 * @param {number} cell
 * @returns {boolean}
 */
export function isLegalStep(board, prefix, cell) {
  if (cell < 0 || cell >= board.size) return false;
  if (prefix.includes(cell)) return false;
  const clue = board.clueValues[cell];

  if (prefix.length === 0) {
    return board.clueCount > 0 ? clue === 1 : true;
  }

  const next = nextClueValue(board, prefix);
  if (board.clueCount > 0 && next > board.clueCount) return false;

  const tail = prefix[prefix.length - 1];
  if (!board.nbrs[tail].includes(cell)) return false;
  if (board.clueCount === 0) return true;
  return clue === 0 || clue === next;
}

/**
 * Kann der begonnene Pfad noch zu einem vollständigen Pfad verlängert werden?
 * Bei erschöpftem Suchbudget wird optimistisch `true` geliefert.
 *
 * @param {Board} board
 * @param {number[]} prefix
 * @param {number} [budget]
 * @returns {boolean}
 */
export function canComplete(board, prefix, budget = DEFAULT_BUDGET) {
  const { size, nbrs, freeCount, freeCells, clueValues, clueCount } = board;
  const used = new Uint8Array(size);
  let expected = 1;

  for (let i = 0; i < prefix.length; i++) {
    const cell = prefix[i];
    if (cell < 0 || cell >= size || used[cell]) return false;
    if (i > 0 && !nbrs[prefix[i - 1]].includes(cell)) return false;
    used[cell] = 1;
    const clue = clueValues[cell];
    if (clue > 0) {
      if (clue !== expected) return false;
      expected += 1;
    }
  }
  if (prefix.length > freeCount) return false;
  if (prefix.length === freeCount) return expected === clueCount + 1;

  const onward = (cell) => {
    let degree = 0;
    for (const next of nbrs[cell]) if (!used[next]) degree += 1;
    return degree;
  };

  const search = (current, placed, next) => {
    if (placed === freeCount) return next === clueCount + 1;
    if (clueCount > 0 && next > clueCount) return false;
    if (--budget <= 0) return true;

    let unvisited = 0;
    let firstUnvisited = -1;
    for (let i = 0; i < size; i++) {
      if (used[i]) continue;
      unvisited += 1;
      if (firstUnvisited < 0) firstUnvisited = i;
    }
    if (unvisited === 0) return false;

    if (unvisited === 1) {
      if (!nbrs[current].includes(firstUnvisited)) return false;
      if (clueCount === 0) return true;
      const clue = clueValues[firstUnvisited];
      return clue === next && next === clueCount;
    }

    for (let i = 0; i < size; i++) {
      if (used[i]) continue;
      let reachable = false;
      for (const candidate of nbrs[i]) {
        if (!used[candidate]) {
          reachable = true;
          break;
        }
      }
      if (!reachable) return false;
    }

    const candidates = [];
    for (const candidate of nbrs[current]) {
      if (used[candidate]) continue;
      const clue = clueValues[candidate];
      if (clue > 0 && clue !== next) continue;
      candidates.push(candidate);
    }
    candidates.sort((a, b) => onward(a) - onward(b));

    for (const candidate of candidates) {
      const clue = clueValues[candidate];
      used[candidate] = 1;
      const done = search(candidate, placed + 1, clue > 0 ? next + 1 : next);
      used[candidate] = 0;
      if (done) return true;
      if (budget <= 0) return true;
    }
    return false;
  };

  if (prefix.length === 0) {
    for (const start of freeCells) {
      if (clueCount > 0 && clueValues[start] !== 1) continue;
      used[start] = 1;
      const done = search(start, 1, clueCount > 0 ? 2 : 1);
      used[start] = 0;
      if (done) return true;
      if (budget <= 0) return true;
    }
    return false;
  }

  return search(prefix[prefix.length - 1], prefix.length, expected);
}

/**
 * Sucht einen vollständigen Pfad.
 *
 * @param {Board} board
 * @param {number} [budget]
 * @param {() => number} [rng] optionale Zufallsfunktion für die Reihenfolge
 * @returns {number[] | null}
 */
export function findSolution(board, budget = 400000, rng = null) {
  const { size, nbrs, freeCount, freeCells, clueValues, clueCount } = board;
  const used = new Uint8Array(size);
  const path = [];

  const onward = (cell) => {
    let degree = 0;
    for (const next of nbrs[cell]) if (!used[next]) degree += 1;
    return degree;
  };

  const search = (current, placed, next) => {
    if (placed === freeCount) return next === clueCount + 1;
    if (clueCount > 0 && next > clueCount) return false;
    if (--budget <= 0) return false;

    let unvisited = 0;
    let firstUnvisited = -1;
    for (let i = 0; i < size; i++) {
      if (used[i]) continue;
      unvisited += 1;
      if (firstUnvisited < 0) firstUnvisited = i;
    }
    if (unvisited === 0) return false;

    if (unvisited === 1) {
      if (!nbrs[current].includes(firstUnvisited)) return false;
      if (clueCount === 0) {
        path.push(firstUnvisited);
        return true;
      }
      const ok = clueValues[firstUnvisited] === next && next === clueCount;
      if (ok) path.push(firstUnvisited);
      return ok;
    }

    for (let i = 0; i < size; i++) {
      if (used[i]) continue;
      let reachable = false;
      for (const candidate of nbrs[i]) {
        if (!used[candidate]) {
          reachable = true;
          break;
        }
      }
      if (!reachable) return false;
    }

    const candidates = [];
    for (const candidate of nbrs[current]) {
      if (used[candidate]) continue;
      const clue = clueValues[candidate];
      if (clue > 0 && clue !== next) continue;
      candidates.push(candidate);
    }
    candidates.sort((a, b) => {
      const diff = onward(a) - onward(b);
      if (diff !== 0) return diff;
      return rng ? rng() - 0.5 : 0;
    });

    for (const candidate of candidates) {
      const clue = clueValues[candidate];
      used[candidate] = 1;
      path.push(candidate);
      if (search(candidate, placed + 1, clue > 0 ? next + 1 : next)) return true;
      path.pop();
      used[candidate] = 0;
      if (budget <= 0) return false;
    }
    return false;
  };

  for (const start of freeCells) {
    if (clueCount > 0 && clueValues[start] !== 1) continue;
    used[start] = 1;
    path.length = 0;
    path.push(start);
    if (search(start, 1, clueCount > 0 ? 2 : 1)) return [...path];
    used[start] = 0;
    if (budget <= 0) return null;
  }
  return null;
}

/**
 * Zählt vollständige Pfade (bis `cap`).
 *
 * @param {Board} board
 * @param {number} [cap]
 * @param {number} [nodeBudget]
 * @returns {number}
 */
export function countSolutions(board, cap = 40, nodeBudget = 150000) {
  const { size, nbrs, freeCount, freeCells, clueValues, clueCount } = board;
  const used = new Uint8Array(size);
  let total = 0;
  let nodes = 0;

  const onward = (cell) => {
    let degree = 0;
    for (const next of nbrs[cell]) if (!used[next]) degree += 1;
    return degree;
  };

  const walk = (current, placed, next) => {
    if (total >= cap || nodes > nodeBudget) return;
    nodes += 1;
    if (placed === freeCount) {
      if (next === clueCount + 1) total += 1;
      return;
    }
    if (clueCount > 0 && next > clueCount) return;

    let unvisited = 0;
    let firstUnvisited = -1;
    for (let i = 0; i < size; i++) {
      if (used[i]) continue;
      unvisited += 1;
      if (firstUnvisited < 0) firstUnvisited = i;
    }
    if (unvisited === 0) return;

    if (unvisited === 1) {
      if (!nbrs[current].includes(firstUnvisited)) return;
      if (clueCount === 0) {
        total += 1;
        return;
      }
      if (clueValues[firstUnvisited] === next && next === clueCount) total += 1;
      return;
    }

    const candidates = [];
    for (const candidate of nbrs[current]) {
      if (used[candidate]) continue;
      const clue = clueValues[candidate];
      if (clue > 0 && clue !== next) continue;
      candidates.push(candidate);
    }
    candidates.sort((a, b) => onward(a) - onward(b));

    for (const candidate of candidates) {
      const clue = clueValues[candidate];
      used[candidate] = 1;
      walk(candidate, placed + 1, clue > 0 ? next + 1 : next);
      used[candidate] = 0;
      if (total >= cap || nodes > nodeBudget) return;
    }
  };

  for (const start of freeCells) {
    if (clueCount > 0 && clueValues[start] !== 1) continue;
    used[start] = 1;
    walk(start, 1, clueCount > 0 ? 2 : 1);
    used[start] = 0;
    if (total >= cap || nodes > nodeBudget) break;
  }

  return Math.min(total, cap);
}

/**
 * Nächste Felder, die den Pfad nicht verbauen.
 *
 * @param {Board} board
 * @param {number[]} prefix
 * @param {number} [budget]
 * @returns {number[]}
 */
export function safeNextMoves(board, prefix, budget = 120000) {
  if (prefix.length >= board.freeCount) return [];
  const options = prefix.length ? board.nbrs[prefix[prefix.length - 1]] : board.freeCells;
  const out = [];
  for (const option of options) {
    if (!isLegalStep(board, prefix, option)) continue;
    if (canComplete(board, [...prefix, option], budget)) out.push(option);
  }
  return out;
}
