import Link from "next/link";
import WelcomeTour from "@/components/WelcomeTour";
import LineupRequest from "@/components/LineupRequest";
import { getLeague, signed } from "@/lib/data";

export default function Dashboard() {
  const league = getLeague();
  const reliable = league.reliability;
  return (
    <div className="product-page">
      <WelcomeTour />
      <div className="page-head">
        <div>
          <div className="page-eyebrow">Workspace / Overview</div>
          <h1 className="page-title">Good evening, coach.</h1>
          <p className="page-subtitle">
            Your rotation intelligence workspace. Explore the sample season, compare team
            profiles and find lineup signals worth a closer look.
          </p>
        </div>
        <div className="page-head-side">
          <span className="status-chip">Historical sample loaded</span>
          <span className="small muted">NBA · {league.season} · {league.games.toLocaleString()} games</span>
          <Link href="/onboarding" className="btn btn-ghost btn-sm">Replay setup</Link>
        </div>
      </div>

      <div className="product-grid">
        <div className="product-card">
          <div className="k">Teams in sample</div>
          <div className="v">{league.teams.length}</div>
          <div className="s">League-wide coverage</div>
        </div>
        <div className="product-card">
          <div className="k">Play actions</div>
          <div className="v">{(league.rows / 1000).toFixed(1)}k</div>
          <div className="s">Rebuilt from play-by-play</div>
        </div>
        <div className="product-card">
          <div className="k">Lineup repeatability</div>
          <div className="v">r = {reliable.r.toFixed(2)}</div>
          <div className="s">Odd vs even game split</div>
        </div>
        <div className="product-card">
          <div className="k">Back-to-back effect</div>
          <div className="v">{signed(league.fatigue.b2b_effect)}</div>
          <div className="s">Points per 100 possessions</div>
        </div>
      </div>

      <LineupRequest teams={league.teams.map((team) => ({ team: team.team, name: team.name, net: team.net }))} />

      <div className="product-panel">
        <div className="panel-head">
          <div>
            <h2>Team performance snapshot</h2>
            <p>Teams ranked by season net rating. Open a team to see its court board, lineup and player signals.</p>
          </div>
          <Link className="panel-link" href="/teams">All teams ↗</Link>
        </div>
        <table className="product-table">
          <thead>
            <tr>
              <th>TEAM</th>
              <th>RECORD</th>
              <th>NET / 100</th>
              <th>TOP LINEUP</th>
              <th>PROFILE</th>
            </tr>
          </thead>
          <tbody>
            {[...league.teams]
              .sort((a, b) => b.net - a.net)
              .slice(0, 10)
              .map((t) => (
                <tr key={t.team}>
                  <td>
                    <Link href={`/team/${t.team}`}>{t.name}</Link>
                    <div className="small muted">{t.team} · {t.conference}</div>
                  </td>
                  <td>{t.wins}–{t.losses}</td>
                  <td className={t.net >= 0 ? "metric-positive" : "metric-negative"}>{signed(t.net)}</td>
                  <td>{signed(t.best_lineup_net)}</td>
                  <td><Link href={`/team/${t.team}`}>View board →</Link></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="product-grid" style={{ marginTop: 18 }}>
        <Link className="product-card card-link" href="/lineups">
          <div className="k">Explore combinations</div>
          <div className="v">Lineups ↗</div>
          <div className="s">Compare five-player units and confidence bands.</div>
        </Link>
        <Link className="product-card card-link" href="/players">
          <div className="k">Individual impact</div>
          <div className="v">Players ↗</div>
          <div className="s">Review RAPM estimates and on/off context.</div>
        </Link>
        <Link className="product-card card-link" href="/rotation">
          <div className="k">Workload signals</div>
          <div className="v">Rotation ↗</div>
          <div className="s">Inspect minutes, rest and fatigue indicators.</div>
        </Link>
        <Link className="product-card card-link" href="/method">
          <div className="k">Trust the numbers</div>
          <div className="v">Method ↗</div>
          <div className="s">Understand the models and their limits.</div>
        </Link>
      </div>
    </div>
  );
}
