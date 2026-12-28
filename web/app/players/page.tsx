import Link from "next/link";
import { getLeague, getTeam, signed } from "@/lib/data";

export default function PlayersPage() {
  const league = getLeague();
  const rows = league.teams
    .flatMap((t) => getTeam(t.team).players.map((p) => ({ team: t.team, teamName: t.name, ...p })))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 60);
  return (
    <div className="product-page">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Workspace / Player impact</div>
          <h1 className="page-title">Player impact, in context.</h1>
          <p className="page-subtitle">
            Review adjusted plus-minus estimates alongside minutes and team context. RAPM is an
            estimate, not a standalone verdict on player quality.
          </p>
        </div>
      </div>

      <div className="product-grid">
        <div className="product-card">
          <div className="k">Players shown</div>
          <div className="v">{rows.length}</div>
          <div className="s">Highest-minute sample</div>
        </div>
        <div className="product-card">
          <div className="k">Model</div>
          <div className="v">RAPM</div>
          <div className="s">Ridge-adjusted plus-minus</div>
        </div>
        <div className="product-card">
          <div className="k">Holdout correlation</div>
          <div className="v">{league.holdout.correlation.toFixed(2)}</div>
          <div className="s">Out-of-sample prediction</div>
        </div>
        <div className="product-card">
          <div className="k">Season</div>
          <div className="v">{league.season}</div>
          <div className="s">Historical data window</div>
        </div>
      </div>

      <div className="product-panel">
        <div className="panel-head">
          <div>
            <h2>Player impact index</h2>
            <p>Sorted by minutes played; compare impact estimates within their team context.</p>
          </div>
          <span className="status-chip">Model estimates</span>
        </div>
        <table className="product-table">
          <thead>
            <tr>
              <th>PLAYER</th>
              <th>TEAM</th>
              <th>MINUTES</th>
              <th>RAPM / 100</th>
              <th>ON / OFF</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={p.team + "-" + p.id + "-" + i}>
                <td>{p.name}</td>
                <td><Link href={`/team/${p.team}`}>{p.teamName}</Link></td>
                <td>{p.minutes.toFixed(0)}</td>
                <td className={p.rapm >= 0 ? "metric-positive" : "metric-negative"}>{signed(p.rapm)}</td>
                <td>{p.on_off === null ? "—" : signed(p.on_off)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
