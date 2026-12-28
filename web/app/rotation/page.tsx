import Link from "next/link";
import { getLeague, getTeam } from "@/lib/data";

export default function RotationPage() {
  const league = getLeague();
  const rows = league.teams
    .flatMap((t) => getTeam(t.team).players.map((p) => ({ team: t.team, teamName: t.name, ...p })))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 40);
  return (
    <div className="product-page">
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Workspace / Rotation signals</div>
          <h1 className="page-title">Manage the load. Read the signals.</h1>
          <p className="page-subtitle">
            A research view of player minutes and rest effects. Use these indicators to frame
            questions about workload — not as automated coaching instructions.
          </p>
        </div>
      </div>

      <div className="product-grid">
        <div className="product-card">
          <div className="k">Back-to-back effect</div>
          <div className="v">{league.fatigue.b2b_effect.toFixed(1)}</div>
          <div className="s">Points per 100 possessions</div>
        </div>
        <div className="product-card">
          <div className="k">90% interval</div>
          <div className="v" style={{ fontSize: 21 }}>
            {league.fatigue.b2b_lo.toFixed(1)} to {league.fatigue.b2b_hi.toFixed(1)}
          </div>
          <div className="s">Model uncertainty range</div>
        </div>
        <div className="product-card">
          <div className="k">Player-games</div>
          <div className="v">{league.fatigue.player_games.toLocaleString()}</div>
          <div className="s">Observations in fatigue model</div>
        </div>
        <div className="product-card">
          <div className="k">Players</div>
          <div className="v">{league.fatigue.players}</div>
          <div className="s">Included in workload sample</div>
        </div>
      </div>

      <div className="product-panel">
        <div className="panel-head">
          <div>
            <h2>Rest curve</h2>
            <p>Team net rating by days of rest, across the sample season.</p>
          </div>
          <span className="status-chip">Historical sample</span>
        </div>
        <div className="rest-grid">
          {league.fatigue.rest_curve.map((c) => (
            <div className="rest-cell" key={c.label}>
              <span>{c.label}</span>
              <strong className={c.net >= 0 ? "metric-positive" : "metric-negative"}>
                {c.net >= 0 ? "+" : ""}{c.net.toFixed(1)}
              </strong>
              <small>{c.n.toLocaleString()} player-games</small>
            </div>
          ))}
        </div>
      </div>

      <div className="product-panel" style={{ marginTop: 22 }}>
        <div className="panel-head">
          <div>
            <h2>Minutes and player context</h2>
            <p>Open team profiles for rest curves and game-level context.</p>
          </div>
          <span className="status-chip">Historical sample</span>
        </div>
        <table className="product-table">
          <thead>
            <tr>
              <th>PLAYER</th>
              <th>TEAM</th>
              <th>MINUTES</th>
              <th>RAPM / 100</th>
              <th>TEAM PROFILE</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={p.team + "-" + p.id + "-" + i}>
                <td>{p.name}</td>
                <td>{p.teamName}</td>
                <td>{p.minutes.toFixed(0)}</td>
                <td className={p.rapm >= 0 ? "metric-positive" : "metric-negative"}>{p.rapm.toFixed(1)}</td>
                <td><Link href={`/team/${p.team}`}>Rest & load ↗</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
