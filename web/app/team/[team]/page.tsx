import Link from "next/link";
import TeamLineups from "@/components/TeamLineups";
import { getTeam, signed, teamCodes } from "@/lib/data";
import { teamColors } from "@/lib/teams";

export function generateStaticParams() {
  return teamCodes().map((team) => ({ team }));
}

const SCALE = 30; // points per 100 drawn on each side of zero

function Band({ lo, hi, value }: { lo: number; hi: number; value: number }) {
  const clamp = (v: number) => Math.max(-SCALE, Math.min(SCALE, v));
  const pct = (v: number) => ((clamp(v) + SCALE) / (2 * SCALE)) * 100;
  const left = pct(lo);
  const width = Math.max(1.5, pct(hi) - left);
  return (
    <div className="band" title={`90% band ${signed(lo)} to ${signed(hi)}`}>
      <div className="zero" style={{ left: "50%" }} />
      <div className="range" style={{ left: `${left}%`, width: `${width}%` }} />
      <div
        className="dot"
        style={{
          left: `${pct(value)}%`,
          background: value >= 0 ? "var(--good)" : "var(--bad)",
        }}
      />
    </div>
  );
}

export default async function TeamPage({ params }: { params: Promise<{ team: string }> }) {
  const { team: code } = await params;
  const team = getTeam(code.toUpperCase());
  const b2b = team.fatigue;
  const rel = team.reliability;
  const palette = teamColors(team.team);
  const mostUsed = team.lineups.reduce((a, b) => (b.minutes > a.minutes ? b : a), team.lineups[0]);
  const curveMax = Math.max(...b2b.rest_curve.map((c) => Math.abs(c.net)), 1);
  const sortedLineups = [...team.lineups].sort((a, b) => b.minutes - a.minutes);

  return (
    <div className="product-page">
      <div className="crumb">
        <Link href="/teams">Teams</Link> / {team.team}
      </div>

      <div
        className="team-banner"
        style={{
          background: `linear-gradient(120deg, ${palette.primary}33, rgba(16,20,27,0.9) 55%), linear-gradient(180deg, #121821, #0d1219)`,
          borderColor: `${palette.secondary}33`,
        }}
      >
        <div>
          <div className="page-eyebrow">Team profile · {team.season}</div>
          <h1 className="page-title">{team.name}</h1>
          <p className="page-subtitle">
            {team.wins}–{team.losses} · net rating {signed(team.net)} per 100 · {team.conference} ·{" "}
            {team.division}
          </p>
        </div>
        <div className="team-banner-side">
          <span className="team-badge" style={{ background: palette.primary, borderColor: palette.secondary, color: "#fff" }}>
            {team.team}
          </span>
          <div className="team-banner-btns">
            <Link href="/teams" className="btn btn-ghost btn-sm">← All teams</Link>
            <Link href="/lineups" className="btn btn-ghost btn-sm">Lineup explorer</Link>
          </div>
        </div>
      </div>

      <div className="headline">{team.headline}</div>

      <div className="product-grid">
        <div className="product-card">
          <div className="k">Lineup ratings repeat?</div>
          <div className="v">r = {rel.r.toFixed(2)}</div>
          <div className="s">{rel.lineups} units rated in both halves</div>
        </div>
        <div className="product-card">
          <div className="k">Back-to-back cost</div>
          <div className={`v ${b2b.b2b_effect >= 0 ? "metric-positive" : "metric-negative"}`}>
            {signed(b2b.b2b_effect)}
          </div>
          <div className="s">90% band {signed(b2b.b2b_lo)} to {signed(b2b.b2b_hi)}</div>
        </div>
        <div className="product-card">
          <div className="k">Most-used five</div>
          <div className={`v ${mostUsed.net_raw >= 0 ? "metric-positive" : "metric-negative"}`}>
            {signed(mostUsed.net_raw)}
          </div>
          <div className="s">
            {mostUsed.poss.toLocaleString()} possessions · ±{(mostUsed.hi - mostUsed.lo).toFixed(1)} band
          </div>
        </div>
        <div className="product-card">
          <div className="k">Possessions to trust a unit</div>
          <div className="v">{team.min_poss.toLocaleString()}</div>
          <div className="s">For a ±5 points per 100 band</div>
        </div>
      </div>

      <div className="section-label">
        <div>
          <div className="page-eyebrow">Court board</div>
          <h2 className="section-h2">The five, on the floor.</h2>
          <p className="section-sub">
            Pick a unit and see it drawn as jerseys on a half court. Numbers are roster numbers
            assigned for display; positions are the five slots on the board.
          </p>
        </div>
      </div>
      <TeamLineups teamCode={team.team} teamName={team.name} lineups={sortedLineups} />

      <div className="section-label">
        <div>
          <div className="page-eyebrow">Most-used units</div>
          <h2 className="section-h2">Every five in the sample.</h2>
          <p className="section-sub">
            Net rating per 100 possessions. The bar is the 90% noise band for that many
            possessions; the dot is the raw rating. Where the band crosses zero, the sign of the
            rating is unknown.
          </p>
        </div>
      </div>
      <div className="product-panel table-scroll">
        <table className="product-table">
          <thead>
            <tr>
              <th>FIVE</th>
              <th className="num">MIN</th>
              <th className="num">POSS</th>
              <th className="num">NET</th>
              <th className="num">OFF</th>
              <th className="num">DEF</th>
              <th>90% BAND</th>
              <th className="num">SHRUNK</th>
            </tr>
          </thead>
          <tbody>
            {sortedLineups.map((l, i) => (
              <tr key={i}>
                <td>
                  <div className="unit">
                    {l.players.map((p) => (
                      <span className="pill" key={p.id}>{p.name}</span>
                    ))}
                  </div>
                </td>
                <td className="num">{l.minutes.toFixed(0)}</td>
                <td className="num">{l.poss.toFixed(0)}</td>
                <td className={`num ${l.net_raw >= 0 ? "metric-positive" : "metric-negative"}`}>{signed(l.net_raw)}</td>
                <td className="num muted">{l.off.toFixed(1)}</td>
                <td className="num muted">{l.def.toFixed(1)}</td>
                <td><Band lo={l.lo} hi={l.hi} value={l.net_raw} /></td>
                <td className={`num ${l.net_adj >= 0 ? "metric-positive" : "metric-negative"}`}>{signed(l.net_adj)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">
        &ldquo;Shrunk&rdquo; pulls each rating toward the team average by how few possessions it
        had, so a lucky 60-possession unit cannot outrank a 600-possession one.
      </p>

      <div className="section-label">
        <div>
          <div className="page-eyebrow">Player impact</div>
          <h2 className="section-h2">RAPM, with its band.</h2>
          <p className="section-sub">
            Ridge regression on every stint: +1 for a team&apos;s players, −1 for the
            opponent&apos;s, with a home control. This removes teammate and opponent quality. The
            bar is a 90% band.
          </p>
        </div>
      </div>
      <div className="product-panel table-scroll">
        <table className="product-table">
          <thead>
            <tr>
              <th>PLAYER</th>
              <th className="num">MIN</th>
              <th className="num">RAPM / 100</th>
              <th>90% BAND</th>
              <th className="num">ON / OFF</th>
            </tr>
          </thead>
          <tbody>
            {team.players.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td className="num">{p.minutes.toFixed(0)}</td>
                <td className={`num ${p.rapm >= 0 ? "metric-positive" : "metric-negative"}`}>{signed(p.rapm)}</td>
                <td><Band lo={p.lo ?? p.rapm} hi={p.hi ?? p.rapm} value={p.rapm} /></td>
                <td className={`num ${(p.on_off ?? 0) >= 0 ? "metric-positive" : "metric-negative"}`}>
                  {p.on_off === null ? "–" : signed(p.on_off)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-label">
        <div>
          <div className="page-eyebrow">Rest and load</div>
          <h2 className="section-h2">What the rest days say.</h2>
        </div>
      </div>
      <div className="two">
        <div className="product-panel pad">
          <h3>Net rating by days of rest</h3>
          {b2b.rest_curve.map((c) => (
            <div key={c.label} style={{ margin: "12px 0" }}>
              <div className="small muted" style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{c.label}</span>
                <span>{signed(c.net)}</span>
              </div>
              <div className="bar">
                <span
                  style={{
                    width: `${(Math.abs(c.net) / curveMax) * 100}%`,
                    background: c.net >= 0 ? "var(--good)" : "var(--bad)",
                  }}
                />
              </div>
            </div>
          ))}
          <p className="note">
            Every player counts once per game. Negatives mean the team was outscored while he was
            on the floor.
          </p>
        </div>
        <div className="product-panel pad">
          <h3>What this means</h3>
          <ul className="tight">
            <li>
              Back-to-back: <strong>{signed(b2b.b2b_effect)}</strong> points per 100 (90% band{" "}
              {signed(b2b.b2b_lo)} to {signed(b2b.b2b_hi)}).
            </li>
            <li>
              Each extra 10 minutes over the last three games:{" "}
              <strong>{signed(b2b.minutes_effect_per_10)}</strong> ± {(1.645 * b2b.minutes_se).toFixed(1)}.
            </li>
            <li>
              Sample: {b2b.player_games.toLocaleString()} player-games across {b2b.players} players.
            </li>
            <li className="muted small">
              The model removes each player&apos;s own average, so this is a within-player effect,
              not &ldquo;good players play well&rdquo;.
            </li>
          </ul>
        </div>
      </div>

      <div className="section-label">
        <div>
          <div className="page-eyebrow">Recent games</div>
          <h2 className="section-h2">Last eight results.</h2>
        </div>
      </div>
      <div className="product-panel table-scroll">
        <table className="product-table">
          <thead>
            <tr>
              <th>DATE</th>
              <th className="num">POINTS</th>
              <th className="num">ALLOWED</th>
              <th className="num">MARGIN</th>
              <th>RESULT</th>
            </tr>
          </thead>
          <tbody>
            {team.games.slice(-8).reverse().map((g) => (
              <tr key={g.date}>
                <td>{g.date}</td>
                <td className="num">{g.points}</td>
                <td className="num">{g.allowed}</td>
                <td className={`num ${g.points - g.allowed >= 0 ? "metric-positive" : "metric-negative"}`}>
                  {signed(g.points - g.allowed, 0)}
                </td>
                <td className={g.win ? "metric-positive" : "metric-negative"}>{g.win ? "Win" : "Loss"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
