import Link from "next/link";
import { getLeague, signed } from "@/lib/data";

export default function TeamsPage() {
  const league = getLeague();
  return (
    <div className="product-page">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Workspace / Teams</div>
          <h1 className="page-title">Team intelligence</h1>
          <p className="page-subtitle">
            Compare team-level performance and open a profile to set fives on the court board,
            check player impact, recent results and rest signals.
          </p>
        </div>
      </div>

      <div className="product-grid">
        <div className="product-card">
          <div className="k">Teams available</div>
          <div className="v">{league.teams.length}</div>
          <div className="s">Full sample coverage</div>
        </div>
        <div className="product-card">
          <div className="k">Games analysed</div>
          <div className="v">{league.games.toLocaleString()}</div>
          <div className="s">{league.season} regular season sample</div>
        </div>
        <div className="product-card">
          <div className="k">Lineup reliability</div>
          <div className="v">{league.reliability.r.toFixed(2)}</div>
          <div className="s">Split-half correlation</div>
        </div>
        <div className="product-card">
          <div className="k">Season</div>
          <div className="v">{league.season}</div>
          <div className="s">Historical dataset</div>
        </div>
      </div>

      <div className="product-panel">
        <div className="panel-head">
          <div>
            <h2>All teams</h2>
            <p>Sorted by net rating per 100 possessions.</p>
          </div>
          <span className="status-chip">Sample data</span>
        </div>
        <table className="product-table">
          <thead>
            <tr>
              <th>TEAM</th>
              <th>CONFERENCE</th>
              <th>RECORD</th>
              <th>NET / 100</th>
              <th>BEST UNIT</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {[...league.teams]
              .sort((a, b) => b.net - a.net)
              .map((t) => (
                <tr key={t.team}>
                  <td>
                    <Link href={`/team/${t.team}`}>{t.name}</Link>
                    <div className="small muted">{t.team}</div>
                  </td>
                  <td>{t.conference}</td>
                  <td>{t.wins}–{t.losses}</td>
                  <td className={t.net >= 0 ? "metric-positive" : "metric-negative"}>{signed(t.net)}</td>
                  <td>{signed(t.best_lineup_net)}</td>
                  <td><Link href={`/team/${t.team}`}>Court board →</Link></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
