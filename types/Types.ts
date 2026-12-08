// Mirrors labeling.drawio entities 1:1 (Match, Player, Match_player, Game, Rally, Shot)

export const MATCH_CATEGORIES = ["MS", "WS", "MD", "WD", "XD"] as const;
export type MatchCategory = (typeof MATCH_CATEGORIES)[number];

export const SIDES = ["A", "B"] as const;
export type Side = (typeof SIDES)[number];

export const SHOT_TYPES = [
  "serve",
  "clear",
  "drop",
  "smash",
  "drive",
  "net_shot",
  "kill",
  "lift",
  "push",
  "block",
] as const;
export type ShotType = (typeof SHOT_TYPES)[number];

export const STROKE_SIDES = ["forehand", "backhand", "unknown"] as const;
export type StrokeSide = (typeof STROKE_SIDES)[number];

export const DIRECTIONS = ["straight", "cross", "middle", "unknown"] as const;
export type Direction = (typeof DIRECTIONS)[number];

// 3 rows (front/mid/back) x 3 columns (left/center/right) on the opponent half
export const TARGET_ZONES = [
  "front_left",
  "front_center",
  "front_right",
  "mid_left",
  "mid_center",
  "mid_right",
  "back_left",
  "back_center",
  "back_right",
] as const;
export type TargetZone = (typeof TARGET_ZONES)[number];

export const SHOT_RESULTS = [
  "returned",
  "winner",
  "forced_error",
  "unforced_error",
  "fault",
  "unknown",
] as const;
export type ShotResult = (typeof SHOT_RESULTS)[number];

export interface Match {
  id: string;
  title: string;
  tournament: string;
  round: string;
  category: MatchCategory;
}

export interface Player {
  id: string;
  name: string;
  country: string;
}

export interface MatchPlayer {
  id: string;
  match_id: string;
  player_id: string;
  side: Side;
}

export interface Game {
  id: string;
  match_id: string;
  game_number: number;
}

export interface Rally {
  id: string;
  game_id: string;
  rally_number: number;
  score_before: string; // e.g. "0-0", "12-9"
}

export interface Shot {
  id: string;
  player_id: string;
  rally_id: string;
  shot_number: number;
  shot_type: ShotType;
  stroke_side: StrokeSide;
  // direction: Direction;
  target_zone: TargetZone;
  shot_result: ShotResult;
}

export interface LabelingDb {
  players: Player[];
  matches: Match[];
  matchPlayers: MatchPlayer[];
  games: Game[];
  rallies: Rally[];
  shots: Shot[];
}
