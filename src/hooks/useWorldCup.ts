import { useEffect, useState } from 'react';
import { fallbackData, fetchWorldCup } from '../lib/data';
import type { Match } from '../types';

export type DataStatus = 'loading' | 'live' | 'fallback';

interface WorldCupState {
  matches: Match[];
  status: DataStatus;
}

/**
 * Loads the schedule from the live openfootball feed on mount.
 * If the request fails (offline / upstream down), it falls back to the
 * bundled snapshot so the app stays usable.
 */
export function useWorldCup(): WorldCupState {
  const [matches, setMatches] = useState<Match[]>([]);
  const [status, setStatus] = useState<DataStatus>('loading');

  useEffect(() => {
    const controller = new AbortController();

    fetchWorldCup(controller.signal)
      .then((data) => {
        setMatches(data.matches);
        setStatus('live');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Falling back to bundled World Cup data:', err);
        setMatches(fallbackData.matches);
        setStatus('fallback');
      });

    return () => controller.abort();
  }, []);

  return { matches, status };
}
