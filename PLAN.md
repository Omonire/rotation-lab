# Rotation Lab — plan for AQX Sports Analytics Data Bowl 5.0

**Deadline:** Jan 5, 2027, 9:00 GMT+1 (9 days from Dec 27, 2026)
**Team:** solo. **Skill level:** beginner coder — Buffy writes most of the code, you review, test and write the pitch.

---

## 1. The idea

**Rotation Lab: a lineup and rotation decision tool for NBA coaches.**

The problem: NBA teams play about 12,000 different 5-man lineups a season, but coaches mostly
pick minutes from habit, seniority and plus-minus. Plus-minus is noisy. It hides who helped.
It gives no error bars. Coaches have no fast way to answer: *"Which of my lineups is really good,
and which one only looks good because it shares the floor with my star?"*

The tool answers three questions for one team:

1. **Which lineups are real?** 5-man units ranked by net rating per 100 possessions, with a
   shrinkage correction and an uncertainty range, so a 40-possession unit does not beat a
   900-possession unit by luck.
2. **Who actually drives that rating?** Regularized adjusted plus-minus (RAPM) on every stint,
   so each player's impact is free of teammate and opponent effects.
3. **When should a coach rest a player?** A fatigue model: effect of rest days, back-to-backs
   and recent minutes load on net rating and shooting efficiency.

Output: a Streamlit dashboard. Pick a team, see the lineup table, player cards, and one
headline insight written in plain language, e.g. *"Lineup B is +8.4 per 100 in 640 possessions;
the starting five is +1.1. Swapping the bench guard for the starter in the third quarter is
worth about +3 points per game."*

## 2. Why this wins the judging criteria

| Criterion | How we hit it |
|---|---|
| **Practical application** | The output is a rotation decision a coach can act on before the next game. Not a chart of averages. |
| **Analytical insight** | RAPM (ridge regression) controls for teammates and opponents. Shrinkage handles small samples. Bootstrap gives confidence ranges. The fatigue model tests a real coaching question with a regression, not a guess. |
| **Data presentation** | One page per team, plain-language headline insight, clean charts, and a README that explains each method so a non-technical judge can follow. |

The edge over typical entries: most will show box-score averages and a shot chart. We show
*uncertainty* and *causal-ish attribution*. That reads as statistically serious.

## 3. Data — verified working

Source: [`shufinskiy/nba_data`](https://github.com/shufinskiy/nba_data), dataset `cdnnba_2025.tar.xz`
(NBA CDN play-by-play, MIT-ish open dump). Downloaded and checked today:

- **1,230 games**, full 2025-26 regular season, Oct 21 2025 to Apr 13 2026.
- **708,268 play-by-play rows**, 57 columns.
- Shot **x/y coordinates** on 219,158 field-goal attempts.
- `personIdsFilter` = the players on the floor (present on 92.9% of rows) → stints and lineups.
- Score, clock, period, substitutions, fouls, turnovers, action types.
- Playoff and previous-season dumps (`cdnnba_po_*`, `cdnnba_2020..2024`) available for
  more sample if we need it.

Blocked in this VM, so **do not** plan around them: `stats.nba.com` (timeout), `cdn.nba.com` (403),
ESPN API (403), `balldontlie` (needs a key).

Fallback if a field is bad: `sportsdataverse/hoopR-nba-data` (parquet mirror of the same data).

## 4. Stack

- **Python 3.12** in `.venv`
- `pandas`, `numpy` — data work
- `scipy` / `scikit-learn` — ridge regression for RAPM
- `streamlit` + `plotly` — dashboard, one command to run
- Data cached to `data/processed/*.parquet` so the app loads fast
- Git + public GitHub repo (hackathon requires public source)

No frontend build, no database, no login. This is the fastest path to a working prototype solo.

## 5. Method, module by module

**A. Stint builder** (`pipeline/stints.py`)
Split the PBP into stints: a stretch where the same 10 players are on the floor. Each stint gets
possessions, points for, points against, and the 10 player IDs. This is the foundation for
everything else.

**B. Lineup ratings** (`analysis/lineups.py`)
Net rating per 100 possessions for each 5-man unit. Then shrink toward the team mean with an
empirical-Bayes weight based on possessions, so small samples do not win. Show the shrunk rating
and the raw rating side by side — that contrast is itself a finding.

**C. RAPM** (`analysis/rapm.py`)
Ridge regression: each stint's point differential per 100 possessions regressed on 10 player
dummies (offense and defense separately), plus home/rest controls. Ridge penalty tuned by
cross-validation. Output per-100 offensive and defensive impact. Bootstrap 200 times for a
confidence range. Validate with a holdout: does last season's RAPM predict this season's scoring
margin? That number goes in the README — judges love an honest accuracy check.

**D. Fatigue model** (`analysis/fatigue.py`)
For each team-game: rest days, back-to-back flag, minutes played in the last 3 and 7 days,
travel distance (from game cities, optional). Regress net rating and true-shooting on those.
Report effect size with a confidence interval. Cut this module first if time runs short.

**E. Rotation simulator** (`app/`)
Pick any 5 players from a team's roster → predicted net rating and projected margin swing over
the minutes you give them. Compare against the team's actual most-used lineup.

**F. Dashboard** (`app/dashboard.py`)
Pages: Team overview, Lineups, Players (RAPM), Rest & fatigue, Simulator. Each page has one
plain-language takeaway at the top.

## 6. Day-by-day

| Day | Date | Work |
|---|---|---|
| 1 | Dec 27 | Repo setup, stint builder, sanity checks (possessions per game ≈ 200) |
| 2 | Dec 28 | Lineup ratings + shrinkage, first lineup table |
| 3 | Dec 29 | RAPM regression, cross-validation, player impact table |
| 4 | Dec 30 | Bootstrap intervals, holdout validation number |
| 5 | Dec 31 | Streamlit app skeleton: team overview + lineups page |
| 6 | Jan 1 | Players page, charts, headline insight generator |
| 7 | Jan 2 | Fatigue module, simulator page |
| 8 | Jan 3 | Polish, README with methods + limits, screenshots, public GitHub repo |
| 9 | Jan 4 | Written Devpost description, final test of a fresh install, submit early |

Submit on Jan 4. Do not aim at Jan 5; that leaves no room for a broken link.

## 7. What to cut if behind

Cut in this order: (1) fatigue module, (2) simulator, (3) bootstrap intervals, (4) multi-season data.
Never cut: stint builder, lineup ratings, RAPM, RAPM validation, the README.

## 8. Submission checklist

- [ ] Public GitHub repo with an open licence (MIT)
- [ ] `README.md`: what it does, how to run, methods, limits, data source credit
- [ ] `requirements.txt` + a tested fresh install
- [ ] Screenshots in the README (judges may not run it)
- [ ] Devpost description: problem, data, method, findings, actionable impact, limits
- [ ] One concrete finding per team with a number in it
- [ ] Text in the project that says it is a new project for this bowl (not a resubmission)
- [ ] Optional video: skip unless day 8 finishes early

## 9. Risks

| Risk | Fix |
|---|---|
| Player IDs have no names on some rows | Pull names from rows that carry `playerName`; keep an ID→name table in `data/processed/` |
| Stint logic is subtle (subs mid-possession, free throws, overtime) | Unit tests on 3 hand-checked games; compare team points against the final score |
| RAPM overfits | Ridge + cross-validation + holdout season check |
| Beginner-run risk on the judge's machine | `requirements.txt`, pinned versions, a `run.sh` |
| Time | Submit Jan 4, cut scope early, not late |

## 10. Next action

Build the stint builder and prove the numbers line up with the box score. Everything else
depends on that.
