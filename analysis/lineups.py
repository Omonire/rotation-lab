"""5-man lineup ratings, with a small-sample correction.

A lineup with 40 possessions can post a huge net rating by luck. Raw net rating is
shrunk toward the team average, with the weight set by how many possessions it played:

    net_shrunk = (poss * net_raw + K * team_mean) / (poss + K)

K is the number of possessions where we trust the lineup and the team average equally.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

K_POSSESSIONS = 300.0


def long_stints(stints: pd.DataFrame) -> pd.DataFrame:
    """One row per team per stint: the lineup, and what it did."""
    a = pd.DataFrame({
        "gameId": stints["gameId"],
        "homeA": stints["homeA"],
        "team": stints["teamA"],
        "opp": stints["teamB"],
        "lineup": stints["lineupA"],
        "opp_lineup": stints["lineupB"],
        "pts_for": stints["ptsA"],
        "pts_against": stints["ptsB"],
        "poss": stints["possA"],
        "secs": stints["secA"],
        "period": stints["period"],
    })
    b = pd.DataFrame({
        "gameId": stints["gameId"],
        "homeA": ~stints["homeA"],
        "team": stints["teamB"],
        "opp": stints["teamA"],
        "lineup": stints["lineupB"],
        "opp_lineup": stints["lineupA"],
        "pts_for": stints["ptsB"],
        "pts_against": stints["ptsA"],
        "poss": stints["possB"],
        "secs": stints["secB"],
        "period": stints["period"],
    })
    out = pd.concat([a, b], ignore_index=True)
    out["lineup"] = out["lineup"].map(tuple)
    out["opp_lineup"] = out["opp_lineup"].map(tuple)
    out["homeA"] = out["homeA"].astype(bool)
    return out


def lineup_table(long: pd.DataFrame) -> pd.DataFrame:
    """Aggregate to one row per team and 5-man unit, then shrink."""
    g = long.groupby(["team", "lineup"], as_index=False).agg(
        poss=("poss", "sum"),
        pts_for=("pts_for", "sum"),
        pts_against=("pts_against", "sum"),
        secs=("secs", "sum"),
        stints=("poss", "size"),
        games=("gameId", "nunique"),
    )
    g = g[g["poss"] >= 10].copy()
    g["net_raw"] = (g["pts_for"] - g["pts_against"]) / g["poss"] * 100
    g["off_raw"] = g["pts_for"] / g["poss"] * 100
    g["def_raw"] = g["pts_against"] / g["poss"] * 100
    g["minutes"] = g["secs"] / 60

    team_mean = (
        g.groupby("team")
        .apply(lambda d: (d["pts_for"].sum() - d["pts_against"].sum()) / d["poss"].sum() * 100,
               include_groups=False)
        .rename("team_mean")
    )
    g = g.join(team_mean, on="team")
    w = g["poss"] / (g["poss"] + K_POSSESSIONS)
    g["shrink_weight"] = w
    g["net_adj"] = w * g["net_raw"] + (1 - w) * g["team_mean"]
    g["move"] = g["net_adj"] - g["net_raw"]
    return g.sort_values("net_adj", ascending=False).reset_index(drop=True)


def player_on_off(long: pd.DataFrame, teams: list[str]) -> pd.DataFrame:
    """Net rating with a player on the floor, and with him off."""
    rows = []
    for team in teams:
        team_rows = long[long["team"] == team]
        total_for, total_against = team_rows["pts_for"].sum(), team_rows["pts_against"].sum()
        total_poss = team_rows["poss"].sum()
        played = set().union(*team_rows["lineup"].unique()) if len(team_rows) else set()

        for pid in played:
            on = team_rows[team_rows["lineup"].map(lambda l: pid in l)]
            off = team_rows[team_rows["lineup"].map(lambda l: pid not in l)]
            rows.append({
                "team": team,
                "player": int(pid),
                "on_poss": on["poss"].sum(),
                "on_net": ((on["pts_for"].sum() - on["pts_against"].sum()) / max(on["poss"].sum(), 1)) * 100,
                "off_poss": off["poss"].sum(),
                "off_net": ((off["pts_for"].sum() - off["pts_against"].sum()) / max(off["poss"].sum(), 1)) * 100,
                "minutes": on["secs"].sum() / 60,
            })
    out = pd.DataFrame(rows)
    if len(out):
        out["on_off"] = out["on_net"] - out["off_net"]
    return out


def player_minutes(long: pd.DataFrame) -> pd.DataFrame:
    """Minutes per player per game, which the fatigue model needs."""
    rows = []
    for r in long.itertuples(index=False):
        for pid in r.lineup:
            rows.append({"gameId": r.gameId, "team": r.team, "player": int(pid), "secs": r.secs})
    per = pd.DataFrame(rows)
    per = per.groupby(["team", "player", "gameId"], as_index=False)["secs"].sum()
    per["minutes"] = per["secs"] / 60
    return per
