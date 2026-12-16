import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCms } from '../context/CmsContext';
import type { CmsCorkboardItem } from '../types/cms';
import { resolveAssetUrl } from '../lib/assetUrl';
import {
  ATLAS_CONTINENTS,
  ATLAS_PINS,
  CONSTELLATION_DOTS,
  CORK_REF_SLOTS,
  CORK_TEXTURE_URI,
  FILM_ASPECT_RATIOS,
  TIMELINE_REF_COORDS,
  VISITED_COUNTRIES,
  getCorkPhotoSvgUri,
  getCorkStickerSvg,
  getFilmPosterSvgUri,
} from '../data/aboutMedia';
import { RollText } from '../components/RollText';
import { SubpageFooter } from '../components/Footer';

const formatTime = (sec: number) => {
  const s = Math.round(sec);
  return `0:${s < 10 ? `0${s}` : s}`;
};

const MOKA_STICKER: CmsCorkboardItem = {
  id: 'cb-s-moka',
  kind: 'sticker',
  title: 'LA MOKA',
  note: 'espresso club',
  x: 47.8,
  y: 86,
  rotate: -12,
  accent: '#e33529',
  bg: '#fff',
};

const SCATTERED_QUOTE_ROWS = [
  ['BEING', 'A'],
  ['COWARD'],
  ['IS', 'CUTE'],
  ['ONLY', 'IN'],
  ['THE', 'WIZARD', 'OF', 'OZ.'],
];

export const AboutPage: React.FC = () => {
  const { content } = useCms();
  const about = content.about;
  const timelinePoints = about.timelinePoints;
  const films = about.films;
  const manifestoQuotes = about.manifestoQuotes;

  // Merge exact reference coordinates for the 16 timeline points
  const mappedTimelinePoints = useMemo(
    () =>
      timelinePoints.map((pt, idx) => {
        const refCoord = TIMELINE_REF_COORDS[idx];
        return {
          ...pt,
          x: refCoord ? refCoord.x : pt.x,
          y: refCoord ? refCoord.y : pt.y,
          mx: refCoord ? refCoord.mx : 18 + (idx % 3) * 32,
          mrow: refCoord ? refCoord.mrow : Math.floor(idx / 3),
          moff: refCoord ? refCoord.moff : 0,
          dotColor: refCoord ? refCoord.color : pt.color,
        };
      }),
    [timelinePoints],
  );

  // Chapter 1: Scroll-driven #about-video-hero
  const videoHeroRef = useRef<HTMLElement>(null);
  const [vhProgress, setVhProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [reelSec, setReelSec] = useState(0);

  // Chapter 2: Scroll-driven .dots-bridge (Constellation -> Timeline -> Mosaic -> Atlas)
  const bridgeRef = useRef<HTMLDivElement>(null);
  const [bridgeProgress, setBridgeProgress] = useState(0);
  const [activeDotId, setActiveDotId] = useState<string | null>(null);
  const [seeAll, setSeeAll] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  // Atlas Zoom & Pan
  const [atlasZoom, setAtlasZoom] = useState(1);
  const [atlasPan, setAtlasPan] = useState({ x: 0, y: 0 });
  const atlasDragRef = useRef<{ active: boolean; sx: number; sy: number; ox: number; oy: number }>({
    active: false,
    sx: 0,
    sy: 0,
    ox: 0,
    oy: 0,
  });
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

  // Chapter 3: Corkboard (normalize positions to reference coordinates + include La Moka stamp)
  const initialCorkItems = useMemo(() => {
    const base = about.corkboardItems || [];
    const list = base.some((c) => c.id === 'cb-s-moka') ? base : [...base, MOKA_STICKER];
    return list.map((item) => {
      const slot = CORK_REF_SLOTS[item.id];
      return {
        ...item,
        x: slot ? slot.x : item.x,
        y: slot ? slot.y : item.y,
        rotate: slot ? slot.rotate : item.rotate,
      };
    });
  }, [about.corkboardItems]);

  const boardRef = useRef<HTMLDivElement>(null);
  const [corkItems, setCorkItems] = useState<CmsCorkboardItem[]>(initialCorkItems);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    setCorkItems(initialCorkItems);
  }, [initialCorkItems]);

  // Chapter 4: Cinema Museum hover
  const [hoveredFilmId, setHoveredFilmId] = useState<string | null>(null);

  // Scroll tracking for Video Hero & Dots Bridge
  useEffect(() => {
    const onScroll = () => {
      const vhEl = videoHeroRef.current;
      if (vhEl) {
        const rect = vhEl.getBoundingClientRect();
        const runway = Math.max(1, vhEl.offsetHeight - window.innerHeight);
        const p = Math.max(0, Math.min(1, -rect.top / runway));
        setVhProgress(p);
      }

      const brEl = bridgeRef.current;
      if (brEl) {
        const rect = brEl.getBoundingClientRect();
        const runway = Math.max(1, brEl.offsetHeight - window.innerHeight);
        const p = Math.max(0, Math.min(1, -rect.top / runway));
        setBridgeProgress(p);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Video transport timer (0..33s)
  useEffect(() => {
    if (!playing || vhProgress < 0.16) return;
    const id = window.setInterval(() => {
      setReelSec((s) => (s >= 33 ? 0 : s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, vhProgress]);

  // Timeline ink drawing canvas sizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = '#e33529';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    drawingRef.current = true;
    setHasInk(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const handleCanvasUp = () => {
    drawingRef.current = false;
  };

  const clearTimelineCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasInk(false);
    setActiveDotId(null);
    setSeeAll(false);
  };

  // Corkboard Dragging
  const startCorkDrag = (id: string, e: React.PointerEvent<HTMLElement>) => {
    const board = boardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const item = corkItems.find((c) => c.id === id);
    if (!item) return;
    const slot = CORK_REF_SLOTS[id];
    const curX = item.x ?? slot?.x ?? 20;
    const curY = item.y ?? slot?.y ?? 20;
    dragOffset.current = {
      dx: e.clientX - rect.left - (curX / 100) * rect.width,
      dy: e.clientY - rect.top - (curY / 100) * rect.height,
    };
    setDraggingId(id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const moveCorkDrag = (id: string, e: React.PointerEvent<HTMLElement>) => {
    if (draggingId !== id || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const xPct = Math.max(1, Math.min(86, ((e.clientX - rect.left - dragOffset.current.dx) / rect.width) * 100));
    const yPct = Math.max(1, Math.min(84, ((e.clientY - rect.top - dragOffset.current.dy) / rect.height) * 100));
    setCorkItems((prev) => prev.map((c) => (c.id === id ? { ...c, x: xPct, y: yPct } : c)));
  };

  const handleCorkKeyDown = (id: string, e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Home') {
      e.preventDefault();
      setCorkItems(initialCorkItems);
      return;
    }
    const delta = 2.5;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    setCorkItems((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (e.key === 'ArrowLeft') return { ...c, x: Math.max(1, c.x - delta) };
        if (e.key === 'ArrowRight') return { ...c, x: Math.min(86, c.x + delta) };
        if (e.key === 'ArrowUp') return { ...c, y: Math.max(1, c.y - delta) };
        return { ...c, y: Math.min(84, c.y + delta) };
      }),
    );
  };

  // Scroll math for Video Hero
  const splitProgress = Math.min(1, vhProgress / 0.34);
  const darkOpacity = Math.min(1, vhProgress / 0.28);
  const frameScale = vhProgress < 0.015 ? 0.0001 : Math.min(1, 0.04 + (vhProgress / 0.36) * 0.96);
  const meltProgress = Math.max(0, Math.min(1, (vhProgress - 0.66) / 0.3));
  const isMelting = meltProgress > 0.02;

  // Scroll math for Dots Bridge (0..1 across 4 phases)
  // 0.00-0.16: Constellation, 0.16-0.56: Timeline, 0.56-0.72: Mosaic, 0.72-1.00: World Atlas
  const showConstellation = bridgeProgress < 0.16;
  const showTimeline = bridgeProgress >= 0.16 && bridgeProgress < 0.56;
  const showMosaic = bridgeProgress >= 0.56 && bridgeProgress < 0.72;
  const showMap = bridgeProgress >= 0.72;

  // Dynamic CSS grid columns for desktop 7-strip cinema accordion
  const filmsGridTemplate = hoveredFilmId
    ? films.map((f) => (f.id === hoveredFilmId ? '1.85fr' : '1fr')).join(' ')
    : `repeat(${Math.max(1, films.length)}, 1fr)`;

  const mobilePoint = mappedTimelinePoints[mobileIdx] || mappedTimelinePoints[0];

  const renderHeroScribbleRow = (rowIdx: number) => (
    <div key={rowIdx} className="vh-head__row">
      <span
        className="vh-head__group vh-head__a"
        style={{ transform: `translate3d(${-splitProgress * 125}vw, 0, 0)` }}
      >
        <span className="vh-scribble-word">{about.videoHeroLines[0]}</span>
        <span className="vh-scribble-word vh-scribble-word--tilted">{about.videoHeroLines[1]}</span>
        <span className="vh-scribble-word">{about.videoHeroLines[2]}</span>
      </span>
      <span
        className="vh-head__group vh-head__b"
        style={{ transform: `translate3d(${splitProgress * 125}vw, 0, 0)` }}
      >
        <span className="vh-scribble-word vh-scribble-word--heavy">{about.videoHeroLines[3]}</span>
        <span className="vh-scribble-word">{about.videoHeroLines[4]}</span>
      </span>
    </div>
  );

  // Split manifesto heading so SUM is dark ink inside cinnabar heading
  const manifestoTitle = about.manifestoHeading || '... AND A SUM OF EVERYTHING I’VE LEARNED ON THE WAY.';
  const sumIdx = manifestoTitle.toUpperCase().indexOf('SUM');

  return (
    <main id="content" className="about-page">
      {/* =======================================================
          1. VIDEO HERO (#about-video-hero) — 3-Row Scribble + Frame + Cloth Melt
          ======================================================= */}
      <section
        id="about-video-hero"
        ref={videoHeroRef}
        className="about-video-hero"
        data-cursor="scroll"
      >
        <div className={`video-hero-hold${isMelting ? ' is-melting' : ''}`}>
          <div className="video-hero-dark" style={{ opacity: darkOpacity }} aria-hidden="true" />

          <h1 className="visually-hidden">{about.videoHeroLines.join(' ')}</h1>
          <div
            className="vh-head"
            aria-hidden="true"
            data-cms-path="about.videoHeroLines"
            style={{ opacity: isMelting ? 0 : 1 }}
          >
            <div className="vh-head__stack">
              {[0, 1, 2].map((r) => renderHeroScribbleRow(r))}
            </div>
          </div>

          <span
            className="vh-scroll-cue micro"
            style={{ opacity: Math.max(0, 1 - splitProgress * 4) }}
            aria-hidden="true"
          >
            scroll ↓
          </span>

          {/* 16:9 Zooming Cinema Frame */}
          <div
            className="video-hero-frame"
            style={{
              transform: `scale(${frameScale})`,
              opacity: vhProgress < 0.015 ? 0 : isMelting ? 0 : 1,
              pointerEvents: vhProgress >= 0.2 && !isMelting ? 'auto' : 'none',
            }}
          >
            <div className="vh-video-grid">
              <div className="vh-video-left">
                <div className="vh-scattered-quote" data-cms-path="about.videoQuote">
                  {about.videoQuote === 'BEING A COWARD IS CUTE ONLY IN THE WIZARD OF OZ.' ? (
                    SCATTERED_QUOTE_ROWS.map((row, idx) => (
                      <div key={idx} className={`vh-sq-row vh-sq-row--${idx}`}>
                        {row.map((w, wi) => (
                          <span key={wi}>{w}</span>
                        ))}
                      </div>
                    ))
                  ) : (
                    <p className="vh-video-quote">{about.videoQuote}</p>
                  )}
                </div>
              </div>

              <div className="vh-video-right" aria-hidden="true" data-cms-path="about.videoPosterUrl">
                {about.videoPosterUrl ? (
                  <img
                    src={resolveAssetUrl(about.videoPosterUrl)}
                    alt="About video poster"
                    className="vh-poster-img"
                  />
                ) : (
                  <div className="vh-film-reel-stage">
                    <div className="vh-film-scanlines" />
                    <svg viewBox="0 0 360 360" style={{ width: '86%', height: '86%', position: 'relative', zIndex: 1 }}>
                      <defs>
                        <radialGradient id="vh-warm" cx="50%" cy="40%" r="60%">
                          <stop offset="0%" stopColor="#d99d74" stopOpacity="0.45" />
                          <stop offset="100%" stopColor="#1b1410" stopOpacity="0.95" />
                        </radialGradient>
                      </defs>
                      <rect width="360" height="360" rx="8" fill="url(#vh-warm)" />
                      <circle cx="180" cy="142" r="52" fill="#cfa07a" opacity="0.9" />
                      <path d="M128 134 C128 84, 232 84, 232 134" fill="#1c1917" />
                      <path d="M104 336 C114 218, 246 218, 256 336 Z" fill="#c73529" />
                      <text x="20" y="34" fill="#f2a900" fontFamily="Courier Prime, monospace" fontSize="13">
                        {playing ? `● SUPER-8 0:${reelSec < 10 ? `0${reelSec}` : reelSec}` : '❚❚ PAUSED'}
                      </text>
                    </svg>
                  </div>
                )}
              </div>
            </div>

            <div className={`vh-transport${vhProgress > 0.3 ? ' is-live' : ''}`}>
              <button
                type="button"
                className="vh-tp-btn"
                aria-label={playing ? 'Pause reel' : 'Play reel'}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <rect x="6" y="5" width="4" height="14" />
                    <rect x="14" y="5" width="4" height="14" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <polygon points="6,4 20,12 6,20" />
                  </svg>
                )}
              </button>

              <div className="vh-seek-col">
                <div className="vh-seek-wrap">
                  <div className="vh-seek-track">
                    <div className="vh-seek-fill" style={{ width: `${(reelSec / 33) * 100}%` }} />
                  </div>
                  <span className="vh-seek-knob" style={{ left: `${(reelSec / 33) * 100}%` }} />
                  <label htmlFor="vh-reel-seek" className="visually-hidden">
                    Video timeline
                  </label>
                  <input
                    id="vh-reel-seek"
                    type="range"
                    min={0}
                    max={33}
                    value={reelSec}
                    onChange={(e) => setReelSec(Number(e.target.value))}
                    className="vh-seek-input"
                  />
                </div>
                <span className="vh-track-caption micro" aria-hidden="true">
                  i want a BIGGG life
                </span>
              </div>

              <span className="vh-time">{formatTime(reelSec)} / 0:33</span>

              <button
                type="button"
                className="vh-tp-btn"
                aria-label={muted ? 'Unmute reel' : 'Mute reel'}
                onClick={() => setMuted((m) => !m)}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                  {muted ? (
                    <line x1="22" y1="9" x2="16" y2="15" />
                  ) : (
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Crimson Cloth Melt Transition */}
          {meltProgress > 0 && (
            <div
              className="vh-cloth"
              style={{
                transform: `translateY(${(1 - meltProgress) * 100}%)`,
                opacity: meltProgress < 0.78 ? 1 : Math.max(0, (1 - meltProgress) * 4.5),
              }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="vh-cloth-wave">
                <path d="M0 160 Q 180 20 360 120 T 720 90 T 1080 130 T 1440 40 L 1440 240 L 0 240 Z" fill="#e33529" />
              </svg>
              <div className="vh-cloth-body" />
            </div>
          )}
        </div>
      </section>

      {/* =======================================================
          2. DOTS BRIDGE (Constellation -> Timeline -> Mosaic -> World Atlas)
          ======================================================= */}
      <div ref={bridgeRef} className="dots-bridge">
        <div className="dots-bridge-stage">
          {/* Phase A: Constellation Stage with 9 colored dots */}
          <section
            className="constellation-layer"
            style={{
              opacity: showConstellation ? 1 : 0,
              pointerEvents: showConstellation ? 'auto' : 'none',
            }}
            aria-label="Constellation intro"
          >
            <div className="constellation-dots-field" aria-hidden="true">
              {CONSTELLATION_DOTS.map((d, i) => (
                <span
                  key={i}
                  className="cn-orbit-dot"
                  style={{
                    left: `${d.x}%`,
                    top: `${d.y}%`,
                    width: d.size,
                    height: d.size,
                    backgroundColor: d.color,
                  }}
                />
              ))}
            </div>
            <p className="constellation-copy" data-cms-path="about.constellationText">
              {about.constellationText.includes('constellation') ? (
                <>
                  i’m a <span className="cinnabar">constellation</span>{' '}
                  {about.constellationText.split('constellation')[1]}
                </>
              ) : (
                about.constellationText
              )}
            </p>
          </section>

          {/* Phase B: #timeline (16 distributed dots + centered quote + pencil canvas) */}
          <section
            id="timeline"
            className={`timeline-layer${showTimeline ? ' in' : ''}`}
            style={{
              opacity: showTimeline ? 1 : 0,
              pointerEvents: showTimeline ? 'auto' : 'none',
            }}
            aria-label="Interactive timeline"
          >
            <canvas
              ref={canvasRef}
              className="timeline-ink"
              onPointerDown={handleCanvasDown}
              onPointerMove={handleCanvasMove}
              onPointerUp={handleCanvasUp}
            />

            <div className="timeline-center">
              <blockquote
                className={`timeline-quote${activeDotId || seeAll ? ' is-dim' : ''}`}
                data-cms-path="about.timelineQuote"
              >
                {about.timelineQuote}
                <cite className="micro">{about.timelineAuthor}</cite>
              </blockquote>
            </div>

            {mappedTimelinePoints.map((pt) => {
              const isOpen = seeAll || activeDotId === pt.id;
              const clampShift =
                pt.x < 16 ? '0%' : pt.x > 84 ? '-92%' : '-50%';
              return (
                <button
                  key={pt.id}
                  type="button"
                  className={`timeline-point-btn is-desktop-pt${isOpen ? ' is-active' : ''}`}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  onClick={() => setActiveDotId((cur) => (cur === pt.id ? null : pt.id))}
                  aria-label={`${pt.index} ${pt.title}`}
                  aria-pressed={isOpen}
                >
                  <span className="timeline-dot" style={{ backgroundColor: pt.dotColor }} />
                  <span className="timeline-num">{pt.index}</span>
                  <span
                    className={`timeline-story${isOpen ? ' is-open' : ''}`}
                    style={{ transform: `translateX(${clampShift})` }}
                  >
                    {pt.story}
                  </span>
                </button>
              );
            })}

            {/* Mobile Scattered Staggered Constellation Dots + Reader */}
            <div className="timeline-mobile-scatter">
              {mappedTimelinePoints.map((pt, idx) => (
                <button
                  key={`mob-${pt.id}`}
                  type="button"
                  className={`timeline-point-btn${mobileIdx === idx ? ' is-active' : ''}`}
                  style={
                    {
                      '--mobile-x': `${pt.mx}%`,
                      '--mobile-row': pt.mrow,
                      '--mobile-offset': `${pt.moff}px`,
                    } as React.CSSProperties
                  }
                  onClick={() => setMobileIdx(idx)}
                >
                  <span className="timeline-dot" style={{ backgroundColor: pt.dotColor }} />
                  <span className="timeline-num">{pt.index}</span>
                </button>
              ))}
            </div>

            {mobilePoint && (
              <div className="timeline-reader">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="micro cinnabar">
                    TAP A DOT AND CONNECT · {mobilePoint.index} / {mappedTimelinePoints.length}
                  </span>
                  <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="micro"
                      aria-label="Previous timeline dot"
                      onClick={() =>
                        setMobileIdx((i) => (i - 1 + mappedTimelinePoints.length) % mappedTimelinePoints.length)
                      }
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="micro"
                      aria-label="Next timeline dot"
                      onClick={() => setMobileIdx((i) => (i + 1) % mappedTimelinePoints.length)}
                    >
                      →
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '13.5px', color: 'var(--ink)' }}>{mobilePoint.story}</p>
                <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.2rem' }}>
                  <button
                    type="button"
                    className={`timeline-tool-btn${seeAll ? ' is-active' : ''}`}
                    onClick={() => setSeeAll((s) => !s)}
                  >
                    {seeAll ? '[ hide ]' : '[ see all ]'}
                  </button>
                  <button
                    type="button"
                    className="timeline-tool-btn"
                    disabled={!hasInk && !seeAll && !activeDotId}
                    onClick={clearTimelineCanvas}
                  >
                    [ clean up ]
                  </button>
                </div>
              </div>
            )}

            <div className="timeline-top-tools" role="group" aria-label="Canvas tools">
              <button
                type="button"
                className={`timeline-tool-btn${seeAll ? ' is-active' : ''}`}
                onClick={() => setSeeAll((s) => !s)}
              >
                <RollText text={seeAll ? '[ hide ]' : '[ see all ]'} />
              </button>
              <button
                type="button"
                className="timeline-tool-btn"
                disabled={!hasInk && !seeAll && !activeDotId}
                onClick={clearTimelineCanvas}
              >
                <RollText text="[ clean up ]" />
              </button>
            </div>
          </section>

          {/* Phase C: Mosaic Transition with Faint Grid + World Contours */}
          <section
            className="mosaic-layer"
            style={{
              opacity: showMosaic ? 1 : 0,
              pointerEvents: showMosaic ? 'auto' : 'none',
            }}
            aria-label="Mosaic transition"
          >
            <svg viewBox="0 0 1200 620" className="mosaic-map-bg" aria-hidden="true">
              {ATLAS_CONTINENTS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </svg>
            <p className="mosaic-title" data-cms-path="about.mosaicText">
              {about.mosaicText.includes('mosaic') ? (
                <>
                  ...and a <span className="cinnabar">mosaic</span>{' '}
                  {about.mosaicText.split('mosaic')[1]}
                </>
              ) : (
                about.mosaicText
              )}
            </p>
          </section>

          {/* Phase D: #map Embedded Interactive World Atlas */}
          <section
            id="map"
            className="atlas-embedded"
            style={{
              opacity: showMap ? 1 : 0,
              pointerEvents: showMap ? 'auto' : 'none',
            }}
            aria-label="Interactive world atlas"
          >
            <div
              className="atlas-pan-surface"
              onPointerDown={(e) => {
                atlasDragRef.current = {
                  active: true,
                  sx: e.clientX,
                  sy: e.clientY,
                  ox: atlasPan.x,
                  oy: atlasPan.y,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!atlasDragRef.current.active) return;
                const dx = e.clientX - atlasDragRef.current.sx;
                const dy = e.clientY - atlasDragRef.current.sy;
                setAtlasPan({
                  x: Math.max(-280, Math.min(280, atlasDragRef.current.ox + dx)),
                  y: Math.max(-180, Math.min(180, atlasDragRef.current.oy + dy)),
                });
              }}
              onPointerUp={() => {
                atlasDragRef.current.active = false;
              }}
            >
              <svg
                viewBox="0 0 1200 620"
                style={{
                  width: '100%',
                  height: '100%',
                  transform: `translate(${atlasPan.x}px, ${atlasPan.y}px) scale(${atlasZoom})`,
                  transition: atlasDragRef.current.active
                    ? 'none'
                    : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <rect width="1200" height="620" fill="#f3f3e9" />
                {/* Longitude / Latitude Graticule */}
                <g fill="none" stroke="rgba(41,41,41,0.1)" strokeWidth="0.8">
                  {[124, 248, 372, 496].map((y) => (
                    <line key={`lat-${y}`} x1="0" y1={y} x2="1200" y2={y} />
                  ))}
                  {[200, 400, 600, 800, 1000].map((x) => (
                    <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="620" />
                  ))}
                </g>

                {/* Detailed World Continents */}
                <g fill="rgba(41,41,41,0.035)" stroke="#292929" strokeWidth="1.15" strokeLinejoin="round">
                  {ATLAS_CONTINENTS.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                </g>

                {/* Visited Regions Subtle Tint */}
                <g fill="rgba(213, 43, 43, 0.14)" stroke="#d52b2b" strokeWidth="1">
                  {VISITED_COUNTRIES.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                </g>

                {/* Travel Pins */}
                {ATLAS_PINS.map((pin) => {
                  const active = hoveredPin === pin.id;
                  return (
                    <g
                      key={pin.id}
                      transform={`translate(${pin.x} ${pin.y})`}
                      onMouseEnter={() => setHoveredPin(pin.id)}
                      onMouseLeave={() => setHoveredPin(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      <circle r={active ? 11 : 7} fill="rgba(213,43,43,0.18)" />
                      <circle r={active ? 5.2 : 4} fill="#d52b2b" />
                      <text
                        x="9"
                        y="3.5"
                        fill={active ? '#d52b2b' : '#55524d'}
                        fontFamily="Geist Mono, monospace"
                        fontSize="10"
                        fontWeight={active ? 700 : 500}
                      >
                        {pin.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="atlas-controls" role="group" aria-label="Map controls">
              <button
                type="button"
                className="atlas-btn"
                aria-label="Zoom in"
                disabled={atlasZoom >= 2.25}
                onClick={() => setAtlasZoom((z) => Math.min(2.25, +(z + 0.25).toFixed(2)))}
              >
                +
              </button>
              <button
                type="button"
                className="atlas-btn"
                aria-label="Zoom out"
                disabled={atlasZoom <= 1}
                onClick={() => setAtlasZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
              >
                −
              </button>
              <button
                type="button"
                className="atlas-btn atlas-reset"
                aria-label="Reset to world view"
                disabled={atlasZoom === 1 && atlasPan.x === 0 && atlasPan.y === 0}
                onClick={() => {
                  setAtlasZoom(1);
                  setAtlasPan({ x: 0, y: 0 });
                }}
              >
                world
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* =======================================================
          3. INTERACTIVE CORKBOARD (#corkboard)
          ======================================================= */}
      <section
        id="corkboard"
        className="corkboard-section"
        data-cursor="scroll"
        data-cms-path="about.corkboardItems"
      >
        <h2 className="corkboard-heading" data-cms-path="about.corkboardHeading">
          {about.corkboardHeading.includes('scrapbook') ? (
            <>
              ... and a <span className="corkboard-heading-accent">scrapbook</span>{' '}
              {about.corkboardHeading.split('scrapbook')[1]}
            </>
          ) : (
            about.corkboardHeading
          )}
        </h2>

        <div className="corkboard-frame is-shown">
          <div
            ref={boardRef}
            className="corkboard-surface is-revealed"
            style={{ backgroundImage: `url("${CORK_TEXTURE_URI}")` }}
            data-cursor="drag"
          >
            {corkItems.map((item) => {
              const slot = CORK_REF_SLOTS[item.id];
              const width = slot?.w ?? (item.kind === 'sticker' ? '8%' : '15.5%');
              const z = slot?.z ?? (item.kind === 'sticker' ? 14 : 6);
              const tapeColor = slot?.tape || item.tapeColor || 'var(--tape-cream)';

              return (
                <article
                  key={item.id}
                  tabIndex={0}
                  role="button"
                  aria-label={`${item.title}: ${item.note}. Use arrow keys to move, Home to reset.`}
                  className={`cork-piece${item.kind === 'sticker' ? ' cork-piece--sticker' : ' cork-piece--photo'}${draggingId === item.id ? ' is-dragging is-moving' : ''}`}
                  style={
                    {
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      '--mx': `${slot?.mx ?? item.x}%`,
                      '--my': `${slot?.my ?? item.y}%`,
                      width,
                      transform: `rotate(${item.rotate}deg)`,
                      zIndex: draggingId === item.id ? 40 : z,
                    } as React.CSSProperties
                  }
                  onPointerDown={(e) => startCorkDrag(item.id, e)}
                  onPointerMove={(e) => moveCorkDrag(item.id, e)}
                  onPointerUp={() => setDraggingId(null)}
                  onKeyDown={(e) => handleCorkKeyDown(item.id, e)}
                >
                  {item.kind === 'polaroid' ? (
                    <div className="cork-paper">
                      <div className="cork-pin" aria-hidden="true">
                        <span style={{ backgroundColor: tapeColor }} />
                      </div>
                      <img
                        src={
                          item.imageUrl
                            ? resolveAssetUrl(item.imageUrl)
                            : getCorkPhotoSvgUri(item.id, item.title)
                        }
                        alt={item.title}
                        loading="lazy"
                        draggable={false}
                      />
                      <p className={`cork-photo-caption cork-photo-caption--${slot?.notePos || 'bottom-right'}`}>
                        {item.note}
                      </p>
                    </div>
                  ) : (
                    <div className="cork-sticker">
                      <img
                        src={
                          item.imageUrl
                            ? resolveAssetUrl(item.imageUrl)
                            : getCorkStickerSvg(item.id)
                        }
                        alt={item.title}
                        loading="lazy"
                        draggable={false}
                      />
                    </div>
                  )}
                </article>
              );
            })}

            <button
              type="button"
              className="corkboard-reset"
              aria-label="Reset arrangement"
              onClick={() => setCorkItems(initialCorkItems)}
            >
              [REFRESH]
            </button>
          </div>
        </div>
      </section>

      {/* =======================================================
          4. CINEMA MUSEUM ACCORDION (#films)
          ======================================================= */}
      <section
        id="films"
        className="films-acc"
        data-cursor="scroll"
        data-cms-path="about.films"
      >
        <h2 className="films-acc-title" data-cms-path="about.filmsHeading">
          {about.filmsHeading}
        </h2>

        <ul
          className="films-acc-row"
          style={{ gridTemplateColumns: filmsGridTemplate }}
          onMouseLeave={() => setHoveredFilmId(null)}
        >
          {films.map((film, idx) => {
            const expanded = hoveredFilmId === film.id;
            const ar = FILM_ASPECT_RATIOS[film.id] || 0.6667;
            const posterSrc = film.posterUrl
              ? resolveAssetUrl(film.posterUrl)
              : getFilmPosterSvgUri(film.id, film.title, film.accent, film.bg);

            return (
              <li
                key={film.id}
                className="films-acc-item"
                data-open={expanded ? 'true' : undefined}
                style={{ '--i': idx, '--ar': ar } as React.CSSProperties}
              >
                <button
                  type="button"
                  className="films-acc-frame"
                  aria-expanded={expanded}
                  onMouseEnter={() => setHoveredFilmId(film.id)}
                  onFocus={() => setHoveredFilmId(film.id)}
                  onClick={() => setHoveredFilmId((cur) => (cur === film.id ? null : film.id))}
                  data-cursor="open"
                >
                  <img src={posterSrc} alt={`${film.title} poster`} loading="lazy" draggable={false} />
                  <span className="micro films-acc-cap-hover" aria-hidden="true">
                    {film.title.toLowerCase()}
                  </span>
                </button>
                <p className="micro films-acc-cap">{film.title.toLowerCase()}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* =======================================================
          5. NUMBERED MANIFESTO (section.quotes-prose)
          ======================================================= */}
      <section
        className="quotes-prose"
        aria-label="Manifesto lessons"
        data-cms-path="about.manifestoQuotes"
      >
        <h2 className="prose-sum" data-cms-path="about.manifestoHeading">
          {sumIdx !== -1 ? (
            <>
              {manifestoTitle.slice(0, sumIdx)}
              <span className="is-ink">{manifestoTitle.slice(sumIdx, sumIdx + 3)}</span>
              {manifestoTitle.slice(sumIdx + 3)}
            </>
          ) : (
            manifestoTitle
          )}
        </h2>

        <p className="prose-body">
          {manifestoQuotes.map((q) => {
            const cleanText = q.text.endsWith('.') ? q.text.slice(0, -1) : q.text;
            const words = cleanText.trim().split(/\s+/);
            const firstWord = words[0] || '';
            const rest = words.slice(1).join(' ');
            return (
              <span key={q.index} className="prose-q" tabIndex={0}>
                <span className="prose-lead">
                  <span className="prose-n">{q.index}</span>
                  {firstWord}
                </span>
                {rest ? ` ${rest}` : ''}
                <span className="prose-stop">.</span>{' '}
              </span>
            );
          })}
        </p>
      </section>

      <SubpageFooter />
    </main>
  );
};
