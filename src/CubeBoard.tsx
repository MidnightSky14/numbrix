import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { Copy } from './i18n';

type CubeBoardProps = {
  n: number;
  barriers: [number, number][];
  clues: [number, number][];
  board: { size: number; clueValues: number[]; nbrs: number[][] };
  path: number[];
  hints: number[];
  win: boolean;
  copy: Copy;
  onPlace: (cell: number) => void;
  overlay: ReactNode;
};

const FACE_CLASS = ['front', 'back', 'right', 'left', 'up', 'down'];

export default function CubeBoard({
  n,
  barriers,
  clues,
  board,
  path,
  hints,
  win,
  copy,
  onPlace,
  overlay,
}: CubeBoardProps) {
  const [spin, setSpin] = useState(-32);
  const [tilt, setTilt] = useState(20);
  const drag = useRef<{ x: number; y: number; spin: number; tilt: number; cell: number | null } | null>(
    null,
  );
  const moved = useRef(false);

  const faceCells = n * n;
  const filled = path.length;
  const last = filled > 0 ? path[filled - 1] : -1;
  let seen = 0;
  for (const cell of path) if (board.clueValues[cell] > 0) seen += 1;
  const nextClue = seen + 1;
  const clueCount = clues.length;

  const cellClass = (cell: number) => {
    if (win || path.includes(cell)) return '';
    const clue = board.clueValues[cell] ?? 0;
    if (filled === 0) return clue === 1 ? 'can-go' : '';
    if (clueCount > 0 && seen >= clueCount) return '';
    if (!board.nbrs[last]?.includes(cell)) return '';
    return clue === 0 || clue === nextClue ? 'can-go' : '';
  };

  const onDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    moved.current = false;
    const target = (event.target as HTMLElement).closest('.cube-cell') as HTMLElement | null;
    const cell = target?.dataset.cell ? Number(target.dataset.cell) : null;
    drag.current = { x: event.clientX, y: event.clientY, spin, tilt, cell };
  };

  const onMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!moved.current && Math.abs(dx) + Math.abs(dy) < 8) return;
    if (!moved.current) {
      moved.current = true;
      // Erfasst den Zeiger, damit das Drehen auch außerhalb des Würfels läuft.
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* Zeiger war nicht erfassbar */
      }
    }
    setSpin(start.spin + dx * 0.5);
    setTilt(Math.max(-80, Math.min(80, start.tilt - dy * 0.5)));
  };

  const onUp = () => {
    const start = drag.current;
    drag.current = null;
    if (!start || moved.current) return;
    if (start.cell === null) return;
    onPlace(start.cell);
  };

  const turn = (dx: number, dy: number) => {
    setSpin((value) => value + dx);
    setTilt((value) => Math.max(-80, Math.min(80, value + dy)));
  };

  const faceBarriers = (face: number) => {
    const out: [number, number][] = [];
    for (const entry of barriers) {
      const a = entry[0];
      const b = entry[1];
      if (Math.floor(a / faceCells) !== face) continue;
      if (Math.floor(b / faceCells) !== face) continue;
      out.push(entry);
    }
    return out;
  };

  return (
    <div className="cube-wrap">
      <div
        className="cube-stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="cube-scene">
          <div
            className="cube"
            style={{ transform: `rotateX(${tilt}deg) rotateY(${spin}deg)` }}
          >
            {FACE_CLASS.map((faceClass, face) => (
              <div key={face} className={`cube-face face-${faceClass}`}>
                <div
                  className="cube-grid"
                  style={{
                    gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
                    fontSize: `calc(var(--cube-size) / ${n} * 0.42)`,
                  }}
                >
                  {Array.from({ length: faceCells }, (_, local) => {
                    const cell = face * faceCells + local;
                    const clue = board.clueValues[cell] ?? 0;
                    const step = path.indexOf(cell);
                    const isFilled = step >= 0;
                    const isHint = hints.includes(cell);
                    return (
                      <button
                        key={cell}
                        type="button"
                        data-cell={cell}
                        className={[
                          'cube-cell',
                          clue > 0 ? 'clue' : '',
                          isFilled && clue === 0 ? 'filled' : '',
                          isHint ? 'hint' : '',
                          cellClass(cell),
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {clue > 0 ? (
                          <span
                            className={`cube-badge${clue === nextClue && !win ? ' next' : ''}`}
                          >
                            {clue}
                          </span>
                        ) : isFilled ? (
                          step + 1
                        ) : (
                          ''
                        )}
                      </button>
                    );
                  })}
                </div>

                {faceBarriers(face).map(([a, b]) => {
                  const la = a % faceCells;
                  const lb = b % faceCells;
                  const ra = Math.floor(la / n);
                  const ca = la % n;
                  const rb = Math.floor(lb / n);
                  const cb = lb % n;
                  const unit = 100 / n;
                  if (ra === rb) {
                    return (
                      <span
                        key={`${a}-${b}`}
                        className="cube-barrier"
                        style={{
                          left: `${Math.max(ca, cb) * unit}%`,
                          top: `${ra * unit}%`,
                          width: '2px',
                          height: `${unit}%`,
                        }}
                      />
                    );
                  }
                  return (
                    <span
                      key={`${a}-${b}`}
                      className="cube-barrier"
                      style={{
                        top: `${Math.max(ra, rb) * unit}%`,
                        left: `${ca * unit}%`,
                        height: '2px',
                        width: `${unit}%`,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {overlay}
      </div>

      <div className="cube-controls">
        <button
          type="button"
          className="cube-turn"
          onClick={() => turn(0, -10)}
          aria-label={copy.rotateUp}
          title={copy.rotateUp}
        >
          ▲
        </button>
        <button
          type="button"
          className="cube-turn"
          onClick={() => turn(-45, 0)}
          aria-label={copy.rotateLeft}
          title={copy.rotateLeft}
        >
          ◀
        </button>
        <button
          type="button"
          className="cube-turn"
          onClick={() => turn(45, 0)}
          aria-label={copy.rotateRight}
          title={copy.rotateRight}
        >
          ▶
        </button>
        <button
          type="button"
          className="cube-turn"
          onClick={() => turn(0, 10)}
          aria-label={copy.rotateDown}
          title={copy.rotateDown}
        >
          ▼
        </button>
      </div>
    </div>
  );
}
