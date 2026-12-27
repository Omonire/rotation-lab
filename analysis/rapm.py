"""Regularized adjusted plus-minus (RAPM).

Each stint is one observation: 5 players on one side, 5 on the other, and the point
margin per 100 possessions. Ridge regression then splits the credit between the 10
players instead of handing it all to whoever happened to share the floor with a star.

Ridge (not plain least squares) because lineups are correlated: the same 5 players
appear together hundreds of times, so the raw solution explodes. The penalty keeps it
stable, and cross-validation picks the penalty.

The uncertainty range comes from the ridge covariance, not from refitting hundreds of
times. That is the same information for a fraction of the cost.
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.linear_model import RidgeCV

ALPHAS = np.logspace(-3, 4, 25)


def _design(long: pd.DataFrame, players: list[int]) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """X: +1 for the team's players, -1 for the opponent's. y: net per 100."""
    index = {p: i for i, p in enumerate(players)}
    X = np.zeros((len(long), len(players) + 1), dtype=np.float64)
    for i, (own, opp, home) in enumerate(zip(long["lineup"], long["opp_lineup"], long["homeA"])):
        for p in own:
            j = index.get(int(p))
            if j is not None:
                X[i, j] += 1.0
        for p in opp:
            j = index.get(int(p))
            if j is not None:
                X[i, j] -= 1.0
        X[i, -1] = 1.0 if home else 0.0
    raw = (long["pts_for"] - long["pts_against"]) / long["poss"].clip(lower=0.1) * 100
    # A handful of stints would score hundreds of points per 100. Capping keeps a few
    # extreme observations from deciding the penalty for the whole model.
    y = raw.clip(-60, 60)
    w = long["poss"].clip(lower=0.1)
    return X, y.to_numpy(dtype=np.float64), w.to_numpy(dtype=np.float64)


def fit_rapm(long: pd.DataFrame) -> tuple[pd.DataFrame, float, dict]:
    """Fit RAPM and return player impacts with a 90% range, the penalty, and fit info."""
    players = sorted({int(p) for lineup in long["lineup"] for p in lineup})
    X, y, w = _design(long, players)

    model = RidgeCV(alphas=ALPHAS)
    model.fit(X, y, sample_weight=w)
    alpha = float(model.alpha_)
    coefs = model.coef_[:-1]

    # Ridge covariance: sigma^2 * (G + aI)^-1 G (G + aI)^-1, with G the weighted Gram.
    root_w = np.sqrt(w)
    Xw = X * root_w[:, None]
    yw = y * root_w
    gram = Xw.T @ Xw
    reg = gram + alpha * np.eye(gram.shape[0])
    reg_inv = np.linalg.pinv(reg)
    resid = yw - Xw @ model.coef_
    dof = max(len(y) - np.linalg.matrix_rank(gram), 1)
    sigma2 = float(resid @ resid) / dof
    cov = sigma2 * (reg_inv @ gram @ reg_inv)
    se = np.sqrt(np.clip(np.diag(cov)[:-1], 0, None))

    out = pd.DataFrame({
        "player": players,
        "rapm": coefs,
        "rapm_se": se,
        "rapm_lo": coefs - 1.645 * se,
        "rapm_hi": coefs + 1.645 * se,
    })
    return out, alpha, {"rows": int(len(y)), "players": len(players)}


def holdout_check(long: pd.DataFrame, cut: float = 0.6) -> dict:
    """Fit on early games, test on later games. Honest out-of-sample accuracy."""
    games = np.sort(long["gameId"].unique())
    split = games[int(len(games) * cut)]
    train = long[long["gameId"] < split]
    test = long[long["gameId"] >= split]
    if len(train) < 1000 or len(test) < 1000:
        return {}

    players = sorted({int(p) for lineup in long["lineup"] for p in lineup})
    Xtr, ytr, wtr = _design(train, players)
    Xte, yte, _ = _design(test, players)
    model = RidgeCV(alphas=ALPHAS)
    model.fit(Xtr, ytr, sample_weight=wtr)
    pred = model.predict(Xte)

    ss_res = float(((yte - pred) ** 2).sum())
    ss_tot = float(((yte - yte.mean()) ** 2).sum())
    return {
        "train_games": int(train["gameId"].nunique()),
        "test_games": int(test["gameId"].nunique()),
        "correlation": float(np.corrcoef(pred, yte)[0, 1]),
        "r2": 1 - ss_res / ss_tot,
        "mean_abs_error": float(np.abs(pred - yte).mean()),
        "stints": int(len(test)),
    }
