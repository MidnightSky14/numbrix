import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { cubePositions } from './game/cube.js';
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

// Achsen der sechs Flächen im Würfelraum (x rechts, y unten, z zum Betrachter).
// Damit lassen sich Felder fremder Flächen in die Flächen-Ebene legen.
const FACE_FRAMES = [
  { u: [1, 0, 0], v: [0, 1, 0], c: [0, 0, 1] },
  { u: [-1, 0, 0], v: [0, 1, 0], c: [0, 0, -1] },
  { u: [0, 0, -1], v: [0, 1, 0], c: [1, 0, 0] },
  { u: [0, 0, 1], v: [0, 1, 0], c: [-1, 0, 0] },
  { u: [1, 0, 0], v: [0, 0, 1], c: [0, -1, 0] },
  { u: [1, 0, 0], v: [0, 0, -1], c: [0, 1, 0] },
] as const;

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
  const [tilt, setTilt] = useState(-20);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const drag = useRef<{
    mode: 'draw' | 'turn';
    x: number;
    y: number;
    spin: number;
    tilt: number;
    lastCell: number;
  } | null>(null);
  const joyActive = useRef(false);
  const joyVec = useRef({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);

  const faceCells = n * n;
  const filled = path.length;
  const last = filled > 0 ? path[filled - 1] : -1;
  let seen = 0;
  for (const cell of path) if (board.clueValues[cell] > 0) seen += 1;
  const nextClue = seen + 1;
  const clueCount = clues.length;

  const positions = useMemo(() => cubePositions(n), [n]);

  const localPoint = (cell: number, face: number): [number, number] => {
    const p = positions[cell];
    const f = FACE_FRAMES[face];
    const h = n / 2;
    const dx = p[0] - f.c[0] * h;
    const dy = p[1] - f.c[1] * h;
    const dz = p[2] - f.c[2] * h;
    return [
      dx * f.u[0] + dy * f.u[1] + dz * f.u[2] + h,
      dx * f.v[0] + dy * f.v[1] + dz * f.v[2] + h,
    ];
  };

  // Der Pfad als „Schlange“: Linien je Fläche. Segmente über eine Würfelkante
  // werden an der Flächenkante abgeschnitten und auf der Nachbarfläche weitergeführt.
  const bandLines = useMemo(() => {
    const out: { x1: number; y1: number; x2: number; y2: number }[][] = [[], [], [], [], [], []];
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      const fa = Math.floor(a / faceCells);
      const fb = Math.floor(b / faceCells);
      const faces = fa === fb ? [fa] : [fa, fb];
      for (const face of faces) {
        const [x1, y1] = localPoint(a, face);
        const [x2, y2] = localPoint(b, face);
        out[face].push({ x1, y1, x2, y2 });
      }
    }
    return out;
  }, [faceCells, n, path, positions]);

  // Nur Flächen, die zum Betrachter zeigen, nehmen Klicks an. Sonst fängt die
  // Rückseite des Würfels Klicks ab, die eigentlich auf der Vorderseite landen.
  const FACE_NORMALS = [
    [0, 0, 1],
    [0, 0, -1],
    [1, 0, 0],
    [-1, 0, 0],
    [0, -1, 0],
    [0, 1, 0],
  ];
  const faceFacing = (face: number) => {
    const t = (tilt * Math.PI) / 180;
    const s = (spin * Math.PI) / 180;
    const [x, y, z] = FACE_NORMALS[face];
    const z1 = -x * Math.sin(s) + z * Math.cos(s);
    const z2 = y * Math.sin(t) + z1 * Math.cos(t);
    return z2 > 0.02;
  };

  const cellClass = (cell: number) => {
    if (win || path.includes(cell)) return '';
    const clue = board.clueValues[cell] ?? 0;
    if (filled === 0) return clue === 1 ? 'can-go' : '';
    if (clueCount > 0 && seen >= clueCount) return '';
    if (!board.nbrs[last]?.includes(cell)) return '';
    return clue === 0 || clue === nextClue ? 'can-go' : '';
  };

  // Auf einer Kachel ziehen zeichnet den Pfad. Neben dem Würfel ziehen dreht ihn.
  const onDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (win) return;
    const element = event.target as HTMLElement;
    const target = element.closest('.cube-cell') as HTMLElement | null;
    // Knöpfe im Sieg-Fenster gehören nicht zum Würfel.
    if (!target && element.closest('.win')) return;
    const cell = target?.dataset.cell ? Number(target.dataset.cell) : null;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* Zeiger war nicht erfassbar */
    }
    if (cell !== null) {
      drag.current = {
        mode: 'draw',
        x: event.clientX,
        y: event.clientY,
        spin,
        tilt,
        lastCell: cell,
      };
      // Die letzte Kachel bleibt stehen: Von ihr aus zieht man weiter.
      // Frühere Kacheln kürzen den Pfad wie im klassischen Modus.
      if (cell !== path[path.length - 1]) onPlace(cell);
      return;
    }
    drag.current = {
      mode: 'turn',
      x: event.clientX,
      y: event.clientY,
      spin,
      tilt,
      lastCell: -1,
    };
  };

  const onMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;

    if (start.mode === 'draw') {
      const under = document.elementFromPoint(event.clientX, event.clientY) as HTMLElement | null;
      const cellEl = under?.closest('.cube-cell') as HTMLElement | null;
      if (!cellEl?.dataset.cell) return;
      const cell = Number(cellEl.dataset.cell);
      if (cell === start.lastCell) return;
      start.lastCell = cell;
      onPlace(cell);
      return;
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    setSpin(start.spin + dx * 0.5);
    setTilt(Math.max(-80, Math.min(80, start.tilt - dy * 0.5)));
  };

  const onUp = () => {
    drag.current = null;
  };

  // Joystick: der Knopf dreht den Würfel, solange er ausgelenkt ist.
  const tick = () => {
    if (!joyActive.current) return;
    const v = joyVec.current;
    if (Math.abs(v.x) > 0.04) setSpin((value) => value + v.x * 2.4);
    if (Math.abs(v.y) > 0.04) {
      setTilt((value) => Math.max(-80, Math.min(80, value - v.y * 2.4)));
    }
    raf.current = window.requestAnimationFrame(tick);
  };

  const onJoyMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const radius = box.width / 2;
    const max = radius * 0.62;
    let dx = event.clientX - (box.x + radius);
    let dy = event.clientY - (box.y + radius);
    const len = Math.hypot(dx, dy);
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    joyVec.current = { x: dx / max, y: dy / max };
    setKnob({ x: dx, y: dy });
  };

  const onJoyDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* Zeiger war nicht erfassbar */
    }
    joyActive.current = true;
    onJoyMove(event);
    if (raf.current === null) tick();
  };

  const onJoyUp = () => {
    joyActive.current = false;
    joyVec.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    if (raf.current !== null) {
      window.cancelAnimationFrame(raf.current);
      raf.current = null;
    }
  };

  useEffect(
    () => () => {
      if (raf.current !== null) window.cancelAnimationFrame(raf.current);
    },
    [],
  );

  const faceBarriers = (face: number) => {
    const out: [number, number][] = [];
    for (const entry of barriers) {
      if (Math.floor(entry[0] / faceCells) !== face) continue;
      if (Math.floor(entry[1] / faceCells) !== face) continue;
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
              <div
                key={face}
                className={`cube-face face-${faceClass}`}
                style={{ pointerEvents: faceFacing(face) ? 'auto' : 'none' }}
              >
                {bandLines[face].length > 0 && (
                  <svg
                    className="cube-band"
                    viewBox={`0 0 ${n} ${n}`}
                    aria-hidden="true"
                    focusable="false"
                  >
                    {bandLines[face].map((line, index) => (
                      <line
                        key={index}
                        x1={line.x1}
                        y1={line.y1}
                        x2={line.x2}
                        y2={line.y2}
                      />
                    ))}
                  </svg>
                )}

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
                    const isHint = hints.includes(cell);
                    return (
                      <button
                        key={cell}
                        type="button"
                        data-cell={cell}
                        className={[
                          'cube-cell',
                          clue > 0 ? 'clue' : '',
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
        <div
          className="joystick"
          role="presentation"
          aria-label={copy.turnCube}
          title={copy.turnCube}
          onPointerDown={onJoyDown}
          onPointerMove={(event) => {
            if (joyActive.current) onJoyMove(event);
          }}
          onPointerUp={onJoyUp}
          onPointerCancel={onJoyUp}
        >
          <span className="joystick-ring" aria-hidden="true" />
          <span
            className="joystick-knob"
            aria-hidden="true"
            style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
          />
        </div>
      </div>
    </div>
  );
}
