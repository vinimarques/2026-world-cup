import { useMemo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { formatDateHeading, kickoffOf, localDateKey } from '../lib/datetime';
import type { Match } from '../types';
import { MatchCard } from './MatchCard';

interface DateGroup {
  key: string;
  heading: string;
  matches: Match[];
}

export function MatchList({ matches }: { matches: Match[] }) {
  const { lang, t } = useLanguage();

  const groups = useMemo<DateGroup[]>(() => {
    const buckets = new Map<string, { date: Date; matches: Match[] }>();
    for (const m of matches) {
      const start = kickoffOf(m);
      const key = localDateKey(start);
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { date: start, matches: [] };
        buckets.set(key, bucket);
      }
      bucket.matches.push(m);
    }
    return [...buckets.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, { date, matches: dayMatches }]) => ({
        key,
        heading: formatDateHeading(date, lang),
        matches: dayMatches.sort((a, b) => kickoffOf(a).getTime() - kickoffOf(b).getTime()),
      }));
  }, [matches, lang]);

  if (groups.length === 0) {
    return <p className="empty-state">{t('filter.no_results')}</p>;
  }

  return (
    <div className="match-list">
      {groups.map((group) => (
        <section key={group.key} className="date-group">
          <h2 className="date-group__heading">{group.heading}</h2>
          <div className="date-group__grid">
            {group.matches.map((m) => (
              <MatchCard key={`${m.date}-${m.time}-${m.team1}-${m.team2}`} match={m} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
