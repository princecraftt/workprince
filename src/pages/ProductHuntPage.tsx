import React, { useRef, useState } from 'react';
import { SubpageFooter } from '../components/Footer';

const STORYBOARD_SHOTS = [
  '01 / 07:00 AM ALARM CHAOS',
  '02 / 47 OPEN JIRA TABS',
  '03 / COFFEE SPILL ON KEYBOARD',
  '04 / ENTER PLANE CMD+K',
  '05 / INBOX ZERO TRIAGE',
  '06 / LIVE CYCLE PROGRESS',
  '07 / DESIGNER + DEV HIGH FIVE',
  '08 / SHIP ON FRIDAY',
  '09 / ROCKET LAUNCH COUNTDOWN',
  '10 / PRODUCT HUNT KITTY CAMEO',
  '11 / FINAL TAGLINE LOCKUP',
];

const ADS = [
  { vs: 'PLANE VS. JIRA', line: 'Stop paying a tax on every ticket you open.', bg: '#e33529', fg: '#f3f3e9' },
  { vs: 'PLANE VS. LINEAR', line: 'All the speed, none of the closed-source lock-in.', bg: '#1c1b1a', fg: '#f3f3e9' },
  { vs: 'PLANE VS. ASANA', line: 'Built for builders, not status-meeting theater.', bg: '#2b52d9', fg: '#f3f3e9' },
  { vs: 'OPEN SOURCE', line: 'Self-host it, fork it, ship faster with it.', bg: '#f2a900', fg: '#1c1b1a' },
];

export const ProductHuntPage: React.FC = () => {
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [zoomShot, setZoomShot] = useState<string | null>(null);
  const shotDialogRef = useRef<HTMLDialogElement>(null);

  const openShot = (shot: string) => {
    setZoomShot(shot);
    shotDialogRef.current?.showModal();
  };

  return (
    <main id="content" className="case-page">
      {/* Top Dark Textured Banner */}
      <div
        className="case-banner"
        style={{
          background:
            'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0), #1e1d1c',
          backgroundSize: '6px 6px',
          color: 'var(--spring)',
        }}
        aria-hidden="true"
      />

      {/* Intro */}
      <section className="bo-intro">
        <h1 className="display" style={{ fontSize: 'var(--h6)', lineHeight: 0.96 }}>
          MY FIRST FULL-BLOWN, LAST-MINUTE{' '}
          <span style={{ position: 'relative', display: 'inline-block' }}>
            TORNADO
            <svg
              viewBox="0 0 260 60"
              style={{
                position: 'absolute',
                inset: '-10% -4%',
                width: '108%',
                height: '120%',
                pointerEvents: 'none',
              }}
              aria-hidden="true"
            >
              <path d="M4 34 L254 20" stroke="#e33529" strokeWidth="7" strokeLinecap="round" />
              <path d="M10 18 L248 44" stroke="#e33529" strokeWidth="6" strokeLinecap="round" />
              <path d="M16 46 L244 14" stroke="#e33529" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </span>{' '}
          CAMPAIGN: PRODUCT HUNT<span className="fullstop">.</span>
        </h1>

        <div className="bo-meta-grid">
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink)' }}>
              Plane X PH.
            </h2>
            <div className="bo-tags-col micro muted">
              <span>CREATIVE DIRECTION</span>
              <span>CAMPAIGNS</span>
              <span>VIDEO</span>
              <span>ADS</span>
              <span>SOCIAL MEDIA</span>
            </div>
          </div>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <p className="lede">
              i had <span className="highlight">less than a week</span> to pull together a launch
              film, a teaser modal, paid ads, and an all-day D-day social storm—without turning
              into beige SaaS launch wallpaper.
            </p>
            <p className="muted">
              Instead of polishing a safe deck for three weeks, we scripted, storyboarded on a
              whiteboard, shot, cut, and shipped the entire campaign in a sprint.
            </p>
          </div>
        </div>
      </section>

      {/* Launch Video */}
      <section className="bo-section">
        <h2 className="micro cinnabar">LAUNCH VIDEO</h2>
        <div
          style={{
            aspectRatio: '16 / 9',
            borderRadius: 12,
            background: videoPlaying
              ? 'linear-gradient(135deg, #e33529 0%, #1c1b1a 70%)'
              : '#1c1b1a',
            color: 'var(--spring)',
            display: 'grid',
            placeItems: 'center',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <div>
            <p className="micro" style={{ color: '#f2a900' }}>
              {videoPlaying ? 'PLAYING · 01:18 LAUNCH ANTHEM' : 'READY TO WATCH'}
            </p>
            <h3 className="display" style={{ fontSize: 'clamp(2rem, 4.5vw, 4rem)', marginTop: '0.4rem' }}>
              WORK WITHOUT THE WORKFLOW BLOAT
            </h3>
            <button
              type="button"
              className="btn-cinnabar"
              style={{ marginTop: '1.25rem' }}
              onClick={() => setVideoPlaying((p) => !p)}
            >
              {videoPlaying ? 'PAUSE ❚❚' : 'PLAY LAUNCH FILM ▶'}
            </button>
          </div>
        </div>
      </section>

      {/* Storyboard */}
      <section className="bo-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.75rem' }}>
          <h2 className="micro cinnabar">STORYBOARD (11 FRAMES — CLICK TO ZOOM)</h2>
        </div>

        <div className="ssp-grid">
          {STORYBOARD_SHOTS.map((shot) => (
            <button
              key={shot}
              type="button"
              onClick={() => openShot(shot)}
              style={{
                aspectRatio: '16 / 10',
                borderRadius: 8,
                border: '1.5px solid rgba(28,27,26,0.2)',
                background: '#fff',
                padding: '1rem',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.25s ease, border-color 0.2s',
              }}
              data-cursor="open"
            >
              <span className="micro cinnabar">FRAME</span>
              <span className="display" style={{ fontSize: '1.35rem' }}>
                {shot}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Ads */}
      <section className="bo-section">
        <h2 className="micro cinnabar">ADS — PLANE VS. LEGACY TRACKERS</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
          {ADS.map((ad) => (
            <article
              key={ad.vs}
              style={{
                background: ad.bg,
                color: ad.fg,
                borderRadius: 10,
                padding: '1.75rem',
                minHeight: 200,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <span className="micro" style={{ opacity: 0.85 }}>
                {ad.vs}
              </span>
              <h3 className="display" style={{ fontSize: '2rem', lineHeight: 0.96 }}>
                {ad.line}
              </h3>
            </article>
          ))}
        </div>
      </section>

      {/* Run-Up, Maker Comment & What I Learnt */}
      <section className="bo-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
          <div>
            <h2 className="micro cinnabar">THE RUN-UP & D-DAY</h2>
            <p style={{ marginTop: '0.6rem' }}>
              Coordinated teaser pop-ups inside the app, 6 countdown social drops, and live founder
              maker comments throughout launch day.
            </p>
          </div>
          <div>
            <h2 className="micro cinnabar">WHAT I LEARNT</h2>
            <p style={{ marginTop: '0.6rem' }}>
              Speed and a clear point of view beat a six-month committee campaign every single time.
            </p>
          </div>
        </div>
      </section>

      <dialog
        ref={shotDialogRef}
        className="sayhi-dialog"
        onClick={(e) => {
          if (e.target === shotDialogRef.current) shotDialogRef.current?.close();
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span className="micro cinnabar">STORYBOARD FRAME</span>
          <button type="button" className="sayhi-close" onClick={() => shotDialogRef.current?.close()}>
            ✕
          </button>
        </div>
        <h3 className="display" style={{ fontSize: '2.4rem' }}>
          {zoomShot}
        </h3>
        <p className="muted" style={{ marginTop: '0.5rem' }}>
          Hand-sketched on whiteboard & tightened in Figma within 48 hours of shoot day.
        </p>
      </dialog>

      <SubpageFooter />
    </main>
  );
};
