import React, { useEffect, useRef, useState } from 'react';

interface PreloaderProps {
  onDone: () => void;
}

type Frame =
  | { kind: 'word'; text: string; dur: number; cinnabar?: boolean }
  | {
      kind: 'cut';
      label: string;
      bg: string;
      accent: string;
      dur: number;
      flipped?: boolean;
      inverted?: boolean;
    };

const SEQUENCE: Frame[] = [
  { kind: 'word', text: 'NEED', dur: 380 },
  { kind: 'cut', label: '01 / DRIVE', bg: '#262320', accent: '#e33529', dur: 310 },
  { kind: 'word', text: 'MONEY', dur: 270 },
  { kind: 'cut', label: '02 / SCARF', bg: '#3e2d25', accent: '#f4ced3', dur: 230 },
  { kind: 'word', text: 'FOR', dur: 200 },
  { kind: 'cut', label: '03 / PARIS', bg: '#1e2c3a', accent: '#afd8fb', dur: 175 },
  { kind: 'word', text: 'MY', dur: 150 },
  { kind: 'cut', label: '04 / PORSCHE', bg: '#2c1412', accent: '#f2a900', dur: 135 },
  { kind: 'word', text: 'PORSCHE', dur: 170 },
  { kind: 'cut', label: '05 / DRIVE', bg: '#262320', accent: '#e33529', dur: 105 },
  { kind: 'word', text: 'NEED', dur: 95 },
  { kind: 'word', text: 'MONEY', dur: 95 },
  { kind: 'word', text: 'FOR', cinnabar: true, dur: 95 },
  { kind: 'cut', label: '06 / MIRROR', bg: '#262320', accent: '#e33529', flipped: true, dur: 95 },
  { kind: 'cut', label: '07 / NEGATIVE', bg: '#3e2d25', accent: '#f4ced3', inverted: true, dur: 95 },
  { kind: 'word', text: 'MONEY', dur: 90 },
  { kind: 'word', text: 'FOR', dur: 90 },
  { kind: 'cut', label: '08 / FINAL CUT', bg: '#1e2c3a', accent: '#f3f3e9', dur: 100 },
];

export const Preloader: React.FC<PreloaderProps> = ({ onDone }) => {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<'montage' | 'closing' | 'opening'>('montage');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onDone();
      return;
    }

    let idx = 0;
    const scheduleNext = () => {
      const dur = SEQUENCE[idx]?.dur ?? 100;
      timerRef.current = window.setTimeout(() => {
        idx += 1;
        if (idx < SEQUENCE.length) {
          setStep(idx);
          scheduleNext();
        } else {
          setPhase('closing');
          timerRef.current = window.setTimeout(() => {
            setPhase('opening');
            timerRef.current = window.setTimeout(() => {
              onDone();
            }, 440);
          }, 240);
        }
      }, dur);
    };

    scheduleNext();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [onDone]);

  const current = SEQUENCE[step] ?? SEQUENCE[0];
  const isCinnabar = current.kind === 'word' && Boolean(current.cinnabar);

  return (
    <div
      id="preloader"
      className={`preloader${isCinnabar ? ' is-cinnabar' : ''}`}
      aria-label="Intro montage"
      role="status"
    >
      <div
        className="pl-bar pl-bar--t"
        style={{
          transform:
            phase === 'closing'
              ? 'scaleY(1)'
              : phase === 'opening'
                ? 'translateY(-100%) scaleY(1)'
                : 'scaleY(0)',
          transition: 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <div
        className="pl-bar pl-bar--b"
        style={{
          transform:
            phase === 'closing'
              ? 'scaleY(1)'
              : phase === 'opening'
                ? 'translateY(100%) scaleY(1)'
                : 'scaleY(0)',
          transition: 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {phase === 'montage' && (
        <div className="pl-frame">
          {current.kind === 'word' ? (
            <div
              className="pl-word"
              style={{
                fontSize:
                  current.text.length <= 3
                    ? 'clamp(7rem, 32vw, 28rem)'
                    : current.text.length <= 5
                      ? 'clamp(5.2rem, 22vw, 20rem)'
                      : 'clamp(4rem, 16vw, 15rem)',
              }}
            >
              {current.text}
            </div>
          ) : (
            <div
              className={`pl-cut${current.flipped ? ' is-flipped' : ''}${current.inverted ? ' is-inverted' : ''}`}
            >
              <svg viewBox="0 0 760 475" style={{ width: '100%', height: '100%' }} aria-hidden="true">
                <rect width="760" height="475" fill={current.bg} />
                <circle cx="520" cy="145" r="95" fill={current.accent} opacity="0.85" />
                <path
                  d="M0 360 Q 210 220 430 330 T 760 280 L 760 475 L 0 475 Z"
                  fill="#0b0a0a"
                  opacity="0.72"
                />
                <rect x="28" y="28" width="210" height="36" rx="4" fill="rgba(0,0,0,0.6)" />
                <text x="42" y="51" fill="#f3f3e9" fontFamily="Geist Mono, monospace" fontSize="14">
                  {current.label}
                </text>
              </svg>
            </div>
          )}
        </div>
      )}

      <button type="button" className="pl-skip" onClick={onDone}>
        SKIP INTRO
      </button>
    </div>
  );
};
