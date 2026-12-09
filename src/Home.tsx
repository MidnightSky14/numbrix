import { useState } from 'react';
import { LANGS, type Copy, type Lang } from './i18n';
import type { GameMode } from './levels';

type Props = {
  copy: Copy;
  lang: Lang;
  onLang: (lang: Lang) => void;
  onPlay: (mode: GameMode) => void;
};

export default function Home({ copy, lang, onLang, onPlay }: Props) {
  const [selected, setSelected] = useState<GameMode>('grid');

  return (
    <div className="home">
      <div className="home-glow home-glow-a" aria-hidden="true" />
      <div className="home-glow home-glow-b" aria-hidden="true" />

      <div className="home-inner">
        <p className="home-kicker">{copy.kicker}</p>

        <h1 className="home-title">
          {copy.headlineA && <span>{copy.headlineA} </span>}
          <em>{copy.headlineB}</em>
        </h1>

        <p className="home-tagline">{copy.tagline}</p>

        <div className="home-symbols" aria-hidden="true">
          <span>◆</span>
          <span>◆</span>
          <span>◆</span>
          <span>◆</span>
        </div>

        <div className="home-modes">
          <button
            type="button"
            className={`mode-card${selected === 'grid' ? ' primary' : ''}`}
            onClick={() => setSelected('grid')}
            aria-pressed={selected === 'grid'}
          >
            <span className="mode-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
              </svg>
            </span>
            <span className="mode-title">{copy.modeGrid}</span>
            <span className="mode-desc">{copy.modeGridDesc}</span>
          </button>

          <button
            type="button"
            className={`mode-card${selected === 'cube' ? ' primary' : ''}`}
            onClick={() => setSelected('cube')}
            aria-pressed={selected === 'cube'}
          >
            <span className="mode-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 2 21 7v10l-9 5-9-5V7z" />
                <path d="M3 7l9 5 9-5M12 12v10" />
              </svg>
            </span>
            <span className="mode-title">{copy.modeCube}</span>
            <span className="mode-desc">{copy.modeCubeDesc}</span>
          </button>
        </div>

        <button type="button" className="home-cta" onClick={() => onPlay(selected)}>
          {copy.startGame}
        </button>

        <p className="home-note">{copy.ctaNote}</p>

        <div className="home-lang">
          <span className="home-label">{copy.languageLabel}</span>
          <div className="lang-pills">
            {LANGS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`lang-pill${item.id === lang ? ' active' : ''}`}
                onClick={() => onLang(item.id)}
                aria-pressed={item.id === lang}
                lang={item.id}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
