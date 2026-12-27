import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "public", "data");

export type Player = {
  id: number;
  name: string;
  rapm: number;
  lo: number | null;
  hi: number | null;
  on_off: number | null;
  minutes: number;
};

export type Lineup = {
  players: { id: number; name: string }[];
  poss: number;
  minutes: number;
  games: number;
  net_raw: number;
  net_adj: number;
  off: number;
  def: number;
  shrink: number;
  se: number;
  lo: number;
  hi: number;
};

export type Fatigue = {
  b2b_effect: number;
  b2b_se: number;
  b2b_lo: number;
  b2b_hi: number;
  minutes_effect_per_10: number;
  minutes_se: number;
  player_games: number;
  players: number;
  rest_curve: { label: string; net: number; n: number }[];
};

export type Reliability = {
  lineups: number;
  r: number;
  sd: number;
  min_poss: number;
  median_poss: number;
};

export type Team = {
  team: string;
  name: string;
  conference: string;
  division: string;
  season: string;
  wins: number;
  losses: number;
  net: number;
  games: { date: string; win: boolean; points: number; allowed: number }[];
  lineups: Lineup[];
  players: Player[];
  fatigue: Fatigue;
  reliability: Reliability;
  min_poss: number;
  headline: string;
};

export type LeagueRow = {
  team: string;
  name: string;
  conference: string;
  wins: number;
  losses: number;
  net: number;
  best_lineup_net: number;
  headline: string;
};

export type League = {
  season: string;
  games: number;
  rows: number;
  stints: number;
  lineup_repairs: number;
  rapm_alpha: number;
  holdout: {
    train_games: number;
    test_games: number;
    correlation: number;
    r2: number;
    mean_abs_error: number;
    stints: number;
  };
  fatigue: Fatigue;
  reliability: Reliability;
  sigma: number;
  min_poss: number;
  teams: LeagueRow[];
};

function read<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf8")) as T;
}

export function getLeague(): League {
  return read<League>("league.json");
}

export function getTeam(code: string): Team {
  return read<Team>(path.join("teams", `${code}.json`));
}

export function teamCodes(): string[] {
  return getLeague().teams.map((t) => t.team);
}

export function signed(value: number, places = 1): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(places)}`;
}
