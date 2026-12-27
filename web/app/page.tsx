import Link from "next/link";
import { getLeague, signed } from "@/lib/data";

export default function Home() {
  const league = getLeague();
  const rel = league.reliability;
  const b2b = league.fatigue;

  return (
    <>
      <h1>How much of a lineup&apos;s rating is real?</h1>
      <p className="lede">
        NBA coaches pick minutes from raw plus-minus. This project rebuilds every 5-man unit
        from the {league.season} play-by-play, then shows how certain each rating is, how much
        of it is luck, and which levers actually repeat.
      </p>

      <div className="grid">
        <div className="stat">
          <div className="k">Season</div>
          <div className="v">{league.season}</div>
          <div className="s">{league.games.toLocaleString()} games</div>
        </div>
        <div className="stat">
          <div className="k">Play actions parsed</div>
          <div className="v">{league.rows.toLocaleString()}</div>
          <div className="s">{league.stints.toLocaleString()} stints rebuilt</div>
        </div>
        <div className="stat">
          <div className="k">Lineup ratings repeat?</div>
          <div className="v">r = {rel.r.toFixed(2)}</div>
          <div className="s">odd vs even games, {rel.lineups} units</div>
        </div>
        <div className="stat">
          <div className="k">Back-to-back cost</div>
          <div className="v neg">{b2b.b2b_effect.toFixed(1)}</div>
          <div className="s">
            points per 100 · 90% band {b2b.b2b_lo.toFixed(1)} to {b2b.b2b_hi.toFixed(1)}
          </div>
        </div>
      </div>

      <h2>What we found</h2>
      <div className="panel">
        <ul className="tight">
          <li>
            <strong>Lineup net ratings barely repeat.</strong> Rating every unit in odd and
            even games gives a correlation of r = {rel.r.toFixed(2)}. Across units the raw
            ratings still spread about {rel.sd.toFixed(1)} points per 100 — that spread is
            almost all noise.
          </li>
          <li>
            <strong>A lineup needs about {league.min_poss.toLocaleString()} possessions</strong>{" "}
            before its noise band shrinks to ±5 points per 100. Most units never get there:
            the median in this check had {rel.median_poss} per half-season.
          </li>
          <li>
            <strong>Rest is the repeatable lever.</strong> Inside each player, a back-to-back
            costs {b2b.b2b_effect.toFixed(1)} points per 100 (90% band {b2b.b2b_lo.toFixed(1)}{" "}
            to {b2b.b2b_hi.toFixed(1)}). That is a decision a staff can act on tonight.
          </li>
          <li>
            <strong>Player impact is small next to the noise.</strong> Adjusted plus-minus
            (RAPM) predicts a held-out game&apos;s margin at r ={" "}
            {league.holdout.correlation.toFixed(2)}. One season is not enough to separate most
            players from their teammates.
          </li>
        </ul>
      </div>

      <h2>Teams</h2>
      <p className="small muted">
        Sorted by season net rating. &quot;Best unit&quot; is the most-shrunk 5-man rating. Open a
        team for its lineups, player impact and rest effects.
      </p>
      <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
        <table>
          <thead>
            <tr>
              <th>Team</th>
              <th>Conf</th>
              <th className="num">W–L</th>
              <th className="num">Net /100</th>
              <th className="num">Best unit</th>
            </tr>
          </thead>
          <tbody>
            {league.teams.map((t) => (
              <tr key={t.team}>
                <td>
                  <Link href={`/team/${t.team}`}>
                    <strong>{t.team}</strong> <span className="muted small">{t.name}</span>
                  </Link>
                </td>
                <td className="muted">{t.conference}</td>
                <td className="num">
                  {t.wins}–{t.losses}
                </td>
                <td className={`num ${t.net >= 0 ? "pos" : "neg"}`}>{signed(t.net)}</td>
                <td className={`num ${t.best_lineup_net >= 0 ? "pos" : "neg"}`}>
                  {signed(t.best_lineup_net)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer>
        Data: NBA play-by-play for {league.season}, open dump by shufinskiy/nba_data. Built with
        Python and Next.js. Not affiliated with the NBA.
      </footer>
    </>
  );
}
