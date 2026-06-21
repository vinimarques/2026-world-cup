import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { Match } from '../types';
import { MatchList } from './MatchList';

/** Collapsible section holding matches whose kickoff has already passed. */
export function PastMatches({ matches }: { matches: Match[] }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  // Expand when navigated to via the top-bar "#past-matches" link.
  useEffect(() => {
    const openIfTargeted = () => {
      if (window.location.hash === '#past-matches') setOpen(true);
    };
    openIfTargeted();
    window.addEventListener('hashchange', openIfTargeted);
    return () => window.removeEventListener('hashchange', openIfTargeted);
  }, []);

  return (
    <section className="past-matches" id="past-matches">
      <button
        type="button"
        className="past-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="past-toggle__caret" aria-hidden="true">
          ▸
        </span>
        {t('past.toggle', { n: matches.length })}
      </button>
      {open && <MatchList matches={matches} />}
    </section>
  );
}
