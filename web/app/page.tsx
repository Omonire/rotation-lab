import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="hero-wrap">
        <div className="hero-kicker"><span>●</span> Basketball decision intelligence · Sample workspace</div>
        <h1>Make every rotation <em>count.</em></h1>
        <p className="lede">Rotation Lab turns lineup data, player impact and workload signals into a clearer view of what is happening on the floor — and what a coaching staff can test next.</p>
        <div className="hero-actions">
          <Link className="hero-primary" href="/dashboard">Explore the workspace ↗</Link>
          <Link className="hero-secondary" href="/method">How the analysis works</Link>
        </div>
        <p className="small muted" style={{marginTop:18}}>This is a research prototype using a historical NBA sample. It is not a live team-management system or an official NBA product.</p>
      </section>
      <section className="hero-preview">
        <div className="preview-frame">
          <div className="preview-bar"><span className="preview-dot"/><span className="preview-dot"/><span className="preview-dot"/> <span style={{marginLeft:8}}>rotationlab / workspace / overview</span><span style={{marginLeft:"auto"}}>SAMPLE DATA</span></div>
          <div className="preview-body">
            <aside className="preview-sidebar"><div className="active">Overview</div><div>Teams</div><div>Lineup explorer</div><div>Player impact</div><div>Rotation planner</div></aside>
            <div className="preview-main">
              <div className="page-eyebrow">Workspace overview</div>
              <div style={{fontSize:22,fontWeight:700,margin:"8px 0 18px"}}>See the five on the floor differently.</div>
              <div className="preview-kpis"><div className="preview-kpi"><small>TEAMS TRACKED</small><strong>30</strong></div><div className="preview-kpi"><small>LINEUP SIGNALS</small><strong>5-man</strong></div><div className="preview-kpi"><small>DATA WINDOW</small><strong>1 season</strong></div></div>
              <div className="preview-chart">{[38,52,45,72,60,86,65,95,73,82,58,90].map((h,i)=><i key={i} style={{height:h+"%"}}/>)}</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
