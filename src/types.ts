export interface MatchScore {
  ft?: [number, number]; // full time
  ht?: [number, number]; // half time
  et?: [number, number]; // after extra time (knockouts)
  p?: [number, number]; // penalty shootout (knockouts)
}

export interface Goal {
  name: string;
  minute?: string;
  penalty?: boolean;
  owngoal?: boolean;
}

export interface Match {
  round: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "13:00 UTC-6"
  team1: string;
  team2: string;
  group?: string; // e.g. "Group A"
  ground: string; // venue
  score?: MatchScore; // present once the match has been played
  goals1?: Goal[]; // team1 scorers
  goals2?: Goal[]; // team2 scorers
}

export interface WorldCupData {
  name: string;
  matches: Match[];
}

export type Lang = 'en-US' | 'pt-BR';
