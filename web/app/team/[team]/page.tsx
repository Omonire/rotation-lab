import Link from "next/link";
import { getTeam, signed, teamCodes } from "@/lib/data";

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
  const mostUsed = team.lineups.reduce((a, b) => (b.minutes > a.minutes ? b : a), team.lineups[0]);
  const curveMax = Math.max(...b2b.rest_curve.map((c) => Math.abs(c.net)), 1);

  return (
    <>
      <div className="crumb">
        <Link href="/">All teams</Link> / {team.team}
      </div>
      <h1>
        {team.name} <span className="muted small">{team.season}</span>
      </h1>
      <p className="lede">
        {team.wins}–{team.losses} · net rating {signed(team.net)} per 100 · {team.conference} ·{" "}
        {team.division}
      </p>

      <div className="headline">{team.headline}</div>

      <div className="grid">
        <div className="stat">
          <div className="k">Lineup ratings repeat?</div>
          <div className="v">r = {rel.r.toFixed(2)}</div>
          <div className="s">{rel.lineups} units rated in both halves</div>
        </div>
        <div className="stat">
          <div className="k">Back-to-back cost</div>
          <div className={`v ${b2b.b2b_effect >= 0 ? "pos" : "neg"}`}>
            {signed(b2b.b2b_effect)}
          </div>
          <div className="s">
            90% band {signed(b2b.b2b_lo)} to {signed(b2b.b2b_hi)}
          </div>
        </div>
        <div className="stat">
          <div className="k">Most-used five</div>
          <div className="v">{signed(mostUsed.net_raw)}</div>
          <div className="s">
            {mostUsed.poss.toLocaleString()} possessions · ±{(mostUsed.hi - mostUsed.lo).toFixed(1)}{" "}
            band
          </div>
        </div>
        <div className="stat">
          <div className="k">Possessions to trust a unit</div>
          <div className="v">{team.min_poss.toLocaleString()}</div>
          <div className="s">for a ±5 points per 100 band</div>
        </div>
      </div>

      <h2>Most-used units</h2>
      <p className="small muted">
        Net rating per 100 possessions. The bar is the 90% noise band for that many possessions;
        the dot is the raw rating. Where the band crosses zero, the sign of the rating is unknown.
      </p>
      <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
        <table>
          <thead>
            <tr>
              <th>Five</th>
              <th className="num">Min</th>
              <th className="num">Poss</th>
              <th className="num">Net</th>
              <th className="num">OFF</th>
              <th className="num">DEF</th>
              <th>90% band</th>
              <th className="num">Shrunk</th>
            </tr>
          </thead>
          <tbody>
            {team.lineups.map((l, i) => (
              <tr key={i}>
                <td>
                  <div className="unit">
                    {l.players.map((p) => (
                      <span className="pill" key={p.id}>
                        {p.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="num">{l.minutes.toFixed(0)}</td>
                <td className="num">{l.poss.toFixed(0)}</td>
                <td className={`num ${l.net_raw >= 0 ? "pos" : "neg"}`}>{signed(l.net_raw)}</td>
                <td className="num muted">{l.off.toFixed(1)}</td>
                <td className="num muted">{l.def.toFixed(1)}</td>
                <td>
                  <Band lo={l.lo} hi={l.hi} value={l.net_raw} />
                </td>
                <td className={`num ${l.net_adj >= 0 ? "pos" : "neg"}`}>{signed(l.net_adj)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">
        &ldquo;Shrunk&rdquo; pulls each rating toward the team average by how few possessions it
        had, so a lucky 60-possession unit cannot outrank a 600-possession one.
      </p>

      <h2>Player impact (RAPM)</h2>
      <p className="small muted">
        Ridge regression on every stint: +1 for a team&apos;s players, −1 for the opponent&apos;s,
        with a home control. This removes teammate and opponent quality. The bar is a 90% band.
      </p>
      <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
        <table>
          <thead>
            <tr>
              <th>Player</th>
              <th className="num">Min</th>
              <th className="num">RAPM /100</th>
              <th>90% band</th>
              <th className="num">On/off</th>
            </tr>
          </thead>
          <tbody>
            {team.players.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td className="num">{p.minutes.toFixed(0)}</td>
                <td className={`num ${p.rapm >= 0 ? "pos" : "neg"}`}>{signed(p.rapm)}</td>
                <td>
                  <Band lo={p.lo ?? p.rapm} hi={p.hi ?? p.rapm} value={p.rapm} />
                </td>
                <td className={`num ${(p.on_off ?? 0) >= 0 ? "pos" : "neg"}`}>
                  {p.on_off === null ? "–" : signed(p.on_off)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Rest and load</h2>
      <div className="two">
        <div className="panel">
          <h3>Net rating by days of rest</h3>
          {b2b.rest_curve.map((c) => (
            <div key={c.label} style={{ margin: "10px 0" }}>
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
            Every player counts once per game. Negatives mean the team was outscored while he
            was on the floor.
          </p>
        </div>
        <div className="panel">
          <h3>What this means</h3>
          <ul className="tight">
            <li>
              Back-to-back: <strong>{signed(b2b.b2b_effect)}</strong> points per 100 (90% band{" "}
              {signed(b2b.b2b_lo)} to {signed(b2b.b2b_hi)}).
            </li>
            <li>
              Each extra 10 minutes over the last three games:{" "}
              <strong>{signed(b2b.minutes_effect_per_10)}</strong> ±{" "}
              {(1.645 * b2b.minutes_se).toFixed(1)}.
            </li>
            <li>
              Sample: {b2b.player_games.toLocaleString()} player-games across {b2b.players}{" "}
              players.
            </li>
            <li className="muted small">
              The model removes each player&apos;s own average, so this is a within-player effect,
              not &ldquo;good players play well&rdquo;.
            </li>
          </ul>
        </div>
      </div>

      <h2>Recent games</h2>
      <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th className="num">Points</th>
              <th className="num">Allowed</th>
              <th className="num">Margin</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {team.games.slice(-8).reverse().map((g) => (
              <tr key={g.date}>
                <td>{g.date}</td>
                <td className="num">{g.points}</td>
                <td className="num">{g.allowed}</td>
                <td className={`num ${g.points - g.allowed >= 0 ? "pos" : "neg"}`}>
                  {signed(g.points - g.allowed, 0)}
                </td>
                <td className={g.win ? "pos" : "neg"}>{g.win ? "Win" : "Loss"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
