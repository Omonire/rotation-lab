"use client";

import { useState } from "react";
import CourtBoard from "@/components/CourtBoard";

function signed(value: number, places = 1): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(places)}`;
}

type LineupLite = {
  players: { id: number; name: string }[];
  poss: number;
  minutes: number;
  games: number;
  net_raw: number;
  net_adj: number;
  off: number;
  def: number;
  lo: number;
  hi: number;
};

export default function TeamLineups({
  teamCode,
  teamName,
  lineups,
}: {
  teamCode: string;
  teamName: string;
  lineups: LineupLite[];
}) {
  const [index, setIndex] = useState(0);
  const selected = lineups[index] ?? lineups[0];
  if (!selected) return null;

  return (
    <div className="board-layout">
      <div className="board-stage">
        <div className="board-stage-head">
          <div>
            <div className="page-eyebrow">Court board</div>
            <h3 className="board-title">{teamName}</h3>
          </div>
          <span className="status-chip">5 on the floor</span>
        </div>
        <CourtBoard teamCode={teamCode} players={selected.players} />
        <div className="board-meta">
          <div>
            <span>Raw net / 100</span>
            <strong className={selected.net_raw >= 0 ? "metric-positive" : "metric-negative"}>
              {signed(selected.net_raw)}
            </strong>
          </div>
          <div>
            <span>Adjusted net</span>
            <strong className={selected.net_adj >= 0 ? "metric-positive" : "metric-negative"}>
              {signed(selected.net_adj)}
            </strong>
          </div>
          <div>
            <span>Minutes</span>
            <strong>{selected.minutes.toFixed(0)}</strong>
          </div>
          <div>
            <span>Possessions</span>
            <strong>{selected.poss.toFixed(0)}</strong>
          </div>
          <div>
            <span>90% band</span>
            <strong>
              {signed(selected.lo)} to {signed(selected.hi)}
            </strong>
          </div>
        </div>
        <p className="board-note">
          Numbers on the jerseys are roster numbers assigned for display. The dataset has no
          jersey-number field. Positions are the five slots on the board.
        </p>
      </div>

      <div className="board-picker">
        <div className="board-picker-head">
          <div>
            <h3>Choose a five</h3>
            <p>Tap a unit to see it on the court. Sorted by minutes played together.</p>
          </div>
          <span className="tag">{lineups.length} units</span>
        </div>
        <div className="board-picker-list" role="listbox" aria-label="Lineups">
          {lineups.map((l, i) => (
            <button
              type="button"
              key={i}
              role="option"
              aria-selected={i === index}
              className={`pick-row${i === index ? " is-active" : ""}`}
              onClick={() => setIndex(i)}
            >
              <span className="pick-num">{i + 1}</span>
              <span className="pick-body">
                <span className="pick-names">
                  {l.players.map((p) => p.name.split(" ").slice(-1)[0]).join(" · ")}
                </span>
                <span className="pick-sub">
                  {l.minutes.toFixed(0)} min · {l.poss.toFixed(0)} poss · {l.games} games
                </span>
              </span>
              <span
                className={`pick-net ${l.net_raw >= 0 ? "metric-positive" : "metric-negative"}`}
              >
                {signed(l.net_raw)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
