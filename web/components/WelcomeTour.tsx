"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const TOUR_KEY = "rl.tour.seen";

export default function WelcomeTour() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen = "1";
    try {
      seen = window.localStorage.getItem(TOUR_KEY) ?? "0";
    } catch {
      // storage blocked: show the tour once per visit
    }
    if (seen !== "1") {
      const t = window.setTimeout(() => setOpen(true), 350);
      return () => window.clearTimeout(t);
    }
  }, []);

  function close() {
    try {
      window.localStorage.setItem(TOUR_KEY, "1");
    } catch {
      // ignore
    }
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="tour-backdrop" role="presentation" onClick={close}>
      <div
        className="tour-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tour-glow" aria-hidden="true" />
        <div className="tour-top">
          <span className="kicker">Welcome to Rotation Lab</span>
          <button type="button" className="tour-x" onClick={close} aria-label="Close welcome tour">
            ✕
          </button>
        </div>
        <h2 id="tour-title" className="tour-title">
          Here is what you are about to meet.
        </h2>
        <p className="tour-sub">
          Four rooms, one question: which fives and which rest patterns actually help a team win?
        </p>

        <ul className="tour-list">
          <li>
            <span className="tour-ico">🏀</span>
            <div>
              <strong>Court board</strong>
              <p>Every five drawn as jerseys on a half court, with a number, a position and a name plate.</p>
            </div>
          </li>
          <li>
            <span className="tour-ico">📊</span>
            <div>
              <strong>Lineup explorer</strong>
              <p>Compare adjusted net ratings and see how wide the noise band is around each unit.</p>
            </div>
          </li>
          <li>
            <span className="tour-ico">⚡</span>
            <div>
              <strong>Player impact</strong>
              <p>RAPM estimates for every player, with on/off context and a 90% band.</p>
            </div>
          </li>
          <li>
            <span className="tour-ico">🔋</span>
            <div>
              <strong>Load and rest</strong>
              <p>The one lever that repeats in this sample: the cost of a back-to-back game.</p>
            </div>
          </li>
        </ul>

        <div className="tour-actions">
          <Link href="/onboarding" className="btn btn-primary" onClick={close}>
            Take the guided setup
          </Link>
          <Link href="/teams" className="btn btn-ghost" onClick={close}>
            Skip to teams
          </Link>
        </div>
        <button type="button" className="tour-later" onClick={close}>
          Not now, show me the dashboard
        </button>
      </div>
    </div>
  );
}
