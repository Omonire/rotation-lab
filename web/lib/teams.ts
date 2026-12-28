// Team colors and lineup-board helpers shared by server and client components.

export type TeamPalette = { primary: string; secondary: string };

export const TEAM_COLORS: Record<string, TeamPalette> = {
  ATL: { primary: "#E03A3E", secondary: "#FDB927" },
  BKN: { primary: "#1c1c1c", secondary: "#ffffff" },
  BOS: { primary: "#007A33", secondary: "#ffffff" },
  CHA: { primary: "#00788C", secondary: "#F9A01B" },
  CHI: { primary: "#CE1141", secondary: "#ffffff" },
  CLE: { primary: "#860038", secondary: "#FDBB30" },
  DAL: { primary: "#00538C", secondary: "#B8C4CA" },
  DEN: { primary: "#0E2240", secondary: "#FEC524" },
  DET: { primary: "#C8102E", secondary: "#1D42BA" },
  GSW: { primary: "#1D428A", secondary: "#FFC72C" },
  HOU: { primary: "#CE1141", secondary: "#C4CED4" },
  IND: { primary: "#002D62", secondary: "#FDBB30" },
  LAC: { primary: "#C8102E", secondary: "#1D428A" },
  LAL: { primary: "#552583", secondary: "#FDB927" },
  MEM: { primary: "#5D76A9", secondary: "#12173F" },
  MIA: { primary: "#98002E", secondary: "#F9A01B" },
  MIL: { primary: "#00471B", secondary: "#EEE1C6" },
  MIN: { primary: "#0C2340", secondary: "#9EA2A2" },
  NOP: { primary: "#0C2340", secondary: "#C8102E" },
  NYK: { primary: "#006BB6", secondary: "#F58426" },
  OKC: { primary: "#007AC1", secondary: "#EF3B24" },
  ORL: { primary: "#0077C0", secondary: "#C4CED4" },
  PHI: { primary: "#006BB6", secondary: "#ED174C" },
  PHX: { primary: "#1D1160", secondary: "#E56020" },
  POR: { primary: "#E03A3E", secondary: "#ffffff" },
  SAC: { primary: "#5A2D81", secondary: "#63727A" },
  SAS: { primary: "#2b2b2b", secondary: "#C4CED4" },
  TOR: { primary: "#CE1141", secondary: "#ffffff" },
  UTA: { primary: "#002B5C", secondary: "#F9A01B" },
  WAS: { primary: "#002B5C", secondary: "#E31837" },
};

export function teamColors(code: string): TeamPalette {
  return TEAM_COLORS[code.toUpperCase()] ?? { primary: "#334155", secondary: "#ff7a3d" };
}

/** Dark or light text color that stays readable on the jersey fill. */
export function jerseyInk(hex: string): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? "#10141b" : "#ffffff";
}

/**
 * Deterministic roster number for a player id.
 * The dataset has no jersey numbers, so the board assigns a stable one per player.
 */
export function jerseyNumber(id: number, seed = 0): number {
  return Math.abs((id * 7919 + seed * 131) % 100);
}

/** Unique jersey numbers for one five. */
export function jerseyNumbers(ids: number[]): number[] {
  const used = new Set<number>();
  return ids.map((id) => {
    let n = jerseyNumber(id);
    while (used.has(n)) n = (n + 1) % 100;
    used.add(n);
    return n;
  });
}

export type Slot = { pos: string; x: number; y: number };

/** Half-court spots for a five, from point guard to center. */
export const SLOTS: Slot[] = [
  { pos: "PG", x: 320, y: 492 },
  { pos: "SG", x: 108, y: 398 },
  { pos: "SF", x: 532, y: 398 },
  { pos: "PF", x: 152, y: 246 },
  { pos: "C", x: 474, y: 188 },
];

/** "S. Gilgeous-Alexander" to "Gilgeous-Alexander" */
export function lastName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return name;
  return parts.slice(1).join(" ");
}

export function shortName(name: string, max = 13): string {
  const last = lastName(name);
  return last.length > max ? last.slice(0, max - 1).trimEnd() + "…" : last;
}

export function initials(name: string): string {
  return name
    .replace(/[^A-Za-z.\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .replace(/\./g, "")
    .slice(0, 3)
    .toUpperCase();
}

export const POSITIONS = ["PG", "SG", "SF", "PF", "C"];
