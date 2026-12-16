import React, { useState } from 'react';
import { FOSS_STICKERS } from '../data/portfolioData';
import { SubpageFooter } from '../components/Footer';

interface PlacedSticker {
  uid: string;
  label: string;
  bg: string;
  fg: string;
  x: number;
  y: number;
  rotate: number;
}

const BENTO_SHOTS = [
  '01 / STICKER BOX ARRIVAL',
  '02 / 6FT×4FT KANBAN CANVAS',
  '03 / DEVELOPERS VOTING LIVE',
  '04 / COFFEE + SWAG BAR',
  '05 / STICKER PEEL STATION',
  '06 / CROWD AT BOOTH #4',
  '07 / BOARD FILLED TO BRIM',
  '08 / MAIN HALL WIDE SHOT',
];

export const FossBoothPage: React.FC = () => {
  const [peeledIds, setPeeledIds] = useState<string[]>([]);
  const [stuck, setStuck] = useState<PlacedSticker[]>([]);

  const handlePeel = (sticker: (typeof FOSS_STICKERS)[number]) => {
    if (!peeledIds.includes(sticker.id)) {
      setPeeledIds((prev) => [...prev, sticker.id]);
    }
    setStuck((prev) => [
      ...prev,
      {
        uid: `${sticker.id}-${Date.now()}`,
        label: sticker.label,
        bg: sticker.bg,
        fg: sticker.fg,
        x: 10 + ((prev.length * 19) % 72),
        y: 12 + ((prev.length * 17) % 62),
        rotate: ((prev.length % 5) - 2) * 6,
      },
    ]);
  };

  return (
    <main id="content" className="case-page">
      {/* Vintage 3D Glasses Crowd Banner */}
      <div className="case-banner" style={{ background: '#1e1d1c', color: 'var(--spring)' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ display: 'flex', gap: 4 }}>
              <span style={{ width: 28, height: 18, background: '#e33529', border: '2px solid #f3f3e9', borderRadius: 3 }} />
              <span style={{ width: 28, height: 18, background: '#e33529', border: '2px solid #f3f3e9', borderRadius: 3 }} />
            </div>
          ))}
        </div>
      </div>

      {/* Intro */}
      <section className="bo-intro">
        <h1 className="display" style={{ fontSize: 'var(--h6)', lineHeight: 0.96 }}>
          BRINGING{' '}
          <span style={{ fontFamily: 'var(--font-script)', color: 'var(--cinnabar)', textTransform: 'lowercase', fontSize: '1.18em' }}>
            whimsy
          </span>{' '}
          AND{' '}
          <span style={{ fontFamily: 'var(--font-script)', color: 'var(--cinnabar)', textTransform: 'lowercase', fontSize: '1.18em' }}>
            visitors
          </span>{' '}
          TO A VERY B2B BOOTH
        </h1>

        <div className="bo-meta-grid">
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink)' }}>
              Plane X FOSS’25
            </h2>
            <div className="bo-tags-col micro muted">
              <span>CREATIVE DIRECTION</span>
              <span>DESIGN</span>
              <span>EXPERIENTIAL</span>
            </div>
          </div>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <p className="lede">
              Most dev-tool conference booths are rollup banners and tired stress balls. We built a{' '}
              <span className="highlight">tactile 6ft×4ft kanban canvas</span> and 13 peel-and-stick
              developer stickers people lined up to raid.
            </p>
            <p className="muted">
              Every detail—from handwritten Kanban cards to die-cut laptop stickers—was designed to
              start real conversations instead of scanning badges.
            </p>
          </div>
        </div>
      </section>

      {/* Idea vs Reality */}
      <section className="bo-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          <div style={{ background: '#fff', border: '1.5px solid var(--ink)', borderRadius: 10, padding: '1.6rem' }}>
            <span style={{ fontFamily: 'var(--font-script)', fontSize: '2rem', color: 'var(--cinnabar)' }}>
              idea
            </span>
            <p style={{ marginTop: '0.5rem' }}>
              “What if attendees physically move sticky-note issues across a giant open-source
              roadmap wall at our booth?”
            </p>
          </div>

          <div style={{ background: '#1c1b1a', color: 'var(--spring)', borderRadius: 10, padding: '1.6rem' }}>
            <span style={{ fontFamily: 'var(--font-script)', fontSize: '2rem', color: 'var(--cinnabar)' }}>
              reality :)
            </span>
            <p style={{ marginTop: '0.5rem' }}>
              A 6ft×4ft painted canvas covered edge-to-edge in feature requests, memes, and
              developers debating product architecture beside our table.
            </p>
          </div>
        </div>
      </section>

      {/* Bento Gallery */}
      <section className="bo-section">
        <h2 className="micro cinnabar">
          POV: YOU’RE THE PHOTOGRAPHER, VIDEOGRAPHER, SOCIAL MEDIA TEAM, COFFEE-MAKER, ALL AT ONCE :P
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {BENTO_SHOTS.map((shot, i) => (
            <div
              key={shot}
              style={{
                aspectRatio: i % 3 === 0 ? '4 / 5' : '1 / 1',
                borderRadius: 10,
                background: i % 2 === 0 ? '#1c1b1a' : '#e33529',
                color: 'var(--spring)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <span className="micro" style={{ opacity: 0.72 }}>
                INDIAFOSS ’25
              </span>
              <span className="display" style={{ fontSize: '1.55rem' }}>
                {shot}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Peel-and-Stick Sticker Tray */}
      <section className="sp-fold" aria-label="Interactive sticker tray">
        <div style={{ textAlign: 'center', maxWidth: 820, marginInline: 'auto' }}>
          <p className="micro cinnabar">
            THE MOST MOST FUN AND SATISFYING MINI PROJECT I’VE WORKED ON!
          </p>
          <h2 className="display" style={{ fontSize: 'clamp(2rem, 4.2vw, 3.6rem)', marginTop: '0.4rem' }}>
            CLICK ANY STICKER TO PEEL & STICK IT BELOW
          </h2>
        </div>

        <div className="sp-tray">
          {FOSS_STICKERS.map((s) => {
            const isPeeled = peeledIds.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className={`sp-sticker-btn${isPeeled ? ' is-peeled' : ''}`}
                style={{ backgroundColor: isPeeled ? undefined : s.bg, color: isPeeled ? undefined : s.fg }}
                onClick={() => handlePeel(s)}
                data-cursor="peel"
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <div
          style={{
            position: 'relative',
            maxWidth: 960,
            height: 280,
            margin: '2rem auto 0',
            borderRadius: 12,
            border: '2px dashed rgba(28,27,26,0.32)',
            background: 'rgba(255,255,255,0.45)',
            overflow: 'hidden',
          }}
        >
          {stuck.length === 0 ? (
            <div style={{ height: '100%', display: 'grid', placeItems: 'center' }}>
              <span className="micro muted">YOUR STICKER CANVAS (PEEL A STICKER ABOVE TO PLACE IT HERE)</span>
            </div>
          ) : (
            stuck.map((item) => (
              <div
                key={item.uid}
                style={{
                  position: 'absolute',
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `rotate(${item.rotate}deg)`,
                  background: item.bg,
                  color: item.fg,
                  border: '2px solid var(--ink)',
                  borderRadius: 10,
                  padding: '0.55rem 0.9rem',
                  boxShadow: '0 8px 18px rgba(0,0,0,0.2)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                {item.label}
              </div>
            ))
          )}

          {stuck.length > 0 && (
            <button
              type="button"
              className="btn-outline"
              style={{ position: 'absolute', bottom: 12, right: 12, background: '#fff' }}
              onClick={() => {
                setStuck([]);
                setPeeledIds([]);
              }}
            >
              CLEAR BOARD
            </button>
          )}
        </div>
      </section>

      <section className="bo-section">
        <h2 className="micro cinnabar">IMPACT</h2>
        <p className="lede">
          Highest booth footfall across both conference days, hundreds of stickers vanished onto
          developer laptops, and organic social mentions all week.
        </p>
      </section>

      <SubpageFooter />
    </main>
  );
};
