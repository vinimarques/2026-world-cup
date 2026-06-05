import { useLanguage } from '../i18n/LanguageContext';
import { buildGoogleCalendarUrl, buildIcs, type CalendarEvent, downloadIcs } from '../lib/calendar';
import { formatKickoff, kickoffOf } from '../lib/datetime';
import { resolveGroupLabel, resolveRoundLabel, resolveTeamLabel } from '../lib/teams';
import type { Match } from '../types';

const GCAL_ICON = (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none">
    <rect x="3" y="4" width="18" height="17" stroke="currentColor" strokeWidth="1.6" />
    <path d="M3 9h18M8 2v4M16 2v4" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

const DOWNLOAD_ICON = (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none">
    <path
      d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
    />
  </svg>
);

export function MatchCard({ match }: { match: Match }) {
  const { lang, t } = useLanguage();

  const start = kickoffOf(match);
  const { time } = formatKickoff(start, lang);
  const teamA = resolveTeamLabel(match.team1, lang, t);
  const teamB = resolveTeamLabel(match.team2, lang, t);
  const roundLabel = resolveRoundLabel(match.round, t);
  const groupLabel = resolveGroupLabel(match.group, t);
  const chip = groupLabel ?? roundLabel;

  const event: CalendarEvent = {
    match,
    start,
    teamA,
    teamB,
    stageLabel: groupLabel ? `${groupLabel} · ${roundLabel}` : roundLabel,
  };

  const handleIcs = () => {
    const ics = buildIcs(event, t);
    downloadIcs(`${teamA}-${teamB}-wc2026.ics`, ics);
  };

  return (
    <article className="match-card">
      <div className="match-card__top">
        <span className="match-card__chip">{chip}</span>
        <span className="match-card__time">{time}</span>
      </div>

      <div className="match-card__teams">
        <span className="match-card__team">{teamA}</span>
        <span className="match-card__vs">{t('match.vs')}</span>
        <span className="match-card__team">{teamB}</span>
      </div>

      <div className="match-card__venue">{match.ground}</div>

      <div className="match-card__actions">
        <a
          className="btn btn--primary"
          href={buildGoogleCalendarUrl(event, t)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {GCAL_ICON}
          <span>{t('match.save_gcal')}</span>
        </a>
        <button type="button" className="btn btn--ghost" onClick={handleIcs}>
          {DOWNLOAD_ICON}
          <span>{t('match.download_ics')}</span>
        </button>
      </div>
    </article>
  );
}
