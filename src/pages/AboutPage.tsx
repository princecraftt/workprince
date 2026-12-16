import React, { useEffect, useRef, useState } from 'react';
import { useCms } from '../context/CmsContext';
import type { CmsCorkboardItem } from '../types/cms';
import { SubpageFooter } from '../components/Footer';

const formatTime = (sec: number) => {
  const s = Math.round(sec);
  return `0:${s < 10 ? `0${s}` : s}`;
};

export const AboutPage: React.FC = () => {
  const { content } = useCms();
  const about = content.about;
  const timelinePoints = about.timelinePoints;
  const films = about.films;
  const manifestoQuotes = about.manifestoQuotes;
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
  const [atlasZoom, setAtlasZoom] = useState(1);

  // Chapter 3: Corkboard
  const boardRef = useRef<HTMLDivElement>(null);
  const [corkItems, setCorkItems] = useState<CmsCorkboardItem[]>(about.corkboardItems);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    setCorkItems(about.corkboardItems);
  }, [about.corkboardItems]);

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
    if (!playing || vhProgress < 0.2) return;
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
    if (!canvas) return;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Corkboard Dragging
  const startCorkDrag = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    const board = boardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const item = corkItems.find((c) => c.id === id);
    if (!item) return;
    dragOffset.current = {
      dx: e.clientX - rect.left - (item.x / 100) * rect.width,
      dy: e.clientY - rect.top - (item.y / 100) * rect.height,
    };
    setDraggingId(id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const moveCorkDrag = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingId !== id || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const xPct = Math.max(2, Math.min(86, ((e.clientX - rect.left - dragOffset.current.dx) / rect.width) * 100));
    const yPct = Math.max(2, Math.min(82, ((e.clientY - rect.top - dragOffset.current.dy) / rect.height) * 100));
    setCorkItems((prev) => prev.map((c) => (c.id === id ? { ...c, x: xPct, y: yPct } : c)));
  };

  const handleCorkKeyDown = (id: string, e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Home') {
      e.preventDefault();
      setCorkItems(about.corkboardItems);
      return;
    }
    const delta = 2.5;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    setCorkItems((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (e.key === 'ArrowLeft') return { ...c, x: Math.max(2, c.x - delta) };
        if (e.key === 'ArrowRight') return { ...c, x: Math.min(86, c.x + delta) };
        if (e.key === 'ArrowUp') return { ...c, y: Math.max(2, c.y - delta) };
        return { ...c, y: Math.min(82, c.y + delta) };
      }),
    );
  };

  // Scroll math for Video Hero
  const splitProgress = Math.min(1, vhProgress / 0.42);
  const darkOpacity = Math.min(1, vhProgress / 0.35);
  const frameScale = vhProgress < 0.02 ? 0.0001 : Math.min(1, 0.05 + (vhProgress / 0.45) * 0.95);
  const meltProgress = Math.max(0, Math.min(1, (vhProgress - 0.62) / 0.32));

  // Scroll math for Dots Bridge (0..1 across 4 phases)
  // 0.00-0.18: Constellation, 0.18-0.60: Interactive Timeline, 0.60-0.75: Mosaic, 0.75-1.00: World Map
  const showConstellation = bridgeProgress < 0.18;
  const showTimeline = bridgeProgress >= 0.18 && bridgeProgress < 0.62;
  const showMosaic = bridgeProgress >= 0.62 && bridgeProgress < 0.76;
  const showMap = bridgeProgress >= 0.76;

  // Dynamic CSS grid columns for desktop cinema accordion
  const filmsGridTemplate = hoveredFilmId
    ? films.map((f) => (f.id === hoveredFilmId ? '1.95fr' : '1fr')).join(' ')
    : `repeat(${Math.max(1, films.length)}, 1fr)`;

  const mobilePoint = timelinePoints[mobileIdx] || timelinePoints[0];

  return (
    <main id="content">
      {/* =======================================================
          1. VIDEO HERO (#about-video-hero) — Scroll-Choreographed
          ======================================================= */}
      <section id="about-video-hero" ref={videoHeroRef} className="about-video-hero">
        <div className="video-hero-hold">
          <div className="video-hero-dark" style={{ opacity: darkOpacity }} aria-hidden="true" />

          {/* 3 Stacked Rows of Scribbled Ink Words */}
          <h1 className="visually-hidden">{about.videoHeroLines.join(' ')}</h1>
          <div className="vh-head" aria-hidden="true" data-cms-path="about.videoHeroLines">
            <div className="vh-head-row">
              <span style={{ transform: `translate3d(${-splitProgress * 125}vw, 0, 0)` }}>
                {about.videoHeroLines[0]}
              </span>
              <span
                className="vh-head-scribble"
                style={{ transform: `translate3d(${splitProgress * 125}vw, 0, 0)` }}
              >
                {about.videoHeroLines[1]}
              </span>
            </div>
            <div className="vh-head-row">
              <span
                className="vh-head-scribble"
                style={{ transform: `translate3d(${-splitProgress * 125}vw, 0, 0)` }}
              >
                {about.videoHeroLines[2]}
              </span>
              <span style={{ transform: `translate3d(${splitProgress * 125}vw, 0, 0)` }}>
                {about.videoHeroLines[3]}
              </span>
            </div>
            <div className="vh-head-row">
              <span style={{ transform: `translate3d(${splitProgress * 125}vw, 0, 0)` }}>
                {about.videoHeroLines[4]}
              </span>
            </div>
          </div>

          {/* 16:9 Zooming Video Frame */}
          <div
            className="video-hero-frame"
            style={{
              transform: `scale(${frameScale})`,
              opacity: vhProgress < 0.02 ? 0 : 1 - meltProgress,
              pointerEvents: vhProgress >= 0.25 && meltProgress < 0.5 ? 'auto' : 'none',
            }}
          >
            <div className="vh-video-grid">
              <div className="vh-video-left">
                <p className="vh-video-quote" data-cms-path="about.videoQuote">
                  {about.videoQuote}
                </p>
              </div>
              <div className="vh-video-right" aria-hidden="true" data-cms-path="about.videoPosterUrl">
                {about.videoPosterUrl ? (
                  <img
                    src={about.videoPosterUrl}
                    alt="About video poster"
                    style={{ width: '82%', height: '82%', objectFit: 'cover', borderRadius: 16 }}
                  />
                ) : (
                  <svg viewBox="0 0 360 360" style={{ width: '82%', height: '82%' }}>
                    <rect width="360" height="360" rx="16" fill="#2c211b" />
                    <circle cx="180" cy="142" r="54" fill="#d99d74" />
                    <path d="M108 330C118 220 242 220 252 330" fill="#e33529" />
                    <text x="20" y="34" fill="#f2a900" fontFamily="Geist Mono, monospace" fontSize="13">
                      {playing ? `● REC 0:${reelSec < 10 ? `0${reelSec}` : reelSec}` : '❚❚ PAUSED'}
                    </text>
                  </svg>
                )}
              </div>
            </div>

            <div className="vh-transport" style={{ opacity: vhProgress > 0.32 ? 1 : 0 }}>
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

          {/* Cinnabar Cloth Melt Curtain */}
          {meltProgress > 0 && (
            <div
              className="vh-cloth-melt"
              style={{
                transform: `translateY(${(1 - meltProgress) * 100}%)`,
                opacity: meltProgress < 0.8 ? 1 : (1 - meltProgress) * 5,
              }}
              aria-hidden="true"
            />
          )}
        </div>
      </section>

      {/* =======================================================
          2. DOTS BRIDGE (Constellation -> Timeline -> Mosaic -> Map)
          ======================================================= */}
      <div ref={bridgeRef} className="dots-bridge">
        <div className="dots-bridge-stage">
          {/* Phase A: Constellation Stage */}
          <section
            className="constellation-layer"
            style={{
              opacity: showConstellation ? 1 : 0,
              pointerEvents: showConstellation ? 'auto' : 'none',
            }}
            aria-label="Constellation intro"
          >
            <p className="constellation-copy" data-cms-path="about.constellationText">
              {about.constellationText}
            </p>
          </section>

          {/* Phase B: #timeline (16 tiny dots + centered Steve Jobs quote + freehand drawing) */}
          <section
            id="timeline"
            className="timeline-layer"
            style={{
              opacity: showTimeline ? 1 : 0,
              pointerEvents: showTimeline ? 'auto' : 'none',
            }}
            aria-label="Interactive timeline"
          >
            <canvas
              ref={canvasRef}
              className="timeline-ink"
              data-cursor="draw"
              onPointerDown={handleCanvasDown}
              onPointerMove={handleCanvasMove}
              onPointerUp={handleCanvasUp}
            />

            <div className="timeline-center">
              <blockquote className={`timeline-quote${activeDotId || seeAll ? ' is-dim' : ''}`} data-cms-path="about.timelineQuote">
                {about.timelineQuote}
                <cite className="micro">{about.timelineAuthor}</cite>
              </blockquote>
            </div>

            {timelinePoints.map((pt) => {
              const isOpen = seeAll || activeDotId === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  className={`timeline-point-btn is-desktop-pt${isOpen ? ' is-active' : ''}`}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  onClick={() => setActiveDotId((cur) => (cur === pt.id ? null : pt.id))}
                  aria-label={`${pt.index} ${pt.title}`}
                >
                  <span className="timeline-dot" style={{ backgroundColor: pt.color }} />
                  <span className="timeline-num">{pt.index}</span>
                  {isOpen && <span className="timeline-story">{pt.story}</span>}
                </button>
              );
            })}

            {/* Mobile 3-Column Dots + Reader */}
            <div className="timeline-mobile-grid">
              {timelinePoints.map((pt, idx) => (
                <button
                  key={`mob-${pt.id}`}
                  type="button"
                  className={`timeline-point-btn${mobileIdx === idx ? ' is-active' : ''}`}
                  onClick={() => setMobileIdx(idx)}
                >
                  <span className="timeline-dot" style={{ backgroundColor: pt.color }} />
                  <span className="timeline-num">{pt.index}</span>
                </button>
              ))}
            </div>

            {mobilePoint && (
              <div className="timeline-reader">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="micro cinnabar">
                    TAP A DOT · {mobilePoint.index} / {timelinePoints.length}
                  </span>
                  <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="micro"
                      onClick={() =>
                        setMobileIdx((i) => (i - 1 + timelinePoints.length) % timelinePoints.length)
                      }
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="micro"
                      onClick={() => setMobileIdx((i) => (i + 1) % timelinePoints.length)}
                    >
                      →
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--grey)' }}>{mobilePoint.story}</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.2rem' }}>
                  <button
                    type="button"
                    className={`timeline-tool-btn${seeAll ? ' is-active' : ''}`}
                    onClick={() => setSeeAll((s) => !s)}
                  >
                    {seeAll ? '[ HIDE ]' : '[ SEE ALL ]'}
                  </button>
                  <button type="button" className="timeline-tool-btn" onClick={clearTimelineCanvas}>
                    [ CLEAN UP ]
                  </button>
                </div>
              </div>
            )}

            <div className="timeline-top-tools">
              <button
                type="button"
                className={`timeline-tool-btn${seeAll ? ' is-active' : ''}`}
                onClick={() => setSeeAll((s) => !s)}
              >
                {seeAll ? '[ HIDE ]' : '[ SEE ALL ]'}
              </button>
              <button type="button" className="timeline-tool-btn" onClick={clearTimelineCanvas}>
                [ CLEAN UP ]
              </button>
            </div>
          </section>

          {/* Phase C: Mosaic Transition */}
          <section
            className="mosaic-layer"
            style={{
              opacity: showMosaic ? 1 : 0,
              pointerEvents: showMosaic ? 'auto' : 'none',
            }}
            aria-label="Mosaic transition"
          >
            <p className="mosaic-title" data-cms-path="about.mosaicText">
              {about.mosaicText}
            </p>
          </section>

          {/* Phase D: #map Embedded World Atlas on #f3f3e9 */}
          <section
            id="map"
            className="atlas-embedded"
            style={{
              opacity: showMap ? 1 : 0,
              pointerEvents: showMap ? 'auto' : 'none',
            }}
            aria-label="Interactive world atlas"
          >
            <svg
              viewBox="0 0 1200 700"
              style={{
                width: '100%',
                height: '100%',
                transform: `scale(${atlasZoom})`,
                transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <rect width="1200" height="700" fill="#f3f3e9" />
              <g fill="none" stroke="rgba(41,41,41,0.12)" strokeWidth="0.8">
                <line x1="0" y1="350" x2="1200" y2="350" />
                <line x1="600" y1="0" x2="600" y2="700" />
              </g>
              <g fill="rgba(28,27,26,0.03)" stroke="#292929" strokeWidth="1.25" strokeLinejoin="round">
                {/* North America */}
                <path d="M95 155 L145 110 L245 100 L315 125 L350 170 L325 225 L290 250 L255 295 L230 335 L200 320 L180 280 L135 235 L105 190 Z" />
                {/* Greenland */}
                <path d="M355 72 L425 60 L445 108 L390 132 Z" />
                {/* South America */}
                <path d="M250 355 L315 352 L370 398 L392 455 L345 535 L302 615 L278 585 L268 485 L242 415 Z" />
                {/* Europe */}
                <path d="M510 155 L548 112 L620 105 L650 142 L630 198 L580 218 L538 228 L508 205 Z" />
                {/* Africa */}
                <path d="M512 248 L595 242 L645 275 L678 345 L665 425 L622 505 L575 540 L542 465 L525 385 L488 330 L495 278 Z" />
                {/* Asia + India + SE Asia */}
                <path d="M645 115 L775 95 L930 105 L1055 138 L1045 195 L995 235 L955 268 L915 335 L872 342 L850 302 L815 322 L785 382 L755 340 L725 295 L680 280 L648 242 L638 170 Z" />
                {/* Japan / Indonesia */}
                <path d="M998 225 L1022 212 L1030 245 L1006 258 Z" />
                <path d="M875 375 L945 385 L970 405 L895 405 Z" />
                {/* Australia */}
                <path d="M905 445 L995 435 L1045 485 L1035 552 L965 568 L915 532 L895 485 Z" />
              </g>
              {/* Travel pins across India & SE Asia */}
              {[
                { x: 775, y: 270, label: 'MANALI / SARCHU' },
                { x: 765, y: 310, label: 'JAISALMER' },
                { x: 785, y: 345, label: 'HYDERABAD / BLR' },
                { x: 760, y: 390, label: 'LAKSHADWEEP' },
                { x: 895, y: 330, label: 'DA NANG / HOI AN' },
              ].map((pin) => (
                <g key={pin.label} transform={`translate(${pin.x} ${pin.y})`}>
                  <circle r="5.5" fill="#e33529" />
                  <text x="10" y="4" fill="#6b6862" fontFamily="Geist Mono, monospace" fontSize="11">
                    {pin.label}
                  </text>
                </g>
              ))}
            </svg>

            <div className="atlas-controls">
              <button
                type="button"
                className="atlas-btn"
                aria-label="Zoom in"
                onClick={() => setAtlasZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
              >
                +
              </button>
              <button
                type="button"
                className="atlas-btn"
                aria-label="Zoom out"
                onClick={() => setAtlasZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
              >
                −
              </button>
              <button
                type="button"
                className="atlas-btn"
                aria-label="Reset world view"
                onClick={() => setAtlasZoom(1)}
              >
                ⌖
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* =======================================================
          3. INTERACTIVE CORKBOARD (#corkboard)
          ======================================================= */}
      <section id="corkboard" className="corkboard-section" data-cms-path="about.corkboardItems">
        <h2 className="corkboard-heading" data-cms-path="about.corkboardHeading">
          {about.corkboardHeading}
        </h2>

        <div ref={boardRef} className="corkboard-frame" data-cursor="drag">
          {corkItems.map((item) => (
            <div
              key={item.id}
              tabIndex={0}
              role="button"
              aria-label={`${item.title}: ${item.note}. Use arrow keys to move, Home to reset.`}
              className={`cork-item${draggingId === item.id ? ' is-dragging' : ''}`}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: `rotate(${item.rotate}deg)`,
                zIndex: item.kind === 'sticker' ? 14 : 6,
              }}
              onPointerDown={(e) => startCorkDrag(item.id, e)}
              onPointerMove={(e) => moveCorkDrag(item.id, e)}
              onPointerUp={() => setDraggingId(null)}
              onKeyDown={(e) => handleCorkKeyDown(item.id, e)}
            >
              {item.kind === 'polaroid' ? (
                <div className="cork-polaroid">
                  <div className="cork-tape" style={{ background: item.tapeColor ?? 'var(--tape-cream)' }} />
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      style={{
                        width: '100%',
                        aspectRatio: '4 / 3',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        aspectRatio: '4 / 3',
                        background: `linear-gradient(145deg, ${item.bg}, #fff)`,
                        display: 'grid',
                        placeItems: 'center',
                        padding: 6,
                        textAlign: 'center',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.68rem',
                          color: item.accent,
                          fontWeight: 700,
                        }}
                      >
                        {item.title}
                      </span>
                    </div>
                  )}
                  <p className="cork-scrap-note">{item.note}</p>
                </div>
              ) : (
                <div
                  style={{
                    background: item.bg,
                    border: `2px solid ${item.accent}`,
                    borderRadius: 12,
                    padding: '0.45rem 0.78rem',
                    boxShadow: '0 6px 14px rgba(0,0,0,0.22)',
                    textAlign: 'center',
                  }}
                >
                  <span className="micro" style={{ color: item.accent, fontWeight: 700 }}>
                    {item.title}
                  </span>
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            className="cork-reset"
            onClick={() => setCorkItems(about.corkboardItems)}
          >
            [REFRESH]
          </button>
        </div>
      </section>

      {/* =======================================================
          4. CINEMA MUSEUM ACCORDION (#films)
          ======================================================= */}
      <section id="films" className="films-acc-section" data-cms-path="about.films">
        <h2 className="films-heading" data-cms-path="about.filmsHeading">
          {about.filmsHeading}
        </h2>

        <div
          className="films-acc"
          style={{ gridTemplateColumns: filmsGridTemplate }}
          onMouseLeave={() => setHoveredFilmId(null)}
        >
          {films.map((film) => {
            const expanded = hoveredFilmId === film.id;
            return (
              <button
                key={film.id}
                type="button"
                className="films-acc-frame"
                aria-expanded={expanded}
                onMouseEnter={() => setHoveredFilmId(film.id)}
                onFocus={() => setHoveredFilmId(film.id)}
                onClick={() => setHoveredFilmId((cur) => (cur === film.id ? null : film.id))}
                data-cursor="open"
              >
                <div
                  className="films-acc-poster"
                  style={{
                    width: '100%',
                    height: '100%',
                    background: `radial-gradient(circle at 50% 34%, ${film.accent}55, ${film.bg} 74%)`,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {film.posterUrl ? (
                    <img
                      src={film.posterUrl}
                      alt={film.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  ) : (
                    <svg viewBox="0 0 180 340" style={{ width: '100%', height: '100%' }} aria-hidden="true">
                      <rect width="180" height="340" fill={film.bg} />
                      <circle cx="90" cy="128" r="46" fill={film.accent} opacity="0.28" />
                      <path d="M24 270 Q 90 190 156 270 L156 340 L24 340 Z" fill="#0e0d0c" opacity="0.65" />
                    </svg>
                  )}
                </div>

                <div className="films-acc-overlay">
                  <span className="films-acc-title">{film.title}</span>
                </div>

                <span className="films-mobile-title">{film.title}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* =======================================================
          5. NUMBERED MANIFESTO (section.quotes-prose)
          ======================================================= */}
      <section className="quotes-prose" aria-label="Manifesto lessons" data-cms-path="about.manifestoQuotes">
        <h2 className="prose-sum" data-cms-path="about.manifestoHeading">
          {about.manifestoHeading}
        </h2>

        <p className="prose-body">
          {manifestoQuotes.map((q) => {
            const cleanText = q.text.endsWith('.') ? q.text.slice(0, -1) : q.text;
            return (
              <span key={q.index} className="prose-q">
                <span className="prose-num">{q.index}</span> {cleanText}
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
