# Rotation Lab

An NBA lineup and rotation decision tool. Built for the **AQX Sports Analytics Data Bowl 5.0**.

Coaches pick minutes from habit and raw plus-minus. Raw plus-minus is noisy. It hides who
really helped. This tool answers three questions for one team:

1. **Which 5-man lineups are real?** Units ranked by net rating per 100 possessions, with a
   small-sample correction and an uncertainty range.
2. **Who drives that rating?** Regularized adjusted plus-minus (RAPM), so a player's impact
   is free of teammate and opponent effects.
3. **When should a coach rest a player?** How rest days, back-to-backs and recent minutes
   load affect net rating and shooting.

The result is a Streamlit dashboard: pick a team, read one plain-language insight, then look
at the lineups, the players and the rotation.

## Status

Early build. The plan and schedule are in [PLAN.md](PLAN.md).

## Data

NBA play-by-play from the [`shufinskiy/nba_data`](https://github.com/shufinskiy/nba_data)
open dump (`cdnnba_2025.tar.xz`): the full 2025-26 regular season, 1,230 games, 708,268
play-by-play rows, shot x/y coordinates, and the 10 players on the floor per row.

Download it into `data/raw/`:

```bash
curl -L -o data/raw/cdnnba_2025.tar.xz \
  https://raw.githubusercontent.com/shufinskiy/nba_data/main/datasets/cdnnba_2025.tar.xz
tar -xf data/raw/cdnnba_2025.tar.xz -C data/raw/pbp2025
```

`data/raw/` and `data/processed/` are not committed. The download is about 19 MB.

## Setup

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

## Run the dashboard

```bash
.venv/bin/streamlit run app/dashboard.py
```

## Layout

```
pipeline/    data loading and the stint builder
analysis/    lineup ratings, RAPM, fatigue model
app/         Streamlit dashboard
data/        raw and processed data (git-ignored)
```

## Limits

- One season of data. Lineup and RAPM estimates for bench units rest on small samples.
- The fatigue model shows association, not proof of cause.
- This is a new project for this data bowl. It is not a resubmission.

## Licence

MIT. See [LICENSE](LICENSE).
