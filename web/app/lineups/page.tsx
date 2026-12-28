import Link from "next/link";
import CourtBoard from "@/components/CourtBoard";
import { getLeague, getTeam, signed } from "@/lib/data";

export default function LineupsPage() {
  const league = getLeague();
  const rows = league.teams
    .flatMap((t) =>
      getTeam(t.team).lineups.slice(0, 12).map((l) => ({ team: t.team, name: t.name, ...l }))
    )
    .sort((a, b) => b.net_adj - a.net_adj)
    .slice(0, 40);
  const top = rows[0];
  const topTeam = getTeam(top.team);

  return (
    <div className="product-page">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Workspace / Lineup explorer</div>
          <h1 className="page-title">Five players. One unit.</h1>
          <p className="page-subtitle">
            Explore the strongest observed five-player combinations in the historical sample.
            Ratings are shrunk toward team averages to reduce small-sample noise.
          </p>
        </div>
      </div>

      <div className="product-grid">
        <div className="product-card">
          <div className="k">Units displayed</div>
          <div className="v">{rows.length}</div>
          <div className="s">Top units across all teams</div>
        </div>
        <div className="product-card">
          <div className="k">Minimum sample</div>
          <div className="v">{league.min_poss.toLocaleString()}</div>
          <div className="s">For a ±5 point band</div>
        </div>
        <div className="product-card">
          <div className="k">Reliability</div>
          <div className="v">{league.reliability.r.toFixed(2)}</div>
          <div className="s">Split-half correlation</div>
        </div>
        <div className="product-card">
          <div className="k">Metric</div>
          <div className="v">Net / 100</div>
          <div className="s">Possession-adjusted margin</div>
        </div>
      </div>

      <div className="board-layout">
        <div className="board-stage">
          <div className="board-stage-head">
            <div>
              <div className="page-eyebrow">Top adjusted unit</div>
              <h3 className="board-title">{top.name}</h3>
              <p className="small muted">{top.team} · {top.players.map((p) => p.name).join(" · ")}</p>
            </div>
            <span className={`board-net ${top.net_adj >= 0 ? "metric-positive" : "metric-negative"}`}>
              {signed(top.net_adj)} <small>adj. net</small>
            </span>
          </div>
          <CourtBoard teamCode={topTeam.team} players={top.players} />
          <div className="board-meta">
            <div><span>Raw net</span><strong>{signed(top.net_raw)}</strong></div>
            <div><span>Adjusted</span><strong>{signed(top.net_adj)}</strong></div>
            <div><span>Minutes</span><strong>{top.minutes.toFixed(0)}</strong></div>
            <div><span>Possessions</span><strong>{top.poss.toFixed(0)}</strong></div>
            <div><span>90% band</span><strong>{signed(top.lo)} to {signed(top.hi)}</strong></div>
          </div>
          <p className="board-note">
            Jersey numbers are roster numbers assigned for display. The dataset has no
            jersey-number field.
          </p>
        </div>
        <div className="side-panel">
          <div className="panel-head">
            <div>
              <h2>How to read the board</h2>
              <p>Three checks before you trust a five.</p>
            </div>
          </div>
          <ul className="tips-list">
            <li>
              <strong>Look at the band first.</strong>
              If the 90% band crosses zero, the sign of the rating is unknown.
            </li>
            <li>
              <strong>Check the possessions.</strong>
              A unit needs about {league.min_poss.toLocaleString()} possessions before the band
              narrows to ±5 per 100. Most units never get there.
            </li>
            <li>
              <strong>Use the adjusted number.</strong>
              Shrinkage pulls small samples toward the team average.
            </li>
          </ul>
          <Link href={`/team/${top.team}`} className="btn btn-primary btn-block">
            Open {top.team} court board →
          </Link>
        </div>
      </div>

      <div className="product-panel" style={{ marginTop: 22 }}>
        <div className="panel-head">
          <div>
            <h2>Highest adjusted lineup ratings</h2>
            <p>Historical results, not a live recommendation or guarantee of future performance.</p>
          </div>
          <span className="status-chip">Ranked sample</span>
        </div>
        <table className="product-table">
          <thead>
            <tr>
              <th>TEAM</th>
              <th>FIVE-PLAYER UNIT</th>
              <th>MINUTES</th>
              <th>POSSESSIONS</th>
              <th>RAW NET</th>
              <th>SHRUNK NET</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l, i) => (
              <tr key={l.team + "-" + i}>
                <td>
                  <Link href={`/team/${l.team}`}>{l.team}</Link>
                  <div className="small muted">{l.name}</div>
                </td>
                <td>{l.players.map((p) => p.name).join(" · ")}</td>
                <td>{l.minutes.toFixed(0)}</td>
                <td>{l.poss.toFixed(0)}</td>
                <td>{signed(l.net_raw)}</td>
                <td className={l.net_adj >= 0 ? "metric-positive" : "metric-negative"}>{signed(l.net_adj)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
