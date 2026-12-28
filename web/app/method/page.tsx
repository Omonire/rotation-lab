import Link from "next/link";
import { getLeague } from "@/lib/data";

export default function Method() {
  const league = getLeague();
  const rel = league.reliability;

  return (
    <div className="product-page">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Workspace / Method</div>
          <h1 className="page-title">How the numbers are made.</h1>
          <p className="page-subtitle">
            Everything here comes from one season of NBA play-by-play. No tracking data, no
            proprietary numbers, no guesses. Every model is shown with its limits.
          </p>
        </div>
      </div>

      <div className="prose">
        <h2>1. Data</h2>
        <p>
          The open dump <code>shufinskiy/nba_data</code> holds {league.rows.toLocaleString()} play
          actions from {league.games.toLocaleString()} games in {league.season}, with shot
          coordinates, substitutions, and the running score.
        </p>

        <h2>2. Rebuilding the five on the floor</h2>
        <p>
          The dump has no lineup field. Substitutions arrive as two rows (&ldquo;SUB out&rdquo;,
          then &ldquo;SUB in&rdquo;), so each team&apos;s five is rebuilt from those rows. Starters
          are the players who acted before the first substitution, plus anyone subbed out without
          ever being subbed in.
        </p>
        <p>
          The game is then cut into <strong>{league.stints.toLocaleString()} stints</strong> —
          stretches where the same ten players are on the floor. Points come from the running score
          at each stint boundary, so the stints add up to the final score in{" "}
          <strong>1,228 of 1,230 games</strong> exactly (the other two are off by one to three
          points, from a sub recorded on the wrong side of a basket).
        </p>
        <p className="small muted">
          The raw data has holes. Every lineup is forced to exactly five players, with{" "}
          {league.lineup_repairs.toLocaleString()} repairs recorded across the season. Repairs are
          counted, not hidden.
        </p>

        <h2>3. Possessions</h2>
        <p>
          Possessions per team per stint: <code>FGA + 0.44 × FTA + TOV − OREB</code>. That matches
          the league&apos;s own box-score method closely enough for per-100 rates.
        </p>

        <h2>4. Lineup ratings, and why they are shrunk</h2>
        <p>
          A raw net rating is a mean over noisy possessions. With <code>p</code> possessions the
          noise is about <code>{league.sigma.toFixed(2)} / √p × 100</code> points per 100. Each
          rating is therefore shrunk toward the team average, weighted by possessions, so a lucky
          small sample cannot top the table.
        </p>

        <h2>5. Does any of it repeat?</h2>
        <p>
          Split the season into odd and even games, rate every lineup separately, and correlate the
          two. Real quality repeats; luck does not. Result:{" "}
          <strong>r = {rel.r.toFixed(2)}</strong> over {rel.lineups} units with at least{" "}
          {rel.min_poss} possessions in each half, while the raw ratings spread{" "}
          {rel.sd.toFixed(1)} points per 100. Almost all of that spread is noise.
        </p>
        <p>
          This is the honest headline of the project: in this season, most of what looks like a
          good or bad lineup is not repeatable. A lineup needs roughly{" "}
          <strong>{league.min_poss.toLocaleString()} possessions</strong> before its band is
          narrower than ±5 points per 100 — more than most units ever play.
        </p>

        <h2>6. RAPM</h2>
        <p>
          Adjusted plus-minus regresses each stint&apos;s point differential per 100 possessions on
          ten player indicators (+1 on the team, −1 for opponents) plus a home indicator, with a
          ridge penalty (α = {league.rapm_alpha.toFixed(0)}) chosen by cross-validation. The 90%
          bands come from the ridge covariance.
        </p>
        <p>
          Holdout test: fit on the first {league.holdout.train_games} games, predict the last{" "}
          {league.holdout.test_games} ({league.holdout.stints.toLocaleString()} stints).
          Out-of-sample correlation r = {league.holdout.correlation.toFixed(2)}. That is close to
          zero, and we report it as it is: one season does not separate players from their
          teammates.
        </p>

        <h2>7. Fatigue</h2>
        <p>
          For every player-game we take the team&apos;s net rating while he was on the floor, then
          ask whether back-to-backs and recent minutes move it — with player fixed effects, so each
          player is compared only to himself. Back-to-back effect:{" "}
          <strong>{league.fatigue.b2b_effect.toFixed(2)}</strong> points per 100 (90% band{" "}
          {league.fatigue.b2b_lo.toFixed(2)} to {league.fatigue.b2b_hi.toFixed(2)}).
        </p>

        <h2>8. Limits</h2>
        <ul className="tight">
          <li>One season, one league, regular season only.</li>
          <li>No tracking data: no shot quality, spacing, or matchup detail.</li>
          <li>Possession counts are estimates, so per-100 rates carry slightly more noise.</li>
          <li>Injuries are not modelled; a hurt player looks bad without explanation.</li>
          <li>Associations are not causes. The rest effect is measured, not proven.</li>
          <li>
            Jersey numbers on the court board are assigned for display. The dataset has no
            jersey-number field.
          </li>
        </ul>

        <h2>9. Credit</h2>
        <p>
          Play-by-play: <code>shufinskiy/nba_data</code> (MIT). Built with Python, pandas,
          scikit-learn and Next.js. &ldquo;Rotation Lab&rdquo; is a new project for AQX Sports
          Analytics Data Bowl 5.0, not a resubmission. Not affiliated with the NBA.
        </p>

        <div className="prose-actions">
          <Link href="/dashboard" className="btn btn-primary">Open workspace →</Link>
          <Link href="/teams" className="btn btn-ghost">Browse teams</Link>
        </div>
      </div>
    </div>
  );
}
