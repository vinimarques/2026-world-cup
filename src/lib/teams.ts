import { COUNTRY_PT } from '../i18n/translations';
import type { Lang } from '../types';

type TFn = (key: string, vars?: Record<string, string | number>) => string;

/**
 * Resolve a team field into a human-readable, localized label.
 * - Real nations: pass through (pt-BR translated where available).
 * - "1A"/"2B": group winner / runner-up.
 * - "3A/B/C/D/F": best third-placed team from a set of groups.
 * - "W101" / "L101": winner / loser of a given match number.
 */
export function resolveTeamLabel(code: string, lang: Lang, t: TFn): string {
  // Group position: 1A, 2L, ...
  const pos = code.match(/^([123])([A-L])$/);
  if (pos) {
    const [, rank, group] = pos;
    return t(`ph.pos${rank}`, { g: group });
  }

  // Best third-placed: 3A/B/C/D/F
  const third = code.match(/^3([A-L](?:\/[A-L])+)$/);
  if (third) {
    return t('ph.pos3', { g: third[1] });
  }

  // Winner / loser of a match number: W101, L102
  const wl = code.match(/^([WL])(\d{2,3})$/);
  if (wl) {
    const [, kind, num] = wl;
    return t(kind === 'W' ? 'ph.winner_match' : 'ph.loser_match', { n: num });
  }

  // Real nation.
  if (lang === 'pt-BR') return COUNTRY_PT[code] ?? code;
  return code;
}

/** Localize the round/stage label coming from the data feed. */
export function resolveRoundLabel(round: string, t: TFn): string {
  const md = round.match(/^Matchday (\d+)$/i);
  if (md) return t('round.matchday', { n: md[1] });

  switch (round) {
    case 'Round of 32':
      return t('round.r32');
    case 'Round of 16':
      return t('round.r16');
    case 'Quarter-final':
      return t('round.qf');
    case 'Semi-final':
      return t('round.sf');
    case 'Match for third place':
      return t('round.third');
    case 'Final':
      return t('round.final');
    default:
      return round;
  }
}

/** Localize a "Group A" label. */
export function resolveGroupLabel(group: string | undefined, t: TFn): string | null {
  if (!group) return null;
  const g = group.match(/Group ([A-L])/i);
  return g ? t('group.label', { g: g[1].toUpperCase() }) : group;
}

export function isKnockout(round: string): boolean {
  return !/^Matchday/i.test(round);
}

export function groupLetterOf(group: string | undefined): string | null {
  const g = group?.match(/Group ([A-L])/i);
  return g ? g[1].toUpperCase() : null;
}
