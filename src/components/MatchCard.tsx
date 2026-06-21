import { useLanguage } from '../i18n/LanguageContext';
import { buildGoogleCalendarUrl, buildIcs, type CalendarEvent, downloadIcs } from '../lib/calendar';
import { formatKickoff, kickoffOf } from '../lib/datetime';
import { finalScore, hasResult, penaltyNote } from '../lib/result';
import { resolveGroupLabel, resolveRoundLabel, resolveTeamLabel } from '../lib/teams';
import type { Goal, Match } from '../types';

type TFn = (key: string, vars?: Record<string, string | number>) => string;

/** "Quiñones 9', Jiménez 67' (pen.)" — comma-separated scorers for one team. */
function scorerLine(goals: Goal[] | undefined, t: TFn): string | null {
  if (!goals || goals.length === 0) return null;
  return goals
    .map((g) => {
      const min = g.minute ? `${g.minute}'` : '';
      const tag = g.owngoal ? ` ${t('match.og')}` : g.penalty ? ` ${t('match.pen')}` : '';
      return `${g.name} ${min}${tag}`.trim();
    })
    .join(', ');
}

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

  const finished = hasResult(match);
  const [scoreA, scoreB] = finalScore(match);
  const pens = penaltyNote(match, t);
  const scorersA = scorerLine(match.goals1, t);
  const scorersB = scorerLine(match.goals2, t);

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

      {finished ? (
        <div className="match-card__teams">
          <div className="match-card__team-row">
            <span className="match-card__team">{teamA}</span>
            <span className="match-card__goals">{scoreA}</span>
          </div>
          {scorersA && <div className="match-card__scorers">{scorersA}</div>}
          <div className="match-card__team-row">
            <span className="match-card__team">{teamB}</span>
            <span className="match-card__goals">{scoreB}</span>
          </div>
          {scorersB && <div className="match-card__scorers">{scorersB}</div>}
          {pens && <div className="match-card__pens">{pens}</div>}
        </div>
      ) : (
        <div className="match-card__teams">
          <span className="match-card__team">{teamA}</span>
          <span className="match-card__vs">{t('match.vs')}</span>
          <span className="match-card__team">{teamB}</span>
        </div>
      )}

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
