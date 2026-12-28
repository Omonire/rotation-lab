import Link from "next/link";
import CourtBoard from "@/components/CourtBoard";
import { getLeague, getTeam, signed } from "@/lib/data";

export default function Home() {
  const league = getLeague();
  const showcaseRow = [...league.teams].sort((a, b) => b.best_lineup_net - a.best_lineup_net)[0];
  const showcaseTeam = getTeam(showcaseRow.team);
  const showcaseLineup = [...showcaseTeam.lineups].sort((a, b) => b.net_adj - a.net_adj)[0];
  const rel = league.reliability;

  const features = [
    {
      icon: "🏀",
      title: "Court board",
      body: "Every five drawn as jerseys on a half court, with a roster number, a position and a name plate in team colors.",
      href: `/team/${showcaseRow.team}`,
      cta: "See a team board",
    },
    {
      icon: "📊",
      title: "Lineup explorer",
      body: "Rank five-player units by adjusted net rating. Each one carries a 90% noise band so a lucky small sample cannot fool you.",
      href: "/lineups",
      cta: "Explore lineups",
    },
    {
      icon: "⚡",
      title: "Player impact",
      body: "Ridge-adjusted plus-minus for every player, with on/off context. It is an estimate, shown with its uncertainty.",
      href: "/players",
      cta: "Open player index",
    },
    {
      icon: "🔋",
      title: "Load and rest",
      body: "Back-to-backs, rest days and heavy minutes. The one lever that repeats in this sample is rest.",
      href: "/rotation",
      cta: "Read the rest signals",
    },
  ];

  const steps = [
    {
      n: "01",
      title: "Pick a team",
      body: "Start from any of the 30 teams. The onboarding flow sets your team and opens its court board first.",
    },
    {
      n: "02",
      title: "Set your five",
      body: "Tap any unit in the lineup list. The half court redraws with five jerseys, numbers and names.",
    },
    {
      n: "03",
      title: "Read the signal",
      body: "Check the noise band, the minutes and the rest curve. Decide what is signal and what is luck before you act.",
    },
  ];

  return (
    <div className="landing">
      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="live-dot" /> Basketball rotation intelligence
            </div>
            <h1>
              See the game in <em>fives.</em>
            </h1>
            <p className="lede">
              Rotation Lab turns one NBA season of play-by-play into a clear view of the floor.
              Set any five on a half-court board. See the rating, the noise band and the rest
              signal together. Stop guessing from raw plus-minus.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href="/onboarding">
                Start onboarding →
              </Link>
              <Link className="btn btn-ghost btn-lg" href="/dashboard">
                Open the workspace
              </Link>
            </div>
            <div className="hero-trust">
              <span>{league.teams.length} teams</span>
              <i />
              <span>{league.games.toLocaleString()} games</span>
              <i />
              <span>{league.rows.toLocaleString()} plays</span>
              <i />
              <span>No account needed</span>
            </div>
          </div>

          <div className="hero-board">
            <div className="hero-board-frame">
              <div className="hero-board-bar">
                <span className="preview-dot" />
                <span className="preview-dot" />
                <span className="preview-dot" />
                <span className="hero-board-url">rotationlab / court board</span>
                <span className="status-chip">Sample data</span>
              </div>
              <div className="hero-board-body">
                <div className="hero-board-meta">
                  <div>
                    <span className="page-eyebrow">Top rated unit</span>
                    <h3>{showcaseTeam.name}</h3>
                  </div>
                  <span className={`board-net ${showcaseLineup.net_raw >= 0 ? "metric-positive" : "metric-negative"}`}>
                    {signed(showcaseLineup.net_raw)} <small>net / 100</small>
                  </span>
                </div>
                <CourtBoard teamCode={showcaseTeam.team} players={showcaseLineup.players} />
                <div className="hero-board-strip">
                  <div>
                    <span>Adjusted</span>
                    <strong className={showcaseLineup.net_adj >= 0 ? "metric-positive" : "metric-negative"}>
                      {signed(showcaseLineup.net_adj)}
                    </strong>
                  </div>
                  <div>
                    <span>Minutes</span>
                    <strong>{showcaseLineup.minutes.toFixed(0)}</strong>
                  </div>
                  <div>
                    <span>Possessions</span>
                    <strong>{showcaseLineup.poss.toFixed(0)}</strong>
                  </div>
                  <div>
                    <span>90% band</span>
                    <strong>
                      {signed(showcaseLineup.lo)} to {signed(showcaseLineup.hi)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proof strip */}
      <section className="proof">
        <div className="section-inner proof-grid">
          <div className="proof-item">
            <div className="proof-k">Lineup repeatability</div>
            <div className="proof-v">r = {rel.r.toFixed(2)}</div>
            <div className="proof-s">Odd vs even games. Most of the spread is noise.</div>
          </div>
          <div className="proof-item">
            <div className="proof-k">Possessions to trust a unit</div>
            <div className="proof-v">{league.min_poss.toLocaleString()}</div>
            <div className="proof-s">Before the band narrows to ±5 points per 100.</div>
          </div>
          <div className="proof-item">
            <div className="proof-k">Back-to-back cost</div>
            <div className="proof-v">{signed(league.fatigue.b2b_effect)}</div>
            <div className="proof-s">Points per 100, within the same player.</div>
          </div>
          <div className="proof-item">
            <div className="proof-k">RAPM holdout</div>
            <div className="proof-v">r = {league.holdout.correlation.toFixed(2)}</div>
            <div className="proof-s">Out-of-sample. Reported as it is.</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="section-inner">
          <div className="section-head">
            <span className="kicker">What is inside</span>
            <h2>
              A whole coaching suite, <em>built around the five.</em>
            </h2>
            <p>
              Football has the tactics board with the XI and the shirts. Basketball deserves the
              same. Rotation Lab starts there, then adds the numbers behind it.
            </p>
          </div>
          <div className="feature-grid">
            {features.map((f, i) => (
              <Link href={f.href} className="feature-card" key={f.title}>
                <div className="feature-top">
                  <span className="feature-ico" aria-hidden="true">{f.icon}</span>
                  <span className="feature-index">0{i + 1}</span>
                </div>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
                <span className="feature-link">{f.cta} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section-alt">
        <div className="section-inner">
          <div className="section-head">
            <span className="kicker">How it works</span>
            <h2>
              From box score to <em>court board</em> in three moves.
            </h2>
          </div>
          <div className="steps-grid">
            {steps.map((s) => (
              <div className="step-card" key={s.n}>
                <span className="step-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Honesty band */}
      <section className="section">
        <div className="section-inner honesty">
          <div className="honesty-copy">
            <span className="kicker">No false certainty</span>
            <h2>We show the noise, not just the number.</h2>
            <p>
              Raw plus-minus is loud. A five can look great over 60 possessions and be average
              over 600. Rotation Lab was built on one rule: every rating carries its confidence
              band, and every method is written in plain words.
            </p>
            <ul className="check-list">
              <li>Shrunk lineup ratings so small samples cannot top the table.</li>
              <li>90% bands on every lineup and player estimate.</li>
              <li>Full method page with limits and credit.</li>
            </ul>
            <Link className="btn btn-ghost" href="/method">
              Read the method →
            </Link>
          </div>
          <div className="honesty-card">
            <div className="honesty-row">
              <span>Spread of raw lineup ratings</span>
              <strong>{rel.sd.toFixed(1)} pts / 100</strong>
            </div>
            <div className="honesty-row">
              <span>Split-half correlation</span>
              <strong>r = {rel.r.toFixed(2)}</strong>
            </div>
            <div className="honesty-row">
              <span>Units tested in both halves</span>
              <strong>{rel.lineups}</strong>
            </div>
            <div className="honesty-row">
              <span>Back-to-back, 90% band</span>
              <strong>
                {signed(league.fatigue.b2b_lo)} to {signed(league.fatigue.b2b_hi)}
              </strong>
            </div>
            <p className="honesty-note">
              Season {league.season}. One season, regular season only, no tracking data.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="section-inner">
          <div className="cta-band">
            <div>
              <span className="kicker">Ready when you are</span>
              <h2>Set your first five on the board.</h2>
              <p>Pick a team, meet the tools, and open its court board in about a minute.</p>
            </div>
            <div className="cta-actions">
              <Link className="btn btn-primary btn-lg" href="/onboarding">
                Start onboarding →
              </Link>
              <Link className="btn btn-dark btn-lg" href="/dashboard">
                Open workspace
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
