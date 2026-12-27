"""Turn the raw play-by-play into the small JSON files the website reads.

Run:  .venv/bin/python -m pipeline.build
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

from analysis import fatigue, lineups, rapm, reliability
from pipeline import names
from pipeline.load import SEASON, load_raw
from pipeline.stints import build_stints

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "public" / "data"
STINTS = ROOT / "data" / "processed" / "stints.parquet"

MIN_LINEUP_POSS = 40
MIN_PLAYER_MINUTES = 40


def _round(value: float, places: int = 2) -> float:
    return float(round(float(value), places))


def _jsonable(obj):
    if isinstance(obj, dict):
        return {str(k): _jsonable(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_jsonable(v) for v in obj]
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating,)):
        return float(obj)
    if isinstance(obj, (np.bool_,)):
        return bool(obj)
    return obj


def main() -> None:
    df = load_raw()
    if "date" not in df.columns:
        df = load_raw(force=True)
    print("rows", len(df))

    if STINTS.exists():
        stints = pd.read_parquet(STINTS)
        stints["lineupA"] = stints["lineupA"].map(tuple)
        stints["lineupB"] = stints["lineupB"].map(tuple)
    else:
        stints = build_stints(df)
        # Parquet cannot store frozensets, so the lineups go to disk as sorted lists.
        stints["lineupA"] = stints["lineupA"].map(lambda s: sorted(int(i) for i in s))
        stints["lineupB"] = stints["lineupB"].map(lambda s: sorted(int(i) for i in s))
        STINTS.parent.mkdir(parents=True, exist_ok=True)
        stints.to_parquet(STINTS, index=False)
        stints["lineupA"] = stints["lineupA"].map(tuple)
        stints["lineupB"] = stints["lineupB"].map(tuple)
    print("stints", len(stints))

    long_all = lineups.long_stints(stints)
    # Stints with almost no possessions give wild per-100 numbers. Drop them from
    # the models; the lineup table keeps its own 10-possession floor.
    long = long_all[long_all["poss"] >= 1.0].copy()
    table = lineups.lineup_table(long_all)
    on_off = lineups.player_on_off(long_all, sorted(long_all["team"].unique()))
    print("fitting RAPM")
    rapm_table, alpha, fit_info = rapm.fit_rapm(long)
    print("alpha", alpha, fit_info)
    check = rapm.holdout_check(long)
    print("holdout", check)

    dates = df.groupby("gameId")["date"].min().reset_index()
    per = fatigue.player_games(long)
    per = fatigue.add_schedule(per, dates)
    fatigue_fit = fatigue.fit_fatigue(per)
    print("fatigue", {k: v for k, v in fatigue_fit.items() if not isinstance(v, list)})

    sigma = reliability.point_sigma(long_all)
    rel = reliability.split_half(long_all)
    min_poss = reliability.possessions_to_trust(sigma)
    print("reliability", rel, "sigma", round(sigma, 3), "min poss", min_poss)

    pnames = names.player_names(df)

    # Team results from the final scores.
    final = df.groupby("gameId").agg(home=("scoreHome", "last"), away=("scoreAway", "last"))
    home_team = stints.groupby("gameId").agg(teamA=("teamA", "first"), home=("home", "first"))
    results = []
    for game_id, row in home_team.iterrows():
        scores = final.loc[game_id]
        team_h = row["home"]
        teams = stints[stints["gameId"] == game_id][["teamA", "teamB"]].iloc[0]
        away = teams["teamB"] if teams["teamA"] == team_h else teams["teamA"]
        results.append({"gameId": int(game_id), "team": team_h, "win": bool(scores["home"] > scores["away"]),
                        "points": int(scores["home"]), "allowed": int(scores["away"])})
        results.append({"gameId": int(game_id), "team": away, "win": bool(scores["away"] > scores["home"]),
                        "points": int(scores["away"]), "allowed": int(scores["home"])})
    results = pd.DataFrame(results).merge(dates, on="gameId", how="left")

    player_rapm = rapm_table.merge(
        on_off[["team", "player", "on_off", "minutes"]], on="player", how="left"
    )
    player_rapm = player_rapm.dropna(subset=["team"])
    player_rapm["minutes"] = player_rapm["minutes"].fillna(0)

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "teams").mkdir(exist_ok=True)

    league = []
    for team in sorted(long["team"].unique()):
        t_table = table[table["team"] == team]
        t_players = player_rapm[(player_rapm["team"] == team) & (player_rapm["minutes"] >= MIN_PLAYER_MINUTES)]
        t_results = results[results["team"] == team].sort_values("date")
        t_long = long[long["team"] == team]

        wins = int(t_results["win"].sum())
        losses = int(len(t_results) - wins)
        net = float((t_long["pts_for"].sum() - t_long["pts_against"].sum()) / t_long["poss"].sum() * 100)

        lineups_out = []
        for r in t_table[t_table["poss"] >= MIN_LINEUP_POSS].head(30).itertuples(index=False):
            unit = sorted(r.lineup)
            se = float(reliability.net_se(pd.Series([r.poss]), sigma).iloc[0])
            lineups_out.append({
                "players": [{"id": int(p), "name": pnames.get(int(p), str(p))} for p in unit],
                "poss": _round(r.poss, 0),
                "minutes": _round(r.minutes, 0),
                "games": int(r.games),
                "net_raw": _round(r.net_raw),
                "net_adj": _round(r.net_adj),
                "off": _round(r.off_raw),
                "def": _round(r.def_raw),
                "shrink": _round(r.shrink_weight),
                "se": _round(se),
                "lo": _round(r.net_raw - 1.645 * se),
                "hi": _round(r.net_raw + 1.645 * se),
            })

        players_out = []
        for r in t_players.sort_values("rapm", ascending=False).itertuples(index=False):
            players_out.append({
                "id": int(r.player),
                "name": pnames.get(int(r.player), str(r.player)),
                "rapm": _round(r.rapm),
                "lo": _round(r.rapm_lo) if pd.notna(r.rapm_lo) else None,
                "hi": _round(r.rapm_hi) if pd.notna(r.rapm_hi) else None,
                "on_off": _round(r.on_off) if pd.notna(r.on_off) else None,
                "minutes": _round(r.minutes, 0),
            })

        games_out = [
            {
                "date": str(r.date.date()),
                "win": bool(r.win),
                "points": int(r.points),
                "allowed": int(r.allowed),
            }
            for r in t_results.itertuples(index=False)
        ]

        detail = {
            "team": team,
            "name": names.team_name(team),
            "conference": names.conference(team),
            "division": names.division(team),
            "season": SEASON,
            "wins": wins,
            "losses": losses,
            "net": _round(net),
            "games": games_out,
            "lineups": lineups_out,
            "players": players_out,
            "fatigue": fatigue_fit,
            "reliability": rel,
            "min_poss": min_poss,
            "headline": _headline(names.team_name(team), lineups_out, players_out, fatigue_fit, rel),
        }
        with open(OUT / "teams" / f"{team}.json", "w") as fh:
            json.dump(_jsonable(detail), fh, separators=(",", ":"))

        league.append({
            "team": team,
            "name": names.team_name(team),
            "conference": names.conference(team),
            "wins": wins,
            "losses": losses,
            "net": _round(net),
            "best_lineup_net": _round(lineups_out[0]["net_adj"], 1) if lineups_out else 0,
            "headline": detail["headline"],
        })

    meta = {
        "season": SEASON,
        "games": int(df["gameId"].nunique()),
        "rows": int(len(df)),
        "stints": int(len(stints)),
        "lineup_repairs": int(stints.attrs.get("repairs", 0)),
        "rapm_alpha": alpha,
        "holdout": check,
        "fatigue": fatigue_fit,
        "reliability": rel,
        "sigma": _round(sigma, 3),
        "min_poss": min_poss,
        "teams": sorted(league, key=lambda t: -t["net"]),
    }
    with open(OUT / "league.json", "w") as fh:
        json.dump(_jsonable(meta), fh, separators=(",", ":"))

    size = sum(f.stat().st_size for f in OUT.rglob("*.json"))
    print(f"wrote {len(league)} team files, {size / 1024:.0f} KB total")


def _headline(name: str, lineup_rows: list[dict], players: list[dict],
              fatigue_fit: dict, rel: dict) -> str:
    """Two team-specific sentences: their five, their best player, and rest."""
    if not lineup_rows:
        return f"{name}: not enough lineup data this season."

    most_used = max(lineup_rows, key=lambda l: l["minutes"])
    band = most_used["hi"] - most_used["lo"]
    unit = ", ".join(p["name"].split()[-1] for p in most_used["players"][:3])
    text = (
        f"{name}'s most-used five ({unit}) is {most_used['net_raw']:+.1f} per 100 over "
        f"{most_used['poss']:.0f} possessions, with a {band:.0f}-point 90% band "
        f"({most_used['lo']:+.1f} to {most_used['hi']:+.1f})."
    )

    top = max(players, key=lambda p: p["rapm"], default=None)
    worst = min(players, key=lambda p: p["rapm"], default=None)
    if top and worst and top["id"] != worst["id"]:
        text += (
            f" Adjusted for teammates, {top['name']} leads at {top['rapm']:+.1f} per 100 and "
            f"{worst['name']} trails at {worst['rapm']:+.1f}."
        )

    r = rel.get("r")
    if r is not None and r < 0.2:
        text += (
            f" Across the season lineup ratings did not repeat (r = {r:+.2f}), so read the gaps "
            f"as noise above all."
        )
    b2b = fatigue_fit.get("b2b_effect")
    if b2b is not None and fatigue_fit.get("b2b_hi", 0) < 0:
        text += (
            f" The repeatable edge is rest: back-to-backs cost {abs(b2b):.1f} points per 100."
        )
    return text


if __name__ == "__main__":
    main()
