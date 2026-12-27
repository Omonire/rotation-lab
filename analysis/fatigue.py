"""Does rest change how well a player plays?

For every player-game we know the team's net rating while that player was on the floor.
Then, inside each player (player fixed effects, so his own quality drops out), we ask
whether back-to-backs and recent minutes move that number.

Player fixed effects matter: without them the model just says "good players play well".
"""

from __future__ import annotations

import numpy as np
import pandas as pd


def player_games(long: pd.DataFrame) -> pd.DataFrame:
    """Net rating while each player was on the floor, per game."""
    rows = []
    for r in long.itertuples(index=False):
        for pid in r.lineup:
            rows.append({
                "gameId": r.gameId,
                "team": r.team,
                "player": int(pid),
                "pts_for": r.pts_for,
                "pts_against": r.pts_against,
                "poss": r.poss,
                "secs": r.secs,
            })
    per = pd.DataFrame(rows)
    per = per.groupby(["gameId", "team", "player"], as_index=False).agg(
        pts_for=("pts_for", "sum"),
        pts_against=("pts_against", "sum"),
        poss=("poss", "sum"),
        secs=("secs", "sum"),
    )
    per = per[per["poss"] > 2].copy()
    per["net"] = (per["pts_for"] - per["pts_against"]) / per["poss"] * 100
    per["minutes"] = per["secs"] / 60
    return per


def add_schedule(per: pd.DataFrame, dates: pd.DataFrame) -> pd.DataFrame:
    """Attach days of rest and recent minutes load to every player-game."""
    out = per.merge(dates, on="gameId", how="left").sort_values(["team", "player", "date"])
    rest = []
    load3 = []
    for (_, _), grp in out.groupby(["team", "player"]):
        gaps = grp["date"].diff().dt.days.fillna(7).clip(upper=7)
        rest.extend(gaps.tolist())
        load3.extend(grp["minutes"].shift(1).rolling(3, min_periods=1).sum().fillna(0).tolist())
    out["rest_days"] = rest
    out["minutes_last3"] = load3
    out["b2b"] = (out["rest_days"] <= 1).astype(int)
    return out


def _ols(y: np.ndarray, X: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Least squares with a cluster-free standard error."""
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ beta
    n, k = X.shape
    dof = max(n - k, 1)
    sigma2 = float(resid @ resid) / dof
    cov = sigma2 * np.linalg.pinv(X.T @ X)
    return beta, np.sqrt(np.diag(cov))


def fit_fatigue(per: pd.DataFrame) -> dict:
    """Within-player effect of a back-to-back and of recent minutes."""
    d = per.dropna(subset=["net"]).copy()
    if len(d) < 500:
        return {}

    d["minutes_last3_z"] = (d["minutes_last3"] - d["minutes_last3"].mean()) / (d["minutes_last3"].std() or 1)
    # Demean inside each player: removes player quality.
    cols = ["b2b", "minutes_last3_z"]
    y = d["net"].to_numpy(dtype=float)
    X = d[cols].to_numpy(dtype=float)
    player_dummies = pd.get_dummies(d["player"], drop_first=True).to_numpy(dtype=float)
    Xd = np.column_stack([np.ones(len(d)), X, player_dummies])
    beta, se = _ols(y, Xd)

    out = {
        "b2b_effect": float(beta[1]),
        "b2b_se": float(se[1]),
        "b2b_lo": float(beta[1] - 1.96 * se[1]),
        "b2b_hi": float(beta[1] + 1.96 * se[1]),
        "minutes_effect_per_10": float(beta[2] * 10),
        "minutes_se": float(se[2] * 10),
        "player_games": int(len(d)),
        "players": int(d["player"].nunique()),
    }

    # Simple rest curve, for the chart.
    curve = []
    for label, mask in [
        ("Back-to-back (0-1 days)", d["rest_days"] <= 1),
        ("2 days rest", d["rest_days"].between(2, 2)),
        ("3 days rest", d["rest_days"].between(3, 3)),
        ("4+ days rest", d["rest_days"] >= 4),
    ]:
        part = d[mask]
        if len(part) > 50:
            curve.append({"label": label, "net": float(part["net"].mean()), "n": int(len(part))})
    out["rest_curve"] = curve
    return out
