import type { Match } from '../types';

type TFn = (key: string, vars?: Record<string, string | number>) => string;

/** A match has a result once the feed carries a full-time score. */
export function hasResult(m: Match): boolean {
  return Array.isArray(m.score?.ft);
}

/** Final tally to display — extra-time score takes precedence over full-time. */
export function finalScore(m: Match): [number, number] {
  return m.score?.et ?? m.score?.ft ?? [0, 0];
}

/** Localized "(4–2 pens)" note when the match was decided on penalties. */
export function penaltyNote(m: Match, t: TFn): string | null {
  const p = m.score?.p;
  if (!p) return null;
  return t('match.pens', { a: p[0], b: p[1] });
}
