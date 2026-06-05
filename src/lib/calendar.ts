import type { Match } from '../types';

const DURATION_MS = 2 * 60 * 60 * 1000; // matches run ~2h including stoppages/buildup

type TFn = (key: string, vars?: Record<string, string | number>) => string;

export interface CalendarEvent {
  match: Match;
  start: Date;
  teamA: string; // already resolved + localized
  teamB: string;
  stageLabel: string; // localized round/group
}

/** Format a Date as a UTC iCal timestamp: 20260611T190000Z */
function toUtcStamp(d: Date): string {
  return d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

/**
 * Build a Google Calendar "template" URL that opens a pre-filled event.
 * Note: Google's template URL has no parameter for a custom reminder, so the
 * 1-hour reminder is delivered by the .ics download instead (see buildIcs).
 */
export function buildGoogleCalendarUrl(ev: CalendarEvent, t: TFn): string {
  const end = new Date(ev.start.getTime() + DURATION_MS);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: t('cal.title', { a: ev.teamA, b: ev.teamB }),
    dates: `${toUtcStamp(ev.start)}/${toUtcStamp(end)}`,
    details: t('cal.details', { stage: ev.stageLabel, venue: ev.match.ground }),
    location: ev.match.ground,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Escape text for an iCalendar property value (RFC 5545). */
function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Build an iCalendar (.ics) document for the match, including a VALARM that
 * fires 1 hour before kickoff. This is what guarantees the reminder.
 */
export function buildIcs(ev: CalendarEvent, t: TFn): string {
  const end = new Date(ev.start.getTime() + DURATION_MS);
  const uid = `wc2026-${ev.match.date}-${ev.match.team1}-${ev.match.team2}@worldcup`.replace(
    /\s+/g,
    '',
  );
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//World Cup 2026//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toUtcStamp(new Date())}`,
    `DTSTART:${toUtcStamp(ev.start)}`,
    `DTEND:${toUtcStamp(end)}`,
    `SUMMARY:${escapeIcs(t('cal.title', { a: ev.teamA, b: ev.teamB }))}`,
    `LOCATION:${escapeIcs(ev.match.ground)}`,
    `DESCRIPTION:${escapeIcs(t('cal.details', { stage: ev.stageLabel, venue: ev.match.ground }))}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(t('cal.title', { a: ev.teamA, b: ev.teamB }))}`,
    'TRIGGER:-PT1H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

/** Trigger a client-side download of the given .ics content. */
export function downloadIcs(filename: string, ics: string): void {
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.replace(/[^\w.-]+/g, '_');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
