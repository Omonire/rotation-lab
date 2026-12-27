"""Load the raw NBA play-by-play dump and cache it as parquet."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "pbp2025" / "cdnnba_2025.csv"
CACHE = ROOT / "data" / "processed"
SEASON = "2025-26"

USECOLS = [
    "actionNumber",
    "clock",
    "timeActual",
    "period",
    "actionType",
    "subType",
    "personId",
    "teamId",
    "teamTricode",
    "description",
    "playerNameI",
    "scoreHome",
    "scoreAway",
    "pointsTotal",
    "shotResult",
    "shotDistance",
    "x",
    "y",
    "isFieldGoal",
    "gameId",
]


def load_raw(force: bool = False) -> pd.DataFrame:
    """Read the season table once, then reuse the parquet cache."""
    CACHE.mkdir(parents=True, exist_ok=True)
    cached = CACHE / "pbp.parquet"
    if cached.exists() and not force:
        return pd.read_parquet(cached)

    df = pd.read_csv(RAW, usecols=USECOLS, low_memory=False)
    df = df.dropna(subset=["gameId", "teamTricode"])
    df["date"] = pd.to_datetime(df["timeActual"], errors="coerce", utc=True)
    df["gameId"] = df["gameId"].astype("int64")
    df["actionNumber"] = df["actionNumber"].astype("int32")
    df["period"] = df["period"].astype("int8")
    df["personId"] = df["personId"].fillna(0).astype("int64")
    df["teamId"] = df["teamId"].fillna(0).astype("int64")
    df = df.sort_values(["gameId", "actionNumber"]).reset_index(drop=True)
    df.to_parquet(cached, index=False)
    return df


def clock_to_seconds(clock: str) -> float:
    """Turn 'PT12M00.00S' into 720.0 seconds."""
    try:
        text = str(clock).replace("PT", "").replace("S", "")
        minutes, seconds = text.split("M")
        return float(minutes) * 60 + float(seconds)
    except Exception:
        return 0.0


def period_length(period: int) -> float:
    """Regulation period is 720 s, overtime is 300 s."""
    return 720.0 if period <= 4 else 300.0
