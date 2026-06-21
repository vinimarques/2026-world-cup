import { useMemo, useState } from 'react';
import { FilterBar, type FilterMode } from './components/FilterBar';
import { Header } from './components/Header';
import { MatchList } from './components/MatchList';
import { PastMatches } from './components/PastMatches';
import { useWorldCup } from './hooks/useWorldCup';
import { useLanguage } from './i18n/LanguageContext';
import { kickoffOf } from './lib/datetime';
import { groupLetterOf, isKnockout, resolveTeamLabel } from './lib/teams';
import type { Match } from './types';

export function App() {
  const { lang, t } = useLanguage();
  const { matches, status } = useWorldCup();
  const [mode, setMode] = useState<FilterMode>('all');
  const [group, setGroup] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const groupLetters = useMemo(
    () =>
      [...new Set(matches.map((m) => groupLetterOf(m.group)))]
        .filter((g): g is string => g !== null)
        .sort(),
    [matches],
  );

  const filtered = useMemo<Match[]>(() => {
    const q = query.trim().toLowerCase();
    return matches.filter((m) => {
      if (mode === 'groups') {
        if (!m.group) return false;
        if (group && groupLetterOf(m.group) !== group) return false;
      }
      if (mode === 'knockout' && !isKnockout(m.round)) return false;

      if (q) {
        const haystack = [
          resolveTeamLabel(m.team1, lang, t),
          resolveTeamLabel(m.team2, lang, t),
          m.team1,
          m.team2,
          m.ground,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [matches, mode, group, query, lang, t]);

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const upcoming: Match[] = [];
    const past: Match[] = [];
    for (const m of filtered) {
      (kickoffOf(m).getTime() < now ? past : upcoming).push(m);
    }
    return { upcoming, past };
  }, [filtered]);

  return (
    <div className="app">
      <Header />
      <main className="app__main">
        {status === 'loading' ? (
          <p className="empty-state">{t('state.loading')}</p>
        ) : (
          <>
            {status === 'fallback' && <p className="data-notice">{t('state.fallback')}</p>}
            <FilterBar
              mode={mode}
              onModeChange={setMode}
              group={group}
              onGroupChange={setGroup}
              query={query}
              onQueryChange={setQuery}
              groupLetters={groupLetters}
            />
            <p className="local-note">{t('match.local_note')}</p>
            <MatchList matches={upcoming} />
            {past.length > 0 && <PastMatches matches={past} />}
          </>
        )}
      </main>
      <footer className="app__footer">
        <p>{t('footer.source')}</p>
        <p className="app__footer-note">{t('footer.reminder')}</p>
      </footer>
    </div>
  );
}
