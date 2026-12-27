# Rotation Lab

An NBA lineup and rotation decision tool. Built for the **AQX Sports Analytics Data Bowl 5.0**.

Coaches pick minutes from raw plus-minus. Raw plus-minus is noisy. This project rebuilds every
5-man unit from one season of play-by-play, then shows how certain each rating is, how much of
it is luck, and which levers actually repeat.

**Live site:** once deployed on Vercel, the URL goes here.

## What it found (2025-26 regular season)

| Finding | Number |
|---|---|
| Lineup net ratings repeat across a season? | **No.** Odd vs even games: r = **-0.06** |
| Spread of raw lineup ratings | 16.9 points per 100, and almost all of it is noise |
| Possessions before a rating is worth ±5 per 100 | **819** — most units never play that many |
| Back-to-back cost, within the same player | **-1.17** points per 100 (90% band -2.14 to -0.20) |
| RAPM out-of-sample accuracy on a held-out game | r = **-0.00** — one season cannot separate players from teammates |

Practical takeaway: rotation decisions based on small-sample plus-minus are mostly noise. The
one repeatable lever in this data is rest.

## Built on

- **Data:** NBA play-by-play for the full 2025-26 regular season: 1,230 games, 697,073 play
  actions, from the open dump [`shufinskiy/nba_data`](https://github.com/shufinskiy/nba_data).
- **Lineups:** the dump has no lineup field, so each team's five is rebuilt from substitution
  rows. 46,244 stints, 100% of them with exactly 5 players. Points match the final score exactly
  in 1,228 of 1,230 games.
- **Methods:** shrinkage, split-half reliability, ridge RAPM with a 90% band, player
  fixed-effects for rest. All explained in plain words on the `/method` page.

## How it is built

```
pipeline/  analysis/     Python. Runs offline. Writes JSON.
        ↓
web/public/data/*.json   Small precomputed files, committed to the repo (531 KB).
        ↓
web/                     Next.js static pages. Deployed on Vercel.
```

No backend and no database. The numbers are computed once and shipped as static JSON, so the
site has nothing to wake up and no cold start.

## Run it

```bash
# 1. Data (about 19 MB, not committed)
mkdir -p data/raw/pbp2025
curl -L -o data/raw/cdnnba_2025.tar.xz \
  https://raw.githubusercontent.com/shufinskiy/nba_data/main/datasets/cdnnba_2025.tar.xz
tar -xf data/raw/cdnnba_2025.tar.xz -C data/raw/pbp2025

# 2. Build the JSON (about 2 minutes)
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m pipeline.build

# 3. Run the site
cd web
npm install
npm run dev
```

After regenerating the JSON, run `rm -rf web/.next` before `npm run build`. Next reuses
prerendered pages when only the data changes, so a plain rebuild can keep old numbers.

## Layout

```
pipeline/load.py     read the raw dump, cache parquet
pipeline/stints.py   rebuild the 5 on the floor, cut stints, repair holes
pipeline/build.py    run the models, write web/public/data
pipeline/names.py    team and player names
analysis/lineups.py  lineup ratings with shrinkage, on/off
analysis/rapm.py     ridge RAPM, standard errors, holdout check
analysis/reliability.py  split-half check, noise band
analysis/fatigue.py  rest and recent minutes, player fixed effects
web/app/             league page, team page, method page
```

## Limits

- One season, regular season only.
- No tracking data: no shot quality, spacing, or matchup detail.
- Possessions are estimated, so per-100 rates carry slightly more noise.
- Associations are not causes; the rest effect is measured, not proven.
- This is a new project for this data bowl, not a resubmission. Not affiliated with the NBA.

## Licence

MIT. See [LICENSE](LICENSE).
