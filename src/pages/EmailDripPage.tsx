import React, { useRef, useState } from 'react';
import { EMAIL_DRIP_STRIPS, FAN_MAIL_NOTES } from '../data/portfolioData';
import { SubpageFooter } from '../components/Footer';

export const EmailDripPage: React.FC = () => {
  const [selectedEmail, setSelectedEmail] = useState<{
    day: string;
    subject: string;
    hook: string;
  } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openEmail = (email: { day: string; subject: string; hook: string }) => {
    setSelectedEmail(email);
    dialogRef.current?.showModal();
  };

  return (
    <main id="content" className="case-page">
      {/* Dark Banner with Animated Head-Scratching & Typing Greek Philosopher */}
      <div className="case-banner" style={{ background: 'var(--ink)', color: 'var(--spring)' }}>
        <svg viewBox="0 0 180 120" width="160" height="106" aria-hidden="true">
          {/* Bust */}
          <circle cx="72" cy="40" r="20" fill="#d9d5cb" />
          <path d="M40 105C44 74 100 74 104 105" fill="#cbc6ba" />
          {/* Laptop */}
          <polygon points="102,96 158,96 148,108 92,108" fill="#88847b" />
          <polygon points="110,64 162,64 156,96 104,96" fill="#f3f3e9" />
          {/* Animated Head-Scratching Hand */}
          <g className="ed-hand-scratch">
            <path d="M42 74 Q 44 38 56 26" stroke="#e33529" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="56" cy="24" r="5" fill="#e33529" />
          </g>
          {/* Animated Typing Hand */}
          <g className="ed-hand-type">
            <path d="M96 86 L124 94" stroke="#f2a900" strokeWidth="6" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Intro */}
      <section className="bo-intro">
        <h1 className="display" style={{ fontSize: 'var(--h6)', lineHeight: 0.96 }}>
          I SNUCK A{' '}
          <span style={{ fontFamily: 'var(--font-script)', color: 'var(--cinnabar)', textTransform: 'lowercase', fontSize: '1.16em' }}>
            Comic
          </span>{' '}
          STRIP INTO AN <span style={{ whiteSpace: 'nowrap' }}>E-MAIL</span> DRIP
        </h1>

        <div className="bo-meta-grid">
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--ink)' }}>
              Plane Drips.
            </h2>
            <div className="bo-tags-col micro muted">
              <span>E-MAIL MARKETING</span>
              <span>COPYWRITING</span>
              <span>DESIGN</span>
            </div>
          </div>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <p className="lede">
              60+ onboarding and lifecycle emails across 7 user journeys—turning cold product nudges
              into a <span className="highlight">serialized comic strip</span> customers actually
              looked forward to opening.
            </p>
            <p className="muted">
              Each email opened with a 3-panel visual punchline before handing over one clear
              workflow win.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Horizontal Email Strips */}
      {EMAIL_DRIP_STRIPS.map((strip) => (
        <section key={strip.id} className="bo-section">
          <div>
            <h2 className="micro cinnabar">{strip.heading}</h2>
            <p style={{ marginTop: '0.45rem', maxWidth: 680, color: 'var(--grey)' }}>
              {strip.summary}
            </p>
          </div>

          <div className="el-sheet">
            {strip.emails.map((email) => (
              <button
                key={email.id}
                type="button"
                className="el-col"
                onClick={() => openEmail(email)}
                data-cursor="open"
              >
                <span className="micro cinnabar">{email.day}</span>
                <div
                  style={{
                    height: 92,
                    borderRadius: 6,
                    background: 'var(--spring)',
                    border: '1px solid var(--ink)',
                    padding: '0.6rem',
                    display: 'grid',
                    placeItems: 'center',
                    fontFamily: 'var(--font-hand)',
                    fontSize: '0.88rem',
                    lineHeight: 1.2,
                  }}
                >
                  {email.hook}
                </div>
                <strong style={{ fontSize: '0.92rem', lineHeight: 1.25 }}>{email.subject}</strong>
              </button>
            ))}
          </div>
        </section>
      ))}

      {/* Fan Mail */}
      <section className="bo-section">
        <h2 className="display" style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}>
          FAN MAIL <span className="cinnabar">(UNSOLICITED)</span>
        </h2>

        <div style={{ display: 'grid', gap: '1.15rem', maxWidth: 860 }}>
          {FAN_MAIL_NOTES.map((note) => (
            <article
              key={note.author}
              style={{
                justifySelf: note.side === 'right' ? 'end' : 'start',
                maxWidth: 560,
                background: '#fff',
                border: '1.5px solid var(--ink)',
                borderRadius: 10,
                padding: '1.25rem 1.4rem',
                boxShadow: '0 10px 26px rgba(28,27,26,0.08)',
              }}
            >
              <p style={{ fontSize: '1rem', fontWeight: 500 }}>{note.text}</p>
              <p className="micro cinnabar" style={{ marginTop: '0.55rem' }}>
                — {note.author}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bo-section">
        <h2 className="micro cinnabar">IMPACT</h2>
        <p className="lede">
          Doubled reply engagement across trial cohorts and turned lifecycle onboarding into one of
          Plane’s most quoted brand moments.
        </p>
      </section>

      <dialog
        ref={dialogRef}
        className="sayhi-dialog"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {selectedEmail && (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="micro cinnabar">{selectedEmail.day}</span>
              <button type="button" className="sayhi-close" onClick={() => dialogRef.current?.close()}>
                ✕
              </button>
            </div>
            <h3 className="display" style={{ fontSize: '2.1rem' }}>
              {selectedEmail.subject}
            </h3>
            <p style={{ fontFamily: 'var(--font-hand)', fontSize: '1.25rem' }}>{selectedEmail.hook}</p>
            <p className="muted">
              Every dispatch paired a custom comic opener with one crisp action link—zero bloat,
              zero corporate passive voice.
            </p>
          </div>
        )}
      </dialog>

      <SubpageFooter />
    </main>
  );
};
