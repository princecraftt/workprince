import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCms } from '../context/CmsContext';
import { resolveAssetUrl } from '../lib/assetUrl';
import {
  AEGISUB_DESK_URI,
  ALBUM_DECKS,
  AMRAK_CREDITS_URI,
  AlbumDeckConfig,
  BASKETBALL_SECTIONS,
  CANVA_COVER_URI,
  NEON_LETTERS,
  SCATTER_PHOTOS,
} from '../data/playgroundMedia';
import { SubpageFooter } from '../components/Footer';

export const PlaygroundPage: React.FC = () => {
  const { content } = useCms();
  const pg = content.playground;

  const scatterPhotos = useMemo(() => {
    const baseById = new Map(SCATTER_PHOTOS.map((p) => [p.id, p]));
    if (!pg.scatterPhotos || pg.scatterPhotos.length === 0) {
      return [];
    }
    return pg.scatterPhotos.map((p, idx) => {
      const fallback = baseById.get(p.id);
      return {
        ...p,
        src: p.imageUrl
          ? resolveAssetUrl(p.imageUrl)
          : fallback?.src || SCATTER_PHOTOS[idx % SCATTER_PHOTOS.length]?.src || '',
        col4Row: p.col4Row ?? fallback?.col4Row ?? (idx >= 9 && idx < 12 ? idx - 8 : undefined),
      };
    });
  }, [pg.scatterPhotos]);

  const decks = useMemo<AlbumDeckConfig[]>(() => {
    return ALBUM_DECKS.map((baseDeck) => {
      const cmsDeck = pg.decks?.find((d) => d.id === baseDeck.id);
      if (!cmsDeck) return baseDeck;
      const baseCardMap = new Map(baseDeck.cards.map((c) => [c.id, c]));
      return {
        ...baseDeck,
        cards: (cmsDeck.cards || []).map((card, i) => ({
          id: card.id,
          title: card.title,
          sub: card.sub,
          src: card.imageUrl
            ? resolveAssetUrl(card.imageUrl)
            : baseCardMap.get(card.id)?.src || baseDeck.cards[i]?.src || '',
        })),
      };
    });
  }, [pg.decks]);
  // 1. Neon per-letter flicker mask
  const [litLetters, setLitLetters] = useState<boolean[]>(() => Array(NEON_LETTERS.length).fill(true));

  // 2. Video embeds
  const [joyPlaying, setJoyPlaying] = useState(false);
  const [amrakPlaying, setAmrakPlaying] = useState(false);

  // 3. Photography scatter grid fly-to-center state
  const [activeScatterId, setActiveScatterId] = useState<string | null>(null);
  const [scatterStyle, setScatterStyle] = useState<React.CSSProperties>({});
  const scatterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // 4. Canva Lightbox (.pgl)
  const [canvaOpen, setCanvaOpen] = useState(false);

  // 5. Album Decks & Carousel Modal (.pcr)
  const [deckOrder, setDeckOrder] = useState<Record<string, number>>({});
  const [activeModalDeck, setActiveModalDeck] = useState<AlbumDeckConfig | null>(null);
  const [modalIndex, setModalIndex] = useState(0);

  // 6. Basketball Jump Menu (.pm)
  const [pmShown, setPmShown] = useState(false);
  const [pmOpen, setPmOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState(BASKETBALL_SECTIONS[0].id);

  // Per-letter realistic neon flicker
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setLitLetters((prev) =>
        prev.map((_, idx) => {
          // Keep PLAY mostly steady; let G R O U N D flicker organically
          if (idx < 4) return Math.random() > 0.04;
          return Math.random() > 0.24;
        }),
      );
    }, 180);

    return () => window.clearInterval(id);
  }, []);

  // Basketball menu visibility & active section tracker
  useEffect(() => {
    const onScroll = () => {
      setPmShown(window.scrollY > 240);
      for (const sec of BASKETBALL_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.48 && rect.bottom >= 90) {
          setCurrentSection(sec.id);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scatter grid click: fly selected card cleanly to viewport center
  const closeScatter = useCallback(() => {
    setActiveScatterId(null);
    setScatterStyle({});
  }, []);

  const toggleScatter = (id: string, rot: number) => {
    if (activeScatterId === id) {
      closeScatter();
      return;
    }

    const btn = scatterBtnRefs.current[id];
    if (!btn) return;
    const rect = btn.getBoundingClientRect();

    const targetH = Math.min(window.innerHeight * 0.66, 594);
    let targetW = targetH * 0.8;
    if (targetW > window.innerWidth * 0.88) {
      targetW = window.innerWidth * 0.88;
    }
    const finalH = targetW / 0.8;

    const targetLeft = (window.innerWidth - targetW) / 2;
    const targetTop = (window.innerHeight - finalH) / 2;
    const dx = targetLeft - rect.left;
    const dy = targetTop - rect.top;

    setActiveScatterId(id);
    setScatterStyle({
      width: `${targetW}px`,
      height: `${finalH}px`,
      transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${(rot / 2).toFixed(2)}deg)`,
    });
  };

  // Global Escape handler for scatter, Canva lightbox, strip carousel, and basketball menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeModalDeck) setActiveModalDeck(null);
        else if (canvaOpen) setCanvaOpen(false);
        else if (activeScatterId) closeScatter();
        else if (pmOpen) setPmOpen(false);
      } else if (activeModalDeck) {
        if (e.key === 'ArrowRight') {
          setModalIndex((i) => (i + 1) % activeModalDeck.cards.length);
        } else if (e.key === 'ArrowLeft') {
          setModalIndex(
            (i) => (i - 1 + activeModalDeck.cards.length) % activeModalDeck.cards.length,
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModalDeck, canvaOpen, activeScatterId, pmOpen, closeScatter]);

  const openDeckModal = (deck: AlbumDeckConfig) => {
    if (deck.cards.length === 0) return;
    setActiveModalDeck(deck);
    setModalIndex((deckOrder[deck.id] ?? 0) % deck.cards.length);
  };

  const closeDeckModal = () => {
    if (activeModalDeck) {
      setDeckOrder((prev) => ({ ...prev, [activeModalDeck.id]: modalIndex }));
    }
    setActiveModalDeck(null);
  };

  const scrubDeck = (deck: AlbumDeckConfig, dir: 1 | -1) => {
    if (deck.cards.length === 0) return;
    setDeckOrder((prev) => ({
      ...prev,
      [deck.id]: ((prev[deck.id] ?? 0) + dir + deck.cards.length) % deck.cards.length,
    }));
  };

  const renderDeck = (deck: AlbumDeckConfig) => {
    const topIdx = deck.cards.length > 0 ? (deckOrder[deck.id] ?? 0) % deck.cards.length : 0;
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 810;
    const w = isNarrow ? deck.widthMobile : deck.widthDesktop;
    const h = w / deck.aspect;

    return (
      <div
        className="pga-half"
        onWheel={(e) => {
          if (Math.abs(e.deltaX) > 12) scrubDeck(deck, e.deltaX > 0 ? 1 : -1);
        }}
      >
        <div
          className="pga-deck"
          role="button"
          tabIndex={0}
          aria-label={`Open ${deck.id} gallery`}
          style={{ width: `${w}px`, height: `${h}px` }}
          onClick={() => openDeckModal(deck)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openDeckModal(deck);
            }
          }}
        >
          {deck.cards.map((card, cIdx) => {
            const offset = (cIdx - topIdx + deck.cards.length) % deck.cards.length;
            const visibleOffset = Math.min(offset, 5);
            const tx = visibleOffset * 1.4;
            const ty = offset === 0 ? -2 : visibleOffset * 1.6;
            const rot = visibleOffset * 1.6;

            return (
              <div
                key={card.id}
                className="pga-card"
                style={{
                  zIndex: deck.cards.length - offset,
                  transform: `translate(${tx}%, ${ty}%) rotate(${rot}deg)`,
                  opacity: offset > 5 ? 0 : 1,
                }}
              >
                <img src={card.src} alt="" draggable={false} />
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const planeAdsDeck = decks[0];
  const postersDeck = decks[1];
  const postcardsDeck = decks[2];
  const hobbiesDeck = decks[3];
  const bannersDeck = decks[4];

  const getDeckCaption = (id: string, fallback: string) =>
    pg.decks?.find((d) => d.id === id)?.caption || fallback;

  const shortThumbSrc = pg.shortFilmThumbUrl
    ? resolveAssetUrl(pg.shortFilmThumbUrl)
    : `https://img.youtube.com/vi/${pg.shortFilmYoutubeId || '3VtMVO22pgc'}/maxresdefault.jpg`;
  const canvaCoverSrc = pg.canvaCoverUrl ? resolveAssetUrl(pg.canvaCoverUrl) : CANVA_COVER_URI;
  const amrakCreditsSrc = pg.amrakCreditsUrl
    ? resolveAssetUrl(pg.amrakCreditsUrl)
    : AMRAK_CREDITS_URI;
  const aegisubSrc = pg.aegisubImageUrl ? resolveAssetUrl(pg.aegisubImageUrl) : AEGISUB_DESK_URI;

  return (
    <main id="content" className="playground-page">
      {/* 1. NEON HERO (.neon-fold) */}
      <section className="neon-fold">
        <h1 className="neon-title">
          <span className="visually-hidden">playground</span>
          <span className="neon-stack" aria-hidden="true">
            {NEON_LETTERS.map((letter, idx) => (
              <svg
                key={`aura-${letter.id}`}
                className={`neon-aura-layer${litLetters[idx] ? ' on' : ''}`}
                viewBox="0 0 377.2 304.2"
                style={{ '--tube': 3.69 } as React.CSSProperties}
              >
                <defs>
                  <filter id={`pg-aura-${letter.id}`} x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="near" />
                    <feComponentTransfer in="near" result="nearA">
                      <feFuncA type="linear" slope="0.4" />
                    </feComponentTransfer>
                    <feGaussianBlur in="SourceGraphic" stdDeviation="20" result="far" />
                    <feComponentTransfer in="far" result="farA">
                      <feFuncA type="linear" slope="0.2" />
                    </feComponentTransfer>
                    <feMerge>
                      <feMergeNode in="farA" />
                      <feMergeNode in="nearA" />
                    </feMerge>
                  </filter>
                </defs>
                <path
                  className="neon-aura"
                  d={letter.d}
                  filter={`url(#pg-aura-${letter.id})`}
                />
              </svg>
            ))}

            <svg
              className="neon-sign"
              viewBox="0 0 377.2 304.2"
              style={{ '--tube': 3.69 } as React.CSSProperties}
            >
              <defs>
                <filter id="pg-neon-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="bloom" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="soft" />
                  <feComponentTransfer in="soft" result="softA">
                    <feFuncA type="linear" slope="0.35" />
                  </feComponentTransfer>
                  <feMerge>
                    <feMergeNode in="softA" />
                    <feMergeNode in="bloom" />
                  </feMerge>
                </filter>
              </defs>

              {NEON_LETTERS.map((letter, idx) => (
                <g key={letter.id} className={`neon-l${litLetters[idx] ? ' on' : ''}`}>
                  <path className="neon-glow" d={letter.d} filter="url(#pg-neon-glow)" />
                  <path className="neon-tube" d={letter.d} />
                  <path className="neon-core" d={letter.d} />
                </g>
              ))}
            </svg>
          </span>
        </h1>
      </section>

      {/* 2. SHORT FILM (.pgv) */}
      <section id="pg-short-film" className="pgv" data-cms-path="playground.shortFilmCaption">
        <h2 className="pgv-title hand-glow">
          {pg.shortFilmCaption}
        </h2>

        <div className="pgv-col">
          <div className="pgv-frame" data-cms-path="playground.shortFilmYoutubeId">
            {joyPlaying ? (
              <iframe
                className="pgv-embed"
                src={`https://www.youtube-nocookie.com/embed/${pg.shortFilmYoutubeId || '3VtMVO22pgc'}?autoplay=1`}
                title={pg.shortFilmCaption}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                className="pgv-play"
                aria-label="Play the joy of living alone short film"
                onClick={() => setJoyPlaying(true)}
              >
                <img
                  src={shortThumbSrc}
                  alt="the joy of living alone film thumbnail"
                />
                <span className="micro pgv-chip">play</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. PHOTOGRAPHY SCATTER GRID (.sg.sg--four) */}
      <section
        id="pg-photography"
        className="sg sg--four"
        data-open={activeScatterId !== null ? 'true' : 'false'}
        data-cms-path="playground.scatterPhotos"
      >
        <div className="sg-scrim" aria-hidden="true" onClick={closeScatter} />

        <div className="sn-head">
          <span className="micro sn-shot" data-cms-path="playground.scatterShotLabel">
            {pg.scatterShotLabel}
          </span>
          <div className="sn-note-wrap">
            <p className="sn-note hand-glow" data-cms-path="playground.scatterNote">
              {pg.scatterNote}
            </p>
            <svg viewBox="0 0 42 42" width="36" height="36" fill="none" stroke="#e33529" strokeWidth="2.4" strokeLinecap="round">
              <path d="M32 6 C 28 24, 18 30, 8 34" />
              <path d="M14 26 L7 34 L17 37" />
            </svg>
          </div>
        </div>

        <div className="sg-grid">
          {scatterPhotos.map((photo) => {
            const isOpen = activeScatterId === photo.id;
            return (
              <div
                key={photo.id}
                className="sg-slot"
                data-col4-row={photo.col4Row}
              >
                <button
                  ref={(el) => {
                    scatterBtnRefs.current[photo.id] = el;
                  }}
                  type="button"
                  className="sg-hit"
                  data-open={isOpen ? 'true' : 'false'}
                  aria-label={photo.label}
                  onClick={() => toggleScatter(photo.id, photo.r)}
                >
                  <span
                    className="sg-card"
                    style={
                      isOpen
                        ? scatterStyle
                        : ({
                            '--sg-x': `${photo.x}px`,
                            '--sg-y': `${photo.y}px`,
                            '--sg-r': `${photo.r}deg`,
                          } as React.CSSProperties)
                    }
                  >
                    <img src={photo.src} alt="" draggable={false} />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. PORTFOLIO DESIGN (.pg + .pgl) */}
      <section id="pg-canva" className="pg" data-cms-path="playground.canvaCoverUrl">
        <div className="pg-featured">
          <div className="pg-note-wrap">
            <p className="pg-note hand-glow" data-cms-path="playground.canvaNote">
              {pg.canvaNote}
            </p>
            <svg viewBox="0 0 44 44" width="38" height="38" fill="none" stroke="#e33529" strokeWidth="2.4" strokeLinecap="round" style={{ transform: 'rotate(24deg)' }}>
              <path d="M6 10 Q 28 14, 34 36" />
              <path d="M25 31 L34 37 L38 26" />
            </svg>
          </div>

          <span className="micro pg-tag" data-cms-path="playground.canvaTag">
            {pg.canvaTag}
          </span>

          <button
            type="button"
            className="pg-hit"
            aria-label="i built a portfolio for a friend in canva — view larger"
            onClick={() => setCanvaOpen(true)}
          >
            <span className="pg-out" style={{ display: 'block' }}>
              <img src={canvaCoverSrc} alt="" draggable={false} />
            </span>
          </button>
        </div>

        <div className="pgl" data-phase={canvaOpen ? 'open' : 'closed'} aria-hidden={!canvaOpen}>
          <div className="pgl-scrim" onClick={() => setCanvaOpen(false)} />
          {canvaOpen && (
            <div className="pgl-card" role="dialog" aria-modal="true" aria-label="Canva Portfolio">
              <iframe
                className="pgl-embed-frame"
                src={pg.canvaEmbedUrl}
                title="Filmmaker portfolio made in Canva"
                allowFullScreen
              />
              <button
                type="button"
                className="pgl-close"
                aria-label="Close portfolio preview"
                onClick={() => setCanvaOpen(false)}
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 5. 5 ASYMMETRIC ALBUM DECKS (.pga) */}
      <section className="pga" aria-label="Design and analog decks">
        <div className="pga-stage">
          {/* Left Column: Plane Ads + Postcards */}
          <div className="pga-col-l">
            <div id={planeAdsDeck.sectionId} className="pga-unit">
              {renderDeck(planeAdsDeck)}
              <div className="pan-wrap">
                <svg
                  className="pan-bracket-svg"
                  viewBox="0 0 70 360"
                  fill="none"
                  stroke="#e33529"
                  strokeWidth="4.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 16 C 46 20, 50 156, 56 180 C 50 204, 46 340, 18 344" />
                </svg>
                <p className="pga-note hand-glow" data-cms-path="playground.decks.0">
                  {getDeckCaption(
                    'plane-ads',
                    'these are some ads that i worked on for the “air-gapped” plan of Plane.',
                  )}
                </p>
              </div>
            </div>

            <div id={postcardsDeck.sectionId} className="pga-unit pga-unit--stack">
              {renderDeck(postcardsDeck)}
              <p className="pga-note hand-glow" data-cms-path="playground.decks.2">
                {getDeckCaption(
                  'postcards',
                  'a “switch to Plane” campaign that i directed. sketches and posters made by my designer. didn’t get approved btw :p',
                )}
              </p>
            </div>
          </div>

          {/* Right Column: Posters + Things I Make */}
          <div className="pga-col-r">
            <div id={postersDeck.sectionId} className="pga-unit pga-unit--stack pga-unit--end">
              {renderDeck(postersDeck)}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <svg viewBox="0 0 42 42" width="34" height="34" fill="none" stroke="#e33529" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M32 34 Q 14 28, 12 8" />
                  <path d="M6 16 L12 7 L19 16" />
                </svg>
                <p className="pga-note hand-glow" data-cms-path="playground.decks.1">
                  {getDeckCaption(
                    'posters',
                    'some posters i’ve made for my neighborhood aunties and friends',
                  )}
                </p>
              </div>
            </div>

            <div id={hobbiesDeck.sectionId} className="pga-unit pga-unit--stack" style={{ alignItems: 'center' }}>
              <p className="pga-note hand-glow" style={{ transform: 'rotate(-4deg)' }} data-cms-path="playground.decks.3">
                {getDeckCaption('things-i-make', 'i love getting my hands dirty.')}
              </p>
              {renderDeck(hobbiesDeck)}
            </div>
          </div>

          {/* Bottom Full-Width Row: LinkedIn Banners */}
          <div id={bannersDeck.sectionId} className="pga-banners-row">
            <p className="pga-note hand-glow" style={{ maxWidth: 'none' }} data-cms-path="playground.decks.4">
              {getDeckCaption('linkedin-banners', 'some linkedin banners i made')}
            </p>
            {renderDeck(bannersDeck)}
          </div>
        </div>
      </section>

      {/* Strip Carousel Modal (.pcr) */}
      {activeModalDeck && (
        <div
          className="pcr"
          data-strip="true"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeModalDeck.id} carousel`}
        >
          <div className="pcr-scrim" onClick={closeDeckModal} />
          <div className="pcr-stage">
            <div className="pcr-viewport">
              <div
                className="pcr-row"
                style={{
                  transform: `translate3d(calc(-${modalIndex} * (min(652px, 64vh) * ${activeModalDeck.aspect} + 20px) - (min(652px, 64vh) * ${activeModalDeck.aspect}) / 2), 0, 0)`,
                }}
              >
                {activeModalDeck.cards.map((card, cIdx) => {
                  const isCurrent = cIdx === modalIndex;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      className="pcr-item"
                      style={{
                        aspectRatio: `${activeModalDeck.aspect}`,
                        transform: isCurrent ? 'scale(1)' : 'scale(0.9)',
                        opacity: isCurrent ? 1 : 0.6,
                      }}
                      onClick={() => setModalIndex(cIdx)}
                    >
                      <img src={card.src} alt={card.title} draggable={false} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pcr-dots" data-ball="true">
              {activeModalDeck.cards.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  className={`pcr-dot${idx === modalIndex ? ' is-ball' : ''}`}
                  onClick={() => setModalIndex(idx)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. SUBTITLES (.pgs) */}
      <section id="pg-subtitles" className="pgs" data-cms-path="playground.subtitlesHeading">
        <div className="pgs-col">
          <h2 className="pgs-title hand-glow">
            {pg.subtitlesHeading}
          </h2>

          <div className="pgs-row">
            <div className="pgs-card">
              {amrakPlaying ? (
                <iframe
                  className="pgs-embed"
                  src={`https://www.youtube-nocookie.com/embed/${pg.amrakYoutubeId || 'bDLbjgsioH0'}?autoplay=1`}
                  title="amrak, a short film by praveen kumar pinninti"
                  allow="autoplay; encrypted-media; fullscreen"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  className="pgv-play"
                  aria-label="amrak, a short film by praveen kumar pinninti"
                  onClick={() => setAmrakPlaying(true)}
                >
                  <img src={amrakCreditsSrc} alt="Amrak end credits" />
                  <span className="micro pgs-chip">play</span>
                </button>
              )}
            </div>

            <div className="pgs-card" data-cms-path="playground.aegisubImageUrl">
              <img src={aegisubSrc} alt="Aegisub subtitle editor beside Google Docs" />
            </div>
          </div>
        </div>
      </section>

      {/* 7. FLOATING BASKETBALL JUMP MENU (.pm) */}
      <aside
        className="pm"
        data-shown={pmShown ? 'true' : 'false'}
        data-open={pmOpen ? 'true' : 'false'}
        aria-label="Playground section menu"
      >
        {pmOpen && (
          <div className="pm-rows">
            {BASKETBALL_SECTIONS.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                className="pm-row"
                data-current={currentSection === sec.id ? 'true' : 'false'}
                style={{ animationDelay: `${idx * 32}ms` }}
                onClick={() => {
                  document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
                  setPmOpen(false);
                }}
              >
                <span className="pm-label">{sec.label}</span>
                <span className="pm-thumb">
                  <img src={sec.thumb} alt="" />
                </span>
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className="pm-ball"
          aria-expanded={pmOpen}
          aria-label={`everything on this page — you're at ${currentSection}`}
          onClick={() => setPmOpen((o) => !o)}
        >
          <span className="pm-face">
            <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="var(--cinnabar)" />
              <path
                d="M1 12h22M12 1v22M4.2 4.2c3.6 3.9 3.6 11.7 0 15.6M19.8 4.2c-3.6 3.9-3.6 11.7 0 15.6"
                fill="none"
                stroke="var(--ink)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </button>
      </aside>

      <SubpageFooter dark />
    </main>
  );
};
