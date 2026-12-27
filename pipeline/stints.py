"""Rebuild the 10 players on the floor for every moment of every game.

The dump has no lineup field. `personIdsFilter` only names the players in one action,
so the lineup is rebuilt from the substitution rows:
  - "SUB out: X" removes X from the floor, "SUB in: Y" adds Y
  - the starters are the players who acted in period 1 before that team's first sub,
    plus any player subbed out who was never subbed in
Then the game is cut into stints: stretches where the same 10 players are on the floor.

Real play-by-play data has holes, so a few repair rules keep every lineup at exactly 5.
Every repair is counted and reported, so the cost is visible instead of hidden.
"""

from __future__ import annotations

import pandas as pd

from .load import clock_to_seconds


def _starters(team_rows: pd.DataFrame) -> tuple[set[int], int]:
    """Work out the 5 players who started the game for one team.

    Start with the players who acted in period 1 before the first substitution. Any
    player subbed out later, but never subbed in, must have been on the floor from the
    start. That fills in starters who did nothing before the first sub.
    """
    subs = team_rows[team_rows["actionType"] == "substitution"].sort_values("actionNumber")
    first_sub = subs["actionNumber"].min() if len(subs) else 10**9
    pre = team_rows[(team_rows["period"] == 1) & (team_rows["actionNumber"] < first_sub)]
    actors = pre.loc[pre["personId"] > 0, "personId"].value_counts()
    starters = set(actors.index[:5])
    repairs = max(0, len(actors.index) - 5)

    entered: set[int] = set()
    for row in subs.itertuples(index=False):
        pid = int(row.personId)
        if pid <= 0:
            continue
        desc = str(row.description)
        if desc.startswith("SUB in"):
            entered.add(pid)
        elif desc.startswith("SUB out") and pid not in entered and pid not in starters:
            if len(starters) < 5:
                starters.add(pid)
            else:
                repairs += 1
    return starters, repairs


def _home_team(game: pd.DataFrame) -> str:
    """Home team is the one whose summed points match scoreHome at the end."""
    last = game.iloc[-1]
    totals = game.groupby("teamTricode")["pointsTotal"].sum().to_dict()
    return min(totals, key=lambda t: abs(totals[t] - float(last.scoreHome)))


def build_stints(df: pd.DataFrame) -> pd.DataFrame:
    """Cut every game into stints. One row per stint, with both lineups."""
    rows: list[dict] = []
    repairs = 0

    for game_id, game in df.groupby("gameId", sort=False):
        game = game.sort_values("actionNumber")
        teams = sorted(game["teamTricode"].dropna().unique())
        if len(teams) != 2:
            continue
        team_a, team_b = teams
        home = _home_team(game)

        on_floor: dict[str, set[int]] = {}
        entered_at: dict[int, int] = {}
        for t in teams:
            rows_t = game[game["teamTricode"] == t]
            on_floor[t], r = _starters(rows_t)
            repairs += r
            if len(on_floor[t]) < 5:
                # Last resort: top up with the players who appear earliest for that team.
                seen = rows_t.loc[rows_t["personId"] > 0].drop_duplicates("personId")
                for pid in seen["personId"].tolist():
                    if len(on_floor[t]) >= 5:
                        break
                    if int(pid) not in on_floor[t]:
                        on_floor[t].add(int(pid))
                        repairs += 1
            entered_at.update({pid: 0 for pid in on_floor[t]})

        stint: dict | None = None
        last_clock = 0.0

        def open_stint(row, score_home: float, score_away: float) -> dict:
            return {
                "gameId": int(game_id),
                "teamA": team_a,
                "teamB": team_b,
                "home": home,
                "period": int(row.period),
                "startAction": int(row.actionNumber),
                "startHome": float(score_home),
                "startAway": float(score_away),
                "lineupA": frozenset(on_floor[team_a]),
                "lineupB": frozenset(on_floor[team_b]),
                "fgaA": 0, "ftaA": 0, "tovA": 0, "orebA": 0,
                "fgaB": 0, "ftaB": 0, "tovB": 0, "orebB": 0,
                "secA": 0.0, "secB": 0.0,
            }

        def close_stint(s: dict, score_home: float, score_away: float) -> None:
            done = dict(s)
            done["endHome"] = float(score_home)
            done["endAway"] = float(score_away)
            rows.append(done)

        current = (frozenset(on_floor[team_a]), frozenset(on_floor[team_b]))

        for row in game.itertuples(index=False):
            team = row.teamTricode
            if team not in teams:
                continue

            if stint is None:
                stint = open_stint(row, row.scoreHome, row.scoreAway)
                last_clock = clock_to_seconds(row.clock)

            if int(row.period) != stint["period"]:
                close_stint(stint, row.scoreHome, row.scoreAway)
                stint = open_stint(row, row.scoreHome, row.scoreAway)
                last_clock = clock_to_seconds(row.clock)
                current = (frozenset(on_floor[team_a]), frozenset(on_floor[team_b]))
            else:
                left = clock_to_seconds(row.clock)
                elapsed = max(0.0, last_clock - left)
                last_clock = left
                stint["secA"] += elapsed
                stint["secB"] += elapsed

            side = "A" if team == team_a else "B"
            if row.actionType in ("2pt", "3pt"):
                stint[f"fga{side}"] += 1
            elif row.actionType == "freethrow":
                stint[f"fta{side}"] += 1
            elif row.actionType == "turnover":
                stint[f"tov{side}"] += 1
            elif row.actionType == "rebound" and row.subType == "offensive":
                stint[f"oreb{side}"] += 1

            if row.actionType == "substitution" and row.personId > 0:
                pid = int(row.personId)
                desc = str(row.description)
                floor = on_floor[team]
                if desc.startswith("SUB out"):
                    if pid in floor:
                        floor.discard(pid)
                    else:
                        repairs += 1
                elif desc.startswith("SUB in"):
                    if pid in floor:
                        repairs += 1          # duplicate entry
                    elif len(floor) >= 5:
                        # No matching "SUB out" was recorded: the longest-serving
                        # player is treated as the one who left.
                        oldest = min(floor, key=lambda p: entered_at.get(p, 0))
                        floor.discard(oldest)
                        floor.add(pid)
                        entered_at[pid] = int(row.actionNumber)
                        repairs += 1
                    else:
                        floor.add(pid)
                        entered_at[pid] = int(row.actionNumber)

            key = (frozenset(on_floor[team_a]), frozenset(on_floor[team_b]))
            # A substitution arrives as two rows (out, then in). Only cut a stint once
            # both teams are back to 5 players, so the gap never becomes a stint.
            if key != current and len(key[0]) == 5 and len(key[1]) == 5:
                close_stint(stint, row.scoreHome, row.scoreAway)
                stint = open_stint(row, row.scoreHome, row.scoreAway)
                last_clock = clock_to_seconds(row.clock)
                current = key

        if stint is not None:
            last = game.iloc[-1]
            close_stint(stint, last.scoreHome, last.scoreAway)

    out = pd.DataFrame(rows)
    if len(out):
        out["homeA"] = out["teamA"] == out["home"]
        out["ptsA"] = (out["endHome"] - out["startHome"]).where(
            out["homeA"], out["endAway"] - out["startAway"]
        )
        out["ptsB"] = (out["endAway"] - out["startAway"]).where(
            out["homeA"], out["endHome"] - out["startHome"]
        )
        out["possA"] = out["fgaA"] + 0.44 * out["ftaA"] + out["tovA"] - out["orebA"]
        out["possB"] = out["fgaB"] + 0.44 * out["ftaB"] + out["tovB"] - out["orebB"]
    out.attrs["repairs"] = repairs
    return out
