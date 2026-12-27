"""Turn team codes and player ids into readable names."""

from __future__ import annotations

import pandas as pd

TEAMS = {
    "ATL": ("Atlanta Hawks", "Atlanta"),
    "BOS": ("Boston Celtics", "Boston"),
    "BKN": ("Brooklyn Nets", "Brooklyn"),
    "CHA": ("Charlotte Hornets", "Charlotte"),
    "CHI": ("Chicago Bulls", "Chicago"),
    "CLE": ("Cleveland Cavaliers", "Cleveland"),
    "DAL": ("Dallas Mavericks", "Dallas"),
    "DEN": ("Denver Nuggets", "Denver"),
    "DET": ("Detroit Pistons", "Detroit"),
    "GSW": ("Golden State Warriors", "San Francisco"),
    "HOU": ("Houston Rockets", "Houston"),
    "IND": ("Indiana Pacers", "Indianapolis"),
    "LAC": ("LA Clippers", "Los Angeles"),
    "LAL": ("Los Angeles Lakers", "Los Angeles"),
    "MEM": ("Memphis Grizzlies", "Memphis"),
    "MIA": ("Miami Heat", "Miami"),
    "MIL": ("Milwaukee Bucks", "Milwaukee"),
    "MIN": ("Minnesota Timberwolves", "Minneapolis"),
    "NOP": ("New Orleans Pelicans", "New Orleans"),
    "NYK": ("New York Knicks", "New York"),
    "OKC": ("Oklahoma City Thunder", "Oklahoma City"),
    "ORL": ("Orlando Magic", "Orlando"),
    "PHI": ("Philadelphia 76ers", "Philadelphia"),
    "PHX": ("Phoenix Suns", "Phoenix"),
    "POR": ("Portland Trail Blazers", "Portland"),
    "SAC": ("Sacramento Kings", "Sacramento"),
    "SAS": ("San Antonio Spurs", "San Antonio"),
    "TOR": ("Toronto Raptors", "Toronto"),
    "UTA": ("Utah Jazz", "Salt lake City"),
    "WAS": ("Washington Wizards", "Washington"),
}

CONFERENCE = {
    "East": ["ATL", "BOS", "BKN", "CHA", "CHI", "CLE", "DET", "IND", "MIA", "MIL", "NYK", "ORL", "PHI", "TOR", "WAS"],
    "West": ["DAL", "DEN", "GSW", "HOU", "LAC", "LAL", "MEM", "MIN", "NOP", "OKC", "PHX", "POR", "SAC", "SAS", "UTA"],
}

DIVISION = {
    "Atlantic": ["BOS", "BKN", "NYK", "PHI", "TOR"],
    "Central": ["CHI", "CLE", "DET", "IND", "MIL"],
    "Southeast": ["ATL", "CHA", "MIA", "ORL", "WAS"],
    "Northwest": ["DEN", "MIN", "OKC", "POR", "UTA"],
    "Pacific": ["GSW", "LAC", "LAL", "PHX", "SAC"],
    "Southwest": ["DAL", "HOU", "MEM", "NOP", "SAS"],
}


def team_name(tricode: str) -> str:
    return TEAMS.get(tricode, (tricode, tricode))[0]


def conference(tricode: str) -> str:
    for name, teams in CONFERENCE.items():
        if tricode in teams:
            return name
    return "Unknown"


def division(tricode: str) -> str:
    for name, teams in DIVISION.items():
        if tricode in teams:
            return name
    return "Unknown"


def player_names(df: pd.DataFrame) -> dict[int, str]:
    """personId -> short name like 'A. Sengun'. Takes the most common label."""
    rows = df[(df["personId"] > 0) & df["playerNameI"].notna()]
    counts = rows.groupby(["personId", "playerNameI"]).size().reset_index(name="n")
    counts = counts.sort_values("n", ascending=False).drop_duplicates("personId")
    return {int(r.personId): str(r.playerNameI) for r in counts.itertuples(index=False)}
