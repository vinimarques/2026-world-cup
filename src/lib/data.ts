import fallback from '../data/worldcup2026.json';
import type { WorldCupData } from '../types';

/** Live source of truth — the openfootball feed, kept current upstream. */
export const REMOTE_URL =
  'https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026/worldcup.json';

/** Bundled snapshot used only if the live fetch fails (offline / upstream down). */
export const fallbackData = fallback as WorldCupData;

function isWorldCupData(value: unknown): value is WorldCupData {
  return (
    typeof value === 'object' && value !== null && Array.isArray((value as WorldCupData).matches)
  );
}

/** Fetch the latest schedule from the openfootball feed. */
export async function fetchWorldCup(signal?: AbortSignal): Promise<WorldCupData> {
  const res = await fetch(REMOTE_URL, { signal, cache: 'no-cache' });
  if (!res.ok) throw new Error(`Request failed: HTTP ${res.status}`);
  const json: unknown = await res.json();
  if (!isWorldCupData(json)) throw new Error('Unexpected data shape from feed');
  return json;
}
