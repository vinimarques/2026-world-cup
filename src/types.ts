export interface Match {
  round: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "13:00 UTC-6"
  team1: string;
  team2: string;
  group?: string; // e.g. "Group A"
  ground: string; // venue
}

export interface WorldCupData {
  name: string;
  matches: Match[];
}

export type Lang = 'en-US' | 'pt-BR';
