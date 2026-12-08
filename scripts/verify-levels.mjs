/**
 * Prüft die festen Level und ein paar frisch generierte Bot-Level:
 * Zahlen lückenlos, Pfad besucht jedes Feld, endet auf der letzten Zahl,
 * überquert keine Barrikade, Start nur auf der 1, Feld mindestens 6x6.
 */
import { readFileSync } from 'node:fs';
import {
  buildBoard,
  edgeKey,
  findSolution,
  isLegalStep,
  safeNextMoves,
} from '../src/game/hamiltonian.js';
import { generateLevel, randomLevelSpec } from '../src/game/generator.js';

const { levels } = JSON.parse(readFileSync(new URL('../src/data/levels.json', import.meta.url), 'utf8'));

function check(level, label) {
  const board = buildBoard(level.rows, level.cols, level.barriers, level.clues);
  const values = board.clueValues.filter((value) => value > 0).sort((a, b) => a - b);
  const complete = values.length === board.clueCount && values.every((v, i) => v === i + 1);

  const solution = findSolution(board);
  const walk =
    solution &&
    solution.length === board.size &&
    new Set(solution).size === board.size &&
    solution.every((cell, i) => i === 0 || board.nbrs[solution[i - 1]].includes(cell));

  const endsOnLast = solution && solution[solution.length - 1] === board.clueValues.indexOf(board.clueCount);

  let crossing = false;
  if (solution) {
    const used = new Set();
    for (let i = 1; i < solution.length; i++) used.add(edgeKey(solution[i - 1], solution[i]));
    crossing = level.barriers.some(([a, b]) => used.has(edgeKey(a, b)));
  }

  const startCell = board.clueValues.indexOf(1);
  const tips = isLegalStep(board, [], startCell) && safeNextMoves(board, []).length > 0;
  const big = level.rows >= 6 && level.cols >= 6;

  const ok = Boolean(complete && walk && endsOnLast && !crossing && tips && big);
  console.log(
    `${ok ? 'ok  ' : 'FEHLER '}${label.padEnd(18)}${(level.rows + 'x' + level.cols).padEnd(5)}` +
      `${String(board.size).padStart(2)} Felder ${String(board.clueCount).padStart(2)} Zahlen ` +
      `${String(level.barriers.length).padStart(2)} Barrikaden` +
      `${ok ? '' : `  [complete=${complete} walk=${Boolean(walk)} end=${Boolean(endsOnLast)} cross=${crossing} tips=${tips} big=${big}]`}`,
  );
  return ok;
}

let all = true;

console.log('Feste Level:');
for (const level of levels) all = check(level, level.name) && all;

console.log('\nBot-Level:');
for (let i = 0; i < 6; i++) {
  const spec = randomLevelSpec(Math.random);
  const level = generateLevel(spec, Math.random, 80);
  if (!level) {
    console.log(`FEHLER Bot ${i + 1}: Generierung fehlgeschlagen ${JSON.stringify(spec)}`);
    all = false;
    continue;
  }
  all = check(level, `Bot ${i + 1}`) && all;
}

console.log(all ? '\nALLES GÜLTIG' : '\nFEHLER GEFUNDEN');
process.exitCode = all ? 0 : 1;
