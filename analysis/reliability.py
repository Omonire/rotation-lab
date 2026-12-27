"""How much of a lineup's net rating is real, and how much is luck?

Two tools:

1. Split-half check. Split the season into odd and even games, rate every lineup in
   each half, then correlate. A rating that is real stays similar across the two
   halves. A rating built from luck does not.
2. Standard error. A lineup's net rating is a mean of noisy possessions. With `poss`
   possessions the noise is about SIGMA / sqrt(poss) * 100 points per 100.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

MIN_HALF_POSS = 60


def point_sigma(long: pd.DataFrame) -> float:
    """Typical spread of points-per-possession around a team's own mean."""
    usable = long[long["poss"] >= 1]
    per = (usable["pts_for"] - usable["pts_against"]) / usable["poss"]
    return float(per.std())


def net_se(poss: pd.Series, sigma: float) -> pd.Series:
    """Standard error of a net rating, in points per 100 possessions."""
    return sigma / np.sqrt(poss.clip(lower=1)) * 100


def split_half(long: pd.DataFrame) -> dict:
    """Rate each lineup in odd games and even games, then correlate."""
    d = long.copy()
    d["half"] = d["gameId"] % 2

    def agg(part: pd.DataFrame, tag: str) -> pd.DataFrame:
        g = part.groupby(["team", "lineup"]).agg(
            pf=("pts_for", "sum"),
            pa=("pts_against", "sum"),
            poss=("poss", "sum"),
        )
        return pd.DataFrame({
            f"net_{tag}": (g["pf"] - g["pa"]) / g["poss"].clip(lower=1e-9) * 100,
            f"poss_{tag}": g["poss"],
        })

    both = agg(d[d["half"] == 0], "a").join(agg(d[d["half"] == 1], "b"), how="inner")
    both = both[(both["poss_a"] >= MIN_HALF_POSS) & (both["poss_b"] >= MIN_HALF_POSS)]
    if len(both) < 20:
        return {}

    r = float(np.corrcoef(both["net_a"], both["net_b"])[0, 1])
    return {
        "lineups": int(len(both)),
        "r": r,
        "sd": float(both["net_a"].std()),
        "min_poss": MIN_HALF_POSS,
        "median_poss": int(both["poss_a"].median()),
    }


def possessions_to_trust(sigma: float, effect: float = 5.0) -> int:
    """Possessions needed before a noise band is narrower than `effect` points."""
    return int(np.ceil((sigma * 100 / effect) ** 2))
