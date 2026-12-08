import { LANGS, type Copy, type Lang } from './i18n';

type Props = {
  copy: Copy;
  lang: Lang;
  onLang: (lang: Lang) => void;
  onPlay: () => void;
};

export default function Home({ copy, lang, onLang, onPlay }: Props) {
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

        <button type="button" className="home-cta" onClick={onPlay}>
          {copy.cta}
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
