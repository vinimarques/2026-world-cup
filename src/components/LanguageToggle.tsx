import { useLanguage } from '../i18n/LanguageContext';

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="lang-toggle">
      <button
        type="button"
        className={`lang-toggle__btn${lang === 'en-US' ? ' is-active' : ''}`}
        aria-pressed={lang === 'en-US'}
        onClick={() => setLang('en-US')}
      >
        EN
      </button>
      <span className="lang-toggle__sep" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        className={`lang-toggle__btn${lang === 'pt-BR' ? ' is-active' : ''}`}
        aria-pressed={lang === 'pt-BR'}
        onClick={() => setLang('pt-BR')}
      >
        PT
      </button>
    </div>
  );
}
