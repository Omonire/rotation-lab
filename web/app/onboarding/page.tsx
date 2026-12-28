"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CourtBoard from "@/components/CourtBoard";
import { teamColors } from "@/lib/teams";

type LeagueRow = { team: string; name: string; conference: string; wins: number; losses: number; net: number };
type TeamLineup = { players: { id: number; name: string }[]; minutes: number; poss: number; net_raw: number; net_adj: number };
type TeamFile = { team: string; name: string; wins: number; losses: number; net: number; lineups: TeamLineup[] };

const STEPS = ["Welcome", "What you'll meet", "Your team", "Ready"];

const MEET = [
  {
    icon: "🏀",
    title: "Court board",
    body: "See any five as jerseys on a half court. Each jersey shows the roster number, the position and the player name.",
  },
  {
    icon: "📊",
    title: "Lineup explorer",
    body: "Rank five-player units by adjusted net rating and see the 90% noise band around every one.",
  },
  {
    icon: "⚡",
    title: "Player impact",
    body: "RAPM estimates for every player, with an on/off split and a confidence band.",
  },
  {
    icon: "🔋",
    title: "Load and rest",
    body: "Back-to-backs and recent minutes: the workload signals that repeat in the sample.",
  },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [rows, setRows] = useState<LeagueRow[]>([]);
  const [teamCode, setTeamCode] = useState<string>("");
  const [team, setTeam] = useState<TeamFile | null>(null);
  const [savedTeam, setSavedTeam] = useState<string>("");
  const [loadError, setLoadError] = useState(false);
  const [teamQuery, setTeamQuery] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/data/league.json")
      .then((r) => r.json())
      .then((data) => {
        if (!alive) return;
        const sorted = [...(data.teams as LeagueRow[])].sort((a, b) => b.net - a.net);
        setRows(sorted);
      })
      .catch(() => alive && setLoadError(true));
    try {
      const done = window.localStorage.getItem("rl.onboarded") === "1";
      const t = window.localStorage.getItem("rl.team");
      if (t) {
        setSavedTeam(t);
        setTeamCode(t);
      }
      if (done && t) setStep(3);
    } catch {
      // ignore
    }
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!teamCode) return;
    let alive = true;
    fetch(`/data/teams/${teamCode}.json`)
      .then((r) => r.json())
      .then((data: TeamFile) => alive && setTeam(data))
      .catch(() => alive && setTeam(null));
    return () => {
      alive = false;
    };
  }, [teamCode]);

  const filteredRows = useMemo(() => {
    const query = teamQuery.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) => `${row.name} ${row.team} ${row.conference}`.toLowerCase().includes(query));
  }, [rows, teamQuery]);

  const topLineup = useMemo(() => {
    if (!team || team.lineups.length === 0) return null;
    return [...team.lineups].sort((a, b) => b.minutes - a.minutes)[0];
  }, [team]);

  function finish() {
    try {
      window.localStorage.setItem("rl.onboarded", "1");
      if (teamCode) window.localStorage.setItem("rl.team", teamCode);
    } catch {
      // ignore
    }
    setSavedTeam(teamCode);
    setStep(3);
  }

  function restart() {
    try {
      window.localStorage.removeItem("rl.onboarded");
    } catch {
      // ignore
    }
    setTeamCode("");
    setTeam(null);
    setStep(0);
  }

  return (
    <div className="onboard-page">
      <div className="onboard-shell">
        <div className="onboard-progress" aria-label="Onboarding progress">
          {STEPS.map((label, i) => (
            <div key={label} className={`onboard-step${i === step ? " is-current" : ""}${i < step ? " is-done" : ""}`}>
              <span className="onboard-dot">{i < step ? "✓" : i + 1}</span>
              <span className="onboard-step-label">{label}</span>
            </div>
          ))}
        </div>

        <div className="onboard-card">
          {step === 0 && (
            <div className="onboard-hero">
              <div className="onboard-mark" aria-hidden="true">
                <span>R</span>
              </div>
              <span className="kicker">Welcome to Rotation Lab</span>
              <h1 className="onboard-title">
                Let&apos;s set up your <em>war room.</em>
              </h1>
              <p className="onboard-lead">
                Rotation Lab turns one NBA season of play-by-play into a clear view of fives,
                player impact and rest. In three short steps you will pick a team and meet the
                tools.
              </p>
              <div className="onboard-points">
                <span>✓ No account needed</span>
                <span>✓ 30 teams loaded</span>
                <span>✓ About 60 seconds</span>
              </div>
              {filteredRows.length === 0 && <p className="onboard-error">No teams match that search. Try a team name or abbreviation.</p>}
              <div className="onboard-actions">
                <button type="button" className="btn btn-primary btn-lg" onClick={() => setStep(1)}>
                  Get started →
                </button>
                <Link href="/" className="btn btn-ghost btn-lg">
                  Back to home
                </Link>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <span className="kicker">Step 2 of 4</span>
              <h1 className="onboard-title">
                Here is what you are <em>about to meet.</em>
              </h1>
              <p className="onboard-lead">
                Four rooms. One question: which fives and which rest patterns actually help a team
                win?
              </p>
              <div className="meet-grid">
                {MEET.map((m) => (
                  <div className="meet-card" key={m.title}>
                    <span className="meet-ico" aria-hidden="true">{m.icon}</span>
                    <h3>{m.title}</h3>
                    <p>{m.body}</p>
                  </div>
                ))}
              </div>
              <div className="onboard-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>
                  ← Back
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
                  Next: pick your team →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <span className="kicker">Step 3 of 4</span>
              <h1 className="onboard-title">
                Which team do you <em>ride with?</em>
              </h1>
              <p className="onboard-lead">
                Pick a team. We will open its court board first. You can switch teams at any time.
              </p>
              {loadError && <p className="onboard-error">Could not load the team list. You can still open the workspace.</p>}
              <div className="team-search-wrap"><label htmlFor="team-search">Find a team</label><span>{filteredRows.length} of {rows.length} teams</span><input id="team-search" type="search" value={teamQuery} onChange={(event) => setTeamQuery(event.target.value)} placeholder="Search by team, abbreviation or conference" /></div>
              <div className="team-pick-grid" role="listbox" aria-label="Teams">
                {filteredRows.map((t) => {
                  const c = teamColors(t.team);
                  return (
                    <button
                      type="button"
                      key={t.team}
                      role="option"
                      aria-selected={teamCode === t.team}
                      className={`team-pick${teamCode === t.team ? " is-active" : ""}`}
                      onClick={() => setTeamCode(t.team)}
                    >
                      <span className="team-pick-swatch" style={{ background: c.primary, borderColor: c.secondary }}>
                        {t.team}
                      </span>
                      <span className="team-pick-name">{t.name}</span>
                      <span className="team-pick-sub">
                        {t.wins}–{t.losses} · {t.conference}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="onboard-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button type="button" className="btn btn-primary" onClick={finish} disabled={!teamCode}>
                  Finish setup →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <span className="kicker">You&apos;re all set{savedTeam ? ` · ${savedTeam}` : ""}</span>
              <h1 className="onboard-title">
                Your war room is <em>ready.</em>
              </h1>
              <p className="onboard-lead">
                {teamCode && team
                  ? `Here is the most-used five for the ${team.name}. Step into the workspace to explore the full season.`
                  : "Step into the workspace to explore 30 teams, every five and the rest signals."}
              </p>

              {teamCode && topLineup ? (
                <div className="onboard-finish">
                  <div className="onboard-board">
                    <CourtBoard teamCode={teamCode} players={topLineup.players} compact />
                  </div>
                  <div className="onboard-finish-side">
                    <span className="status-chip">{team?.name ?? teamCode}</span>
                    <h3>{team?.wins}–{team?.losses} this season</h3>
                    <p>
                      Most-used five: {topLineup.minutes.toFixed(0)} minutes, {topLineup.poss.toFixed(0)} possessions.
                      Net rating {topLineup.net_adj >= 0 ? "+" : ""}{topLineup.net_adj.toFixed(1)} after adjustment.
                    </p>
                    <div className="onboard-finish-actions">
                      <Link href={`/team/${teamCode}`} className="btn btn-primary">
                        Open {teamCode} court board →
                      </Link>
                      <Link href="/dashboard" className="btn btn-ghost">
                        Go to workspace
                      </Link>
                    </div>
                    <button type="button" className="tour-later" onClick={restart}>
                      Pick a different team
                    </button>
                  </div>
                </div>
              ) : (
                <div className="onboard-actions">
                  <Link href="/dashboard" className="btn btn-primary btn-lg">
                    Open workspace →
                  </Link>
                  <Link href="/teams" className="btn btn-ghost btn-lg">
                    Browse teams
                  </Link>
                  <button type="button" className="btn btn-ghost btn-lg" onClick={restart}>
                    Pick a team
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="onboard-foot">
          Research prototype using a historical NBA sample. Not a live team-management system and
          not an official NBA product.
        </p>
      </div>
    </div>
  );
}
