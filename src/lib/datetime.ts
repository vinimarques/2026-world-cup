import type { Lang, Match } from '../types';

/**
 * Parse a match date + offset-bearing time into an absolute instant.
 * Example: parseKickoff("2026-06-11", "13:00 UTC-6") -> Date for 2026-06-11T19:00:00Z
 */
export function parseKickoff(date: string, time: string): Date {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*UTC([+-]\d{1,2})(?::(\d{2}))?$/i);
  if (!match) {
    // Fallback: assume UTC if the offset is missing/unexpected.
    return new Date(`${date}T${time.slice(0, 5)}:00Z`);
  }
  const [, hh, mm, offHours, offMins] = match;
  const sign = offHours.startsWith('-') ? '-' : '+';
  const oh = String(Math.abs(parseInt(offHours, 10))).padStart(2, '0');
  const om = (offMins ?? '00').padStart(2, '0');
  return new Date(`${date}T${hh.padStart(2, '0')}:${mm}:00${sign}${oh}:${om}`);
}

export function kickoffOf(m: Match): Date {
  return parseKickoff(m.date, m.time);
}

/** Localized date + time in the user's local timezone. */
export function formatKickoff(d: Date, lang: Lang): { date: string; time: string } {
  return {
    date: new Intl.DateTimeFormat(lang, {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d),
    time: new Intl.DateTimeFormat(lang, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(d),
  };
}

/** Stable YYYY-MM-DD key in the user's local timezone, for grouping. */
export function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Long localized heading for a date group, e.g. "Thursday, 11 June 2026". */
export function formatDateHeading(d: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}
