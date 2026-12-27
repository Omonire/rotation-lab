# Rotation Lab — plan for AQX Sports Analytics Data Bowl 5.0

**Deadline:** Jan 5, 2027, 9:00 GMT+1 (9 days from Dec 27, 2026)
**Team:** solo. **Skill level:** beginner coder — Buffy writes most of the code, you review,
test and write the pitch.

---

## 1. The idea

**Rotation Lab: a lineup and rotation decision tool for NBA coaches.**

The problem: coaches mostly pick minutes from habit, seniority and raw plus-minus. Raw
plus-minus is noisy. It hides who really helped. It gives no error bars. Coaches have no fast
way to answer: *"Which of my lineups is really good, and which one only looks good because it
shares the floor with my star?"*

The tool answers three questions for one team:

1. **Which lineups are real?** 5-man units ranked by net rating per 100 possessions, with a
   small-sample correction and an uncertainty range, so a 40-possession unit does not beat a
   900-possession unit by luck.
2. **Who actually drives that rating?** Regularized adjusted plus-minus (RAPM) on every stint,
   so each player's impact is free of teammate and opponent effects.
3. **When should a coach rest a player?** A fatigue model: effect of rest days, back-to-backs
   and recent minutes load on net rating and shooting efficiency.

Output: a dashboard page per team, with one headline insight in plain language, e.g.
*"Lineup B is +8.4 per 100 in 640 possessions; the starting five is +1.1. Swapping the bench
guard for the starter in the third quarter is worth about +3 points per game."*

## 2. Why this wins the judging criteria

| Criterion | How we hit it |
|---|---|
| **Practical application** | The output is a rotation decision a coach can act on before the next game. Not a chart of averages. |
| **Analytical insight** | RAPM (ridge regression) controls for teammates and opponents. Shrinkage handles small samples. Bootstrap gives confidence ranges. The fatigue model tests a real coaching question with a regression, not a guess. |
| **Data presentation** | Clean interactive page per team, a plain-language headline, and a README that explains each method so a non-technical judge can follow. |

The edge over typical entries: most will show box-score averages and a shot chart. We show
*uncertainty* and *attribution*. That reads as statistically serious.

## 3. Architecture — decided Dec 27

**One deploy target: Vercel. No second server. No database.**

```
data/raw/pbp          Python pipeline (offline, on our machine)
       ↓
web/public/data/*.json    small precomputed files, committed
       ↓
web/  (Next.js on Vercel)  static pages read the JSON from the CDN
```

Why not the two-server plan (FastAPI on Render + Vercel):

| Fact, checked Dec 27 2026 | Number |
|---|---|
| Render free web service idle behaviour | Spins down after **15 min**, **~1 min** to wake |
| Render free compute | **0.1 CPU**, 512 MB RAM |
| Render free hours | **750 per month**; 24/7 needs 744 |
| Render free disk | **None** — runtime files are lost on restart |
| Vercel Hobby | Free: static, plus functions, 300 s limit, 100 GB transfer |

That plan fails on three counts: the first judge waits about a minute on a cold start (bad for
*data presentation*); a GitHub Actions cron ping is often delayed and would burn the 750 hours;
and a 0.1-CPU box cannot compute RAPM per request, nor store the result.

The static approach is faster than any free server, because the files sit on a CDN next to the
user. There is nothing to wake.

**Rules we keep:**
- Python never runs on Vercel. All heavy work is done offline and committed as JSON.
- The site stays under about 10 MB of JSON, well below the 100 MB static limit.
- One page per team, pre-rendered. No login, no database, no API keys.

## 4. Data — verified working

Source: [`shufinskiy/nba_data`](https://github.com/shufinskiy/nba_data), dataset
`cdnnba_2025.tar.xz` (NBA CDN play-by-play, open dump). Downloaded and checked:

- **1,230 games**, full 2025-26 regular season, Oct 21 2025 to Apr 13 2026.
- **708,268 play-by-play rows**, 57 columns.
- Shot **x/y coordinates** on 219,158 field-goal attempts.
- `personIdsFilter` = the players on the floor (present on 92.9% of rows) → stints and lineups.
- Score, clock, period, substitutions, fouls, turnovers, action types.
- Playoff and earlier seasons (`cdnnba_po_*`, `cdnnba_2020..2024`) available for more sample.

Blocked in this VM, so **do not** plan around them: `stats.nba.com` (timeout), `cdn.nba.com`
(403), ESPN API (403), `balldontlie` (needs a key).

## 5. Stack

**Offline build (Python 3.12, `.venv`)**
- `pandas`, `numpy` — data work
- `scikit-learn` / `scipy` — ridge regression for RAPM, bootstrap
- writes `web/public/data/*.json`

**Website (`web/`)**
- Next.js (App Router) + TypeScript
- Charts: Recharts, or plain SVG if a chart fights back
- Deployed on Vercel, free plan

## 6. Method, module by module

**A. Stint builder** (`pipeline/stints.py`)
Split the play-by-play into stints: a stretch where the same 10 players are on the floor. Each
stint gets possessions, points for, points against, and the 10 player IDs. Everything rests on
this.

**B. Lineup ratings** (`analysis/lineups.py`)
Net rating per 100 possessions per 5-man unit, shrunk toward the team mean with an
empirical-Bayes weight based on possessions. Show raw and shrunk side by side — that contrast
is itself a finding.

**C. RAPM** (`analysis/rapm.py`)
Ridge regression: stint point differential per 100 possessions on 10 player dummies (offense
and defense separately), plus home/rest controls. Penalty tuned by cross-validation. Output
per-100 impact with a bootstrap range. Validate on a holdout: does the model predict the next
game's margin? That accuracy number goes in the README.

**D. Fatigue model** (`analysis/fatigue.py`)
Per team-game: rest days, back-to-back flag, minutes in the last 3 and 7 days. Regress net
rating and true shooting on them. Report effect size with a range. Cut this first if short of time.

**E. Rotation simulator** (in `web/`, pure client-side arithmetic)
Pick any 5 players → predicted net rating and margin swing. Runs in the browser from the same
JSON. No server needed.

**F. Pages** (`web/app/`)
`/` league overview · `/team/[id]` lineups, players, rest · `/team/[id]/simulator` · `/method`
(plain-language methods and limits — this page is for the judges).

## 7. Day-by-day

| Day | Date | Work |
|---|---|---|
| 1 | Dec 27 | Repo + plan, stint builder, sanity check vs final scores |
| 2 | Dec 28 | Lineup ratings + shrinkage, export first JSON |
| 3 | Dec 29 | RAPM, cross-validation, player table |
| 4 | Dec 30 | Bootstrap ranges, holdout accuracy number |
| 5 | Dec 31 | Next.js skeleton on Vercel: league page + one team page |
| 6 | Jan 1 | All team pages, charts, headline insight generator |
| 7 | Jan 2 | Simulator + `/method` page, fatigue module if on time |
| 8 | Jan 3 | Polish, README with methods and limits, screenshots, live URL |
| 9 | Jan 4 | Devpost description, fresh-clone test, submit early |

Submit Jan 4. Do not aim at Jan 5.

## 8. What to cut if behind

In order: (1) fatigue module, (2) simulator, (3) bootstrap ranges, (4) shot charts.
Never cut: stint builder, lineup ratings, RAPM, holdout accuracy, `/method` page, live URL.

## 9. Submission checklist

- [ ] Public GitHub repo, MIT licence
- [ ] Live Vercel URL that loads in under 2 seconds on a cold browser
- [ ] `README.md`: what it does, how to run, methods, limits, data credit
- [ ] `requirements.txt` + `web/package-lock.json`, one tested fresh install
- [ ] Screenshots in the README (judges may not run it)
- [ ] One concrete finding per team, with a number in it
- [ ] A line saying it is new work for this bowl, not a resubmission

## 10. Risks

| Risk | Fix |
|---|---|
| Stint logic is subtle (subs mid-possession, free throws, overtime) | Check team points against the final score on all 1,230 games; 100% match or a bug |
| Player IDs lack names on some rows | Build an ID→name table from rows that carry `playerName` |
| RAPM overfits | Ridge + cross-validation + holdout check |
| JSON too big | One file per team, top 40 lineups only, round numbers |
| Vercel build fails on a judge's clone | Keep it zero-config Next.js, no env vars |
| Time | Submit Jan 4, cut scope early |

## 11. Next action

Build the stint builder and prove team points match the final scores. Everything depends on it.
