import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import CubeBoard from './CubeBoard';
import { buildCubeBoard } from './game/cube.js';
import { buildBoard, canComplete, safeNextMoves } from './game/hamiltonian.js';
import type { Copy } from './i18n';
import type { GameLevel } from './levels';

type Props = {
  copy: Copy;
  level: GameLevel;
  levelLabel: string;
  levels: GameLevel[];
  activeIndex: number | null;
  isBot: boolean;
  solved: string[];
  onSolved: (id: string) => void;
  onSelect: (index: number) => void;
  onBot: () => void;
  onNext: () => void;
  generating: boolean;
  onExit: () => void;
};

type Note = { tone: 'info' | 'warn'; text: string };

const NO_PATH: number[] = [];
const STATUS_BUDGET = 25000;

function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export default function Game({
  copy,
  level,
  levelLabel,
  levels,
  activeIndex,
  isBot,
  solved,
  onSolved,
  onSelect,
  onBot,
  onNext,
  generating,
  onExit,
}: Props) {
  const [pathState, setPathState] = useState({ key: level.id, path: [] as number[] });
  const [hints, setHints] = useState<number[]>([]);
  const [note, setNote] = useState<Note | null>(null);
  const [showHelp, setShowHelp] = useState(true);
  const dragging = useRef(false);
  // Stoppuhr je Level: Start beim ersten Zug, Stopp beim Sieg.
  const [clock, setClock] = useState({ key: level.id, start: 0, ms: 0, done: false });
  const clockMs = clock.key === level.id ? clock.ms : 0;
  const clockRunning = clock.key === level.id && clock.start > 0 && !clock.done;

  const isCube = level.kind === 'cube';

  const board = useMemo(
    () =>
      level.kind === 'cube'
        ? buildCubeBoard(level.n, level.barriers, level.clues)
        : buildBoard(level.rows, level.cols, level.barriers, level.clues),
    [level],
  );

  const path = pathState.key === level.id ? pathState.path : NO_PATH;
  const filled = path.length;
  const win = filled === board.freeCount;
  const last = filled > 0 ? path[filled - 1] : -1;
  // Auf dem Würfel hilft der eingebaute Lösungspfad: Er ist immer ein gültiger
  // Weg, auch wenn der Solver bei 54 Feldern sein Suchbudget verbraucht.
  const solution = level.kind === 'cube' ? level.solution : null;
  const onSolution = solution ? path.every((cell, index) => cell === solution[index]) : false;
  const solvable = useMemo(
    () => onSolution || canComplete(board, path, STATUS_BUDGET),
    [board, onSolution, path],
  );

  const clueBadges = useMemo(
    () =>
      level.clues
        .map(([cell, value]) => ({ cell, value }))
        .sort((a, b) => a.value - b.value),
    [level],
  );

  const collected = useMemo(() => {
    let count = 0;
    for (const cell of path) if (board.clueValues[cell] > 0) count += 1;
    return count;
  }, [board, path]);
  const nextClue = collected + 1;

  const updatePath = useCallback(
    (updater: (current: number[]) => number[]) => {
      setPathState((state) => {
        const current = state.key === level.id ? state.path : NO_PATH;
        return { key: level.id, path: updater(current) };
      });
    },
    [level.id],
  );

  useEffect(() => {
    setHints([]);
    setNote(null);
    setClock({ key: level.id, start: 0, ms: 0, done: false });
  }, [level.id]);

  useEffect(() => {
    if (!clockRunning) return;
    const id = window.setInterval(() => {
      setClock((current) =>
        current.start > 0 && !current.done
          ? { ...current, ms: Date.now() - current.start }
          : current,
      );
    }, 250);
    return () => window.clearInterval(id);
  }, [clockRunning]);

  useEffect(() => {
    if (!win) return;
    setClock((current) =>
      current.start > 0 && !current.done
        ? { ...current, ms: Date.now() - current.start, done: true }
        : current,
    );
  }, [win]);

  useEffect(() => {
    if (win) onSolved(level.id);
  }, [win, level.id, onSolved]);

  const place = useCallback(
    (index: number) => {
      if (win) return;
      if (filled === 0 && (board.clueCount === 0 || board.clueValues[index] === 1)) {
        setClock({ key: level.id, start: Date.now(), ms: 0, done: false });
      }
      updatePath((current) => {
        const position = current.indexOf(index);
        if (position >= 0) return current.slice(0, position);
        if (current.length === 0) {
          if (board.clueCount > 0 && board.clueValues[index] !== 1) return current;
          return [index];
        }
        let seen = 0;
        for (const cell of current) if (board.clueValues[cell] > 0) seen += 1;
        // Nach der letzten Zahl endet der Pfad.
        if (board.clueCount > 0 && seen >= board.clueCount) return current;
        const tail = current[current.length - 1];
        if (!board.nbrs[tail].includes(index)) return current;
        const clue = board.clueValues[index];
        if (clue > 0 && clue !== seen + 1) return current;
        return [...current, index];
      });
      setHints([]);
      setNote(null);
    },
    [board, filled, level.id, updatePath, win],
  );

  const undo = useCallback(() => {
    updatePath((current) => current.slice(0, -1));
    setHints([]);
    setNote(null);
  }, [updatePath]);

  const restart = useCallback(() => {
    updatePath(() => NO_PATH);
    setHints([]);
    setNote(null);
    setClock({ key: level.id, start: 0, ms: 0, done: false });
  }, [level.id, updatePath]);

  const revealHint = useCallback(() => {
    if (win) return;
    if (solution && onSolution) {
      const next = solution[path.length];
      if (next !== undefined) {
        setHints([next]);
        setNote({ tone: 'info', text: path.length === 0 ? copy.noteHintStart : copy.noteHint });
        return;
      }
    }
    const moves = safeNextMoves(board, path);
    if (moves.length === 0) {
      setHints([]);
      setNote({ tone: 'warn', text: copy.noteStuck });
      return;
    }
    setHints(moves);
    setNote({ tone: 'info', text: path.length === 0 ? copy.noteHintStart : copy.noteHint });
  }, [board, copy.noteHint, copy.noteHintStart, copy.noteStuck, onSolution, path, solution, win]);

  useEffect(() => {
    const stop = () => {
      dragging.current = false;
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const arrow = ARROWS[event.key];
      if (arrow) {
        if (win || filled === 0 || level.kind === 'cube') return;
        event.preventDefault();
        const row = Math.floor(last / level.cols) + arrow[0];
        const col = (last % level.cols) + arrow[1];
        if (row < 0 || col < 0 || row >= level.rows || col >= level.cols) return;
        place(row * level.cols + col);
        return;
      }
      if (event.key === 'Backspace') {
        event.preventDefault();
        undo();
        return;
      }
      if (event.key === 'r' || event.key === 'R') {
        restart();
        return;
      }
      if (event.key === 'h' || event.key === 'H') {
        revealHint();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filled, last, level, place, restart, revealHint, undo, win]);

  const onTilePointerDown = (event: ReactPointerEvent<HTMLButtonElement>, index: number) => {
    event.preventDefault();
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* Zeiger war nicht erfasst */
    }
    dragging.current = true;
    place(index);
  };

  const bandPoints = path
    .map((cell) => `${(cell % level.cols) + 0.5},${Math.floor(cell / level.cols) + 0.5}`)
    .join(' ');

  const statusText = win ? copy.statusWon : solvable ? copy.statusOk : copy.statusStuck;
  const statusTone = win || solvable ? 'ok' : 'stuck';
  const defaultNote = win ? copy.noteSolved : isCube ? copy.cubeNote : copy.noteStart;
  const nextLabel = isBot
    ? copy.newLevel
    : activeIndex === levels.length - 1
      ? copy.winAll
      : copy.winNext;

  const winOverlay = win ? (
    <div className="win">
      <div className="win-card">
        <p className="win-kicker">{copy.winKicker}</p>
        <h2>{copy.winTitle}</h2>
        <p>
          {copy.winBody
            .replace('{n}', String(board.freeCount))
            .replace('{k}', String(board.clueCount))}
        </p>
        <p className="win-time">{copy.winTime.replace('{t}', formatTime(clockMs))}</p>
        <div className="win-actions">
          <button type="button" className="btn-soft" onClick={restart}>
            {copy.winAgain}
          </button>
          <button type="button" className="btn-accent" onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="game">
      <header className="topbar">
        <div className="topbar-left">
          <button type="button" className="icon-btn" onClick={onExit} aria-label={copy.back}>
            <span aria-hidden="true">←</span>
          </button>
          <span className="topbar-title">
            <span className="brand-mark" aria-hidden="true" />
            {copy.brand}
          </span>
        </div>
        <div className="topbar-right">
          <button type="button" className="pill-btn" onClick={restart} disabled={filled === 0}>
            {copy.clear}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowHelp((value) => !value)}
            aria-expanded={showHelp}
            aria-label={copy.howToTitle}
          >
            <span aria-hidden="true">?</span>
          </button>
        </div>
      </header>

      <div className="stage">
        <div className="meta">
          <div className="meta-level">
            <span className="meta-kicker">{levelLabel}</span>
            <strong>{level.name}</strong>
          </div>
          <div className="meta-right">
            <span
              className={`timer${clockRunning ? ' timer-running' : ''}`}
              aria-label={copy.time}
              title={copy.time}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <circle cx="12" cy="13.5" r="7.5" />
                <path d="M12 9.5v4.3l2.6 1.8" />
                <path d="M9.2 2.6h5.6" />
                <path d="M12 2.6v2.4" />
              </svg>
              {formatTime(clockMs)}
            </span>
            <span className="meta-count">
              {filled} / {board.freeCount}
            </span>
            <span className={`status-pill status-${statusTone}`}>
              <span className="status-dot" aria-hidden="true" />
              {statusText}
            </span>
          </div>
        </div>

        <section className="panel">
          {isCube ? (
            <CubeBoard
              n={level.n}
              barriers={level.barriers}
              clues={level.clues}
              board={board}
              path={path}
              hints={hints}
              win={win}
              copy={copy}
              onPlace={place}
              overlay={winOverlay}
            />
          ) : (
          <div className="board-shell">
            <div
              className="board"
              style={{ '--cols': level.cols, '--rows': level.rows } as CSSProperties}
            >
              <div className="grid">
                {Array.from({ length: board.size }, (_, index) => {
                  const visited = path.includes(index);
                  const clue = board.clueValues[index];
                  const isHint = hints.includes(index);
                  const canGo =
                    !visited &&
                    !win &&
                    (filled === 0
                      ? clue === 1
                      : board.nbrs[last].includes(index) && (clue === 0 || clue === nextClue));

                  const row = Math.floor(index / level.cols) + 1;
                  const col = (index % level.cols) + 1;

                  return (
                    <button
                      key={index}
                      type="button"
                      className={['tile', isHint ? 'hint' : '', canGo ? 'can-go' : '']
                        .filter(Boolean)
                        .join(' ')}
                      aria-label={`${row}/${col}${clue > 0 ? ` · ${clue}` : ''}`}
                      onPointerDown={(event) => onTilePointerDown(event, index)}
                      onPointerEnter={() => {
                        if (dragging.current) place(index);
                      }}
                    />
                  );
                })}
              </div>

              <svg
                className="grid-lines"
                viewBox={`0 0 ${level.cols} ${level.rows}`}
                aria-hidden="true"
                focusable="false"
              >
                {Array.from({ length: level.rows + 1 }, (_, i) => (
                  <line
                    key={`h${i}`}
                    x1={0}
                    y1={i}
                    x2={level.cols}
                    y2={i}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {Array.from({ length: level.cols + 1 }, (_, i) => (
                  <line
                    key={`v${i}`}
                    x1={i}
                    y1={0}
                    x2={i}
                    y2={level.rows}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {level.barriers.map(([a, b]) => {
                  const ra = Math.floor(a / level.cols);
                  const ca = a % level.cols;
                  const rb = Math.floor(b / level.cols);
                  const cb = b % level.cols;
                  const key = `${a}-${b}`;
                  if (ra === rb) {
                    const x = Math.max(ca, cb);
                    return (
                      <line
                        key={key}
                        className="barrier"
                        x1={x}
                        y1={ra + 0.09}
                        x2={x}
                        y2={ra + 0.91}
                      />
                    );
                  }
                  const y = Math.max(ra, rb);
                  return (
                    <line
                      key={key}
                      className="barrier"
                      x1={ca + 0.09}
                      y1={y}
                      x2={ca + 0.91}
                      y2={y}
                    />
                  );
                })}
              </svg>

              {path.length > 1 && (
                <svg
                  className="band"
                  viewBox={`0 0 ${level.cols} ${level.rows}`}
                  aria-hidden="true"
                  focusable="false"
                >
                  <polyline points={bandPoints} />
                </svg>
              )}

              <div className="badges">
                {clueBadges.map(({ cell, value }) => (
                  <span
                    key={cell}
                    className={[
                      'badge',
                      value === nextClue && !win ? 'badge-next' : '',
                      value < nextClue || win ? 'badge-done' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={{
                      left: `${(((cell % level.cols) + 0.5) / level.cols) * 100}%`,
                      top: `${((Math.floor(cell / level.cols) + 0.5) / level.rows) * 100}%`,
                    }}
                  >
                    {value}
                  </span>
                ))}
              </div>

              {winOverlay}
            </div>
          </div>
          )}

          <div className="board-actions">
            <button
              type="button"
              className="action action-undo"
              onClick={undo}
              disabled={filled === 0}
            >
              {copy.undo}
            </button>
            <button type="button" className="action action-hint" onClick={revealHint} disabled={win}>
              {copy.hint}
            </button>
          </div>

          <p className={`note note-${note?.tone ?? 'idle'}`} role="status">
            {generating ? copy.botThinking : (note?.text ?? defaultNote)}
          </p>
        </section>

        <section className={`howto${showHelp ? ' open' : ''}`}>
          <button
            type="button"
            className="howto-head"
            onClick={() => setShowHelp((value) => !value)}
            aria-expanded={showHelp}
          >
            {copy.howToTitle}
            <span className={`chevron${showHelp ? ' up' : ''}`} aria-hidden="true">
              ▾
            </span>
          </button>

          {showHelp && (
            <div className="howto-body">
              <div className="step">
                <svg viewBox="0 0 48 32" className="step-art" aria-hidden="true">
                  <line x1="10" y1="16" x2="38" y2="16" strokeWidth="4" />
                  <circle cx="10" cy="16" r="8" />
                  <circle cx="24" cy="16" r="8" />
                  <circle cx="38" cy="16" r="8" />
                  <text x="10" y="19">
                    1
                  </text>
                  <text x="24" y="19">
                    2
                  </text>
                  <text x="38" y="19">
                    3
                  </text>
                </svg>
                <span className="step-title">{isCube ? copy.cubeHowTo1 : copy.howTo1}</span>
              </div>
              <div className="step">
                <svg viewBox="0 0 48 32" className="step-art" aria-hidden="true">
                  <path
                    d="M12 6 V26 H36 V16"
                    fill="none"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="step-title">{isCube ? copy.cubeHowTo2 : copy.howTo2}</span>
              </div>
              <p className="step-tip">{isCube ? copy.cubeArrowTip : copy.arrowTip}</p>
            </div>
          )}
        </section>

        <section className="levels" aria-label={copy.level}>
          <span className="levels-label">{copy.level}</span>
          <div className="levels-row">
            {levels.map((item, index) => {
              const isSolved = solved.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={[
                    'level-pill',
                    activeIndex === index ? 'active' : '',
                    isSolved ? 'done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onSelect(index)}
                  aria-label={`${copy.level} ${index + 1}: ${item.name}`}
                  aria-current={activeIndex === index ? 'true' : undefined}
                >
                  {index + 1}
                  {isSolved && (
                    <span className="tick" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              className={`bot-btn${isBot ? ' active' : ''}`}
              onClick={onBot}
              disabled={generating}
              aria-label={copy.bot}
              title={copy.bot}
            >
              <span aria-hidden="true">✦</span>
              {copy.bot}
            </button>
          </div>
        </section>

        <footer className="legend">
          <span>
            <span className="barrier-glyph" aria-hidden="true" />
            {copy.legendWall}
          </span>
          <span>{isCube ? copy.cubeLegendMoves : copy.legendMoves}</span>
        </footer>
      </div>
    </div>
  );
}
