import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Game from './Game';
import Home from './Home';
import { LANGS, STRINGS, type Lang } from './i18n';
import { LEVELS, type GameLevel } from './levels';
import { generateLevel, randomLevelSpec } from './game/generator.js';

const LANG_KEY = 'numbrix.lang.v1';
const SOLVED_KEY = 'numbrix.solved.v1';

function loadLang(): Lang {
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored && LANGS.some((item) => item.id === stored)) return stored as Lang;
  } catch {
    /* Speicher nicht verfügbar */
  }
  return 'de';
}

function loadSolved(): string[] {
  try {
    const raw = window.localStorage.getItem(SOLVED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string' && value.startsWith('s'))
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(loadLang);
  const [screen, setScreen] = useState<'home' | 'game'>('home');
  const [levelIndex, setLevelIndex] = useState(0);
  const [botLevel, setBotLevel] = useState<GameLevel | null>(null);
  const [botCount, setBotCount] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [solved, setSolved] = useState<string[]>(loadSolved);
  const botSeq = useRef(0);

  const copy = STRINGS[lang];
  const staticLevels = useMemo<GameLevel[]>(
    () => LEVELS.map((level, index) => ({ ...level, id: `s${index}` })),
    [],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* Speicher nicht verfügbar */
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SOLVED_KEY, JSON.stringify(solved));
    } catch {
      /* Speicher nicht verfügbar */
    }
  }, [solved]);

  const markSolved = useCallback((id: string) => {
    setSolved((previous) => (previous.includes(id) ? previous : [...previous, id]));
  }, []);

  // Der Bot baut im Hintergrund ein neues, garantiert lösbares Feld.
  const createBotLevel = useCallback(() => {
    setGenerating(true);
    window.setTimeout(() => {
      const spec = randomLevelSpec(Math.random);
      let level = generateLevel(spec, Math.random, 80);
      let fallback = 0;
      while (!level && fallback < 4) {
        level = generateLevel({ rows: 6, cols: 6, barriers: 3, clues: 10 }, Math.random, 80);
        fallback += 1;
      }
      if (level) {
        botSeq.current += 1;
        setBotLevel({ ...level, id: `b${botSeq.current}` });
        setBotCount((count) => count + 1);
      }
      setGenerating(false);
    }, 40);
  }, []);

  const isBot = botLevel !== null;
  const currentLevel = botLevel ?? staticLevels[levelIndex];

  const selectLevel = useCallback((index: number) => {
    setBotLevel(null);
    setLevelIndex(index);
  }, []);

  const nextLevel = useCallback(() => {
    if (isBot) {
      createBotLevel();
      return;
    }
    setLevelIndex((index) => (index + 1) % staticLevels.length);
  }, [createBotLevel, isBot, staticLevels.length]);

  if (screen === 'home') {
    return <Home copy={copy} lang={lang} onLang={setLang} onPlay={() => setScreen('game')} />;
  }

  return (
    <Game
      copy={copy}
      level={currentLevel}
      levelLabel={
        isBot
          ? `${copy.botLevel} ${botCount}`
          : `${copy.level} ${levelIndex + 1} / ${staticLevels.length}`
      }
      levels={staticLevels}
      activeIndex={isBot ? null : levelIndex}
      isBot={isBot}
      solved={solved}
      onSolved={markSolved}
      onSelect={selectLevel}
      onBot={createBotLevel}
      onNext={nextLevel}
      generating={generating}
      onExit={() => setScreen('home')}
    />
  );
}
