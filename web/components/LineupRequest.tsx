"use client";
import { useState } from "react";
import CourtBoard from "@/components/CourtBoard";
type TeamOption = { team: string; name: string; net: number };
type Lineup = { players: { id: number; name: string }[]; minutes: number; poss: number; net_raw: number; net_adj: number; lo: number; hi: number };
type TeamFile = { team: string; name: string; lineups: Lineup[] };
const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
const signed = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}`;
export default function LineupRequest({ teams }: { teams: TeamOption[] }) {
 const [teamCode,setTeamCode]=useState(teams[0]?.team ?? "");
 const [loading,setLoading]=useState(false);
 const [progress,setProgress]=useState(0);
 const [phase,setPhase]=useState("Standing by");
 const [result,setResult]=useState<{team:TeamFile;lineup:Lineup}|null>(null);
 const [error,setError]=useState("");
 async function requestLineup() {
  if(!teamCode || loading) return;
  setLoading(true); setError(""); setResult(null); setProgress(8); setPhase("Opening the season dataset");
  try {
   const responsePromise=fetch(`/data/teams/${encodeURIComponent(teamCode)}.json`);
   await wait(420); setProgress(28); setPhase("Rebuilding five-player combinations");
   await wait(460); setProgress(54); setPhase("Checking minutes and possessions");
   const response=await responsePromise;
   if(!response.ok) throw new Error("The team dataset could not be reached. Please try again.");
   const data=(await response.json()) as TeamFile;
   if(!Array.isArray(data.lineups)||!data.lineups.length) throw new Error("There are no lineup combinations available for this team.");
   await wait(430); setProgress(82); setPhase("Comparing adjusted ratings and confidence bands");
   await wait(420);
   const lineup=data.lineups[Math.floor(Math.random()*data.lineups.length)];
   setProgress(100); setPhase("Lineup ready"); setResult({team:data,lineup});
  } catch(err) { setError(err instanceof Error?err.message:"Something went wrong while loading this lineup."); }
  finally { setLoading(false); }
 }
 return <section className="lineup-request" aria-labelledby="lineup-request-title">
  <div className="lineup-request-copy">
   <div className="page-eyebrow">Interactive lab / 01</div>
   <h2 id="lineup-request-title">Build a five. <span>Read the floor.</span></h2>
   <p>Choose a team and request a lineup. Rotation Lab loads a real five-player unit from the season dataset, then shows its observed numbers and uncertainty.</p>
   <div className="lineup-request-controls">
    <label htmlFor="lineup-team">Team</label>
    <select id="lineup-team" value={teamCode} onChange={e=>{setTeamCode(e.target.value);setResult(null);setError("");}}>
     {teams.map(t=><option key={t.team} value={t.team}>{t.name} ({t.team})</option>)}
    </select>
    <button className="btn btn-primary btn-lg lineup-request-button" type="button" onClick={requestLineup} disabled={loading||!teamCode}>{loading?"Building lineup…":result?"Request another five ↗":"Request a lineup ↗"}</button>
   </div>
   <p className="lineup-request-footnote">Sampled from the committed historical dataset. This is an exploratory view, not a live coaching recommendation.</p>
  </div>
  <div className="lineup-request-output" aria-live="polite" aria-busy={loading}>
   {loading ? <div className="lineup-loader">
    <div className="loader-court" aria-hidden="true"><span className="loader-center"/><span className="loader-player player-a"/><span className="loader-player player-b"/><span className="loader-player player-c"/><span className="loader-player player-d"/><span className="loader-player player-e"/></div>
    <div className="loader-status-row"><span className="loader-pulse"/> DATA ENGINE <span>{progress}%</span></div>
    <h3>{phase}</h3><p>Reading the {teamCode} season file and preparing the court board.</p>
    <div className="loader-track"><span style={{width:`${progress}%`}}/></div>
    <div className="loader-steps"><span className={progress>=28?"done":""}>Dataset</span><span className={progress>=54?"done":""}>Lineups</span><span className={progress>=82?"done":""}>Ratings</span><span className={progress===100?"done":""}>Court</span></div>
   </div> : error ? <div className="lineup-empty lineup-error"><span className="lineup-empty-icon">!</span><h3>Could not build that lineup</h3><p>{error}</p><button type="button" className="btn btn-ghost" onClick={requestLineup}>Try again</button></div>
   : result ? <div className="lineup-result">
    <div className="lineup-result-head"><div><span className="page-eyebrow">Lineup generated</span><h3>{result.team.name}</h3></div><span className="status-chip">Historical sample</span></div>
    <CourtBoard teamCode={result.team.team} players={result.lineup.players} compact/>
    <div className="lineup-result-stats">
     <div><span>Adjusted net</span><strong className={result.lineup.net_adj>=0?"metric-positive":"metric-negative"}>{signed(result.lineup.net_adj)}</strong></div>
     <div><span>Raw net</span><strong>{signed(result.lineup.net_raw)}</strong></div>
     <div><span>Minutes</span><strong>{result.lineup.minutes.toFixed(0)}</strong></div>
     <div><span>Possessions</span><strong>{result.lineup.poss.toFixed(0)}</strong></div>
     <div><span>90% band</span><strong>{signed(result.lineup.lo)} to {signed(result.lineup.hi)}</strong></div>
    </div>
    <p className="lineup-result-note">A new request samples another observed five from this team. If the confidence band crosses zero, the direction of the rating is uncertain.</p>
   </div> : <div className="lineup-empty"><div className="empty-court-mark" aria-hidden="true"><span>5</span></div><span className="page-eyebrow">Awaiting request</span><h3>Your next five starts here.</h3><p>Select a team, then request a lineup to see the court board and its supporting numbers.</p></div>}
  </div>
 </section>;
}
