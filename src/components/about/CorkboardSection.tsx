import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCms } from '../../context/CmsContext';
import {
  CORK_LAYOUT_BY_ID,
  CORK_NOTE_SPECS,
  CORK_TEXTURE_URI,
  COTTON_PAPER_URI,
  WOOD_FRAME_URI,
  getCorkNotePaperSvgUri,
  getCorkPhotoSvgUri,
  getCorkStickerSvgUri,
} from '../../data/aboutMedia';
import { resolveAssetUrl } from '../../lib/assetUrl';

gsap.registerPlugin(ScrollTrigger);

function deterministicDeg(id: string, salt: string): string {
  let hash = 0x811c9dc5;
  for (const ch of `${id}:${salt}`) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 0x01000193);
  }
  return `${((hash >>> 0) % 91) - 45}deg`;
}

export const CorkboardSection: React.FC = () => {
  const { content } = useCms();
  const about = content.about;

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    id: string;
    px: number;
    py: number;
    x: number;
    y: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);
  const velRef = useRef<{ id: string | null; vx: number; x: number; t: number }>({
    id: null,
    vx: 0,
    x: 0,
    t: 0,
  });

  const [headingWritten, setHeadingWritten] = useState(false);
  const [boardShownDelayPassed, setBoardShownDelayPassed] = useState(false);
  const [surfaceInView, setSurfaceInView] = useState(false);
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [movingId, setMovingId] = useState<string | null>(null);

  // Merge CMS items with the extra La Moka stamp if missing so the 17-piece composition matches
  const pieces = useMemo(() => {
    const base = [...about.corkboardItems];
    const hasMoka = base.some((it) => it.id === 'cb-s-moka' || it.title.toLowerCase().includes('moka'));
    if (!hasMoka) {
      base.push({
        id: 'cb-s-moka',
        kind: 'sticker',
        title: 'La Moka stamp',
        note: 'LA MOKA ROASTERS',
        x: 33,
        y: 18,
        rotate: -12,
        tapeColor: '',
        accent: '#e33529',
        bg: '#f5efe2',
      });
    }
    return base.map((item, idx) => {
      const slot = CORK_LAYOUT_BY_ID[item.id] ?? {
        slotId: item.id,
        x: item.x,
        y: item.y,
        width: item.kind === 'sticker' ? 10 : 21,
        rotate: item.rotate,
        mobileX: Math.min(54, Math.max(3, item.x)),
        mobileY: item.y,
        pin: 'tape-teal' as const,
        monitorX: item.x,
        monitorY: item.y,
        monitorWidth: item.kind === 'sticker' ? 8 : 15,
        monitorLayer: idx + 1,
      };
      return { item, slot };
    });
  }, [about.corkboardItems]);

  const [stackOrder, setStackOrder] = useState<string[]>(() => pieces.map((p) => p.item.id));
  const [monitorLayerMap, setMonitorLayerMap] = useState<Record<string, number>>({});
  const topLayerCounterRef = useRef(pieces.length + 20);

  // Compute serpentine reveal order per breakpoint
  const revealOrders = useMemo(() => {
    const sortSerpentine = (mode: 'desktop' | 'mobile' | 'monitor') => {
      const getX = (p: (typeof pieces)[number]) =>
        mode === 'monitor' ? p.slot.monitorX : mode === 'mobile' ? p.slot.mobileX : p.slot.x;
      const getBand = (p: (typeof pieces)[number]) => {
        const y = mode === 'monitor' ? p.slot.monitorY : mode === 'mobile' ? p.slot.mobileY : p.slot.y;
        return Math.floor(y / (mode === 'mobile' ? 18 : 23));
      };
      return [...pieces]
        .sort((a, b) => {
          const ba = getBand(a);
          const bb = getBand(b);
          if (ba !== bb) return ba - bb;
          return ba % 2 ? getX(b) - getX(a) : getX(a) - getX(b);
        })
        .map((p) => p.item.id);
    };
    return {
      desktop: sortSerpentine('desktop'),
      mobile: sortSerpentine('mobile'),
      monitor: sortSerpentine('monitor'),
    };
  }, [pieces]);

  // Scrubbed handwritten ink wipe on corkboard heading
  useEffect(() => {
    const h = headingRef.current;
    if (!h) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      h.style.setProperty('--ch-wipe', '100%');
      setHeadingWritten(true);
      return;
    }

    const words = [...h.querySelectorAll<HTMLElement>('.ch-word')];
    const tweenState = { p: 0 };
    let delayedCall: gsap.core.Tween | null = null;

    const applyProgress = (p: number) => {
      const n = words.length;
      words.forEach((w, idx) => {
        const start = n > 1 ? (idx / (n - 1)) * 0.55 : 0;
        const local = Math.min(1, Math.max(0, (p - start) / 0.45));
        const eased = 1 - Math.pow(1 - local, 3);
        w.style.setProperty('--ch-reveal', `${(eased * 100).toFixed(2)}%`);
      });
      h.classList.toggle('is-written', p >= 1);
      if (p >= 1) {
        if (!delayedCall) {
          delayedCall = gsap.delayedCall(0.25, () => setHeadingWritten(true));
        }
      } else if (delayedCall) {
        delayedCall.kill();
        delayedCall = null;
      }
    };

    applyProgress(0);
    const isMobile = window.matchMedia('(max-width: 700px)');
    let maxMobileProg = 0;

    const onTrigger = (self: ScrollTrigger) => {
      const stageState = document.querySelector<HTMLElement>('.dots-bridge-stage')?.dataset.travelState;
      let target = stageState && stageState !== 'complete' ? 0 : self.progress;
      if (isMobile.matches) {
        maxMobileProg = Math.max(maxMobileProg, target);
        target = maxMobileProg;
      }
      gsap.to(tweenState, {
        p: target,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: () => applyProgress(tweenState.p),
      });
    };

    const st = ScrollTrigger.create({
      trigger: h,
      start: 'top 78%',
      end: 'top 28%',
      onUpdate: onTrigger,
      onRefresh: onTrigger,
    });

    return () => {
      st.kill();
      gsap.killTweensOf(tweenState);
      delayedCall?.kill();
    };
  }, []);

  // Wait for frame entrance transition before dropping pins in
  useEffect(() => {
    if (!headingWritten) return;
    const t = setTimeout(() => setBoardShownDelayPassed(true), 450);
    return () => clearTimeout(t);
  }, [headingWritten]);

  // Surface intersection observer
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSurfaceInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(surface);
    return () => io.disconnect();
  }, []);

  // Scroll velocity & drag velocity spring sway solver
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const states = [...surface.querySelectorAll<HTMLElement>('.cork-piece:not(.cork-piece--sticker)')].map(
      (el) => {
        const id = el.dataset.item || '';
        const signSeed = parseFloat(deterministicDeg(id, 'sway'));
        return {
          el,
          id,
          gain: (signSeed < 0 ? -1 : 1) * (0.55 + Math.abs(signSeed) / 100),
          a: 0,
          v: 0,
          shown: '',
        };
      }
    );

    let rafId = 0;
    let visible = false;
    let lastTs = 0;
    let lastScrollY = window.scrollY;
    let scrollVel = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000 || 0.016);
      lastTs = now;
      scrollVel += ((window.scrollY - lastScrollY) / dt - scrollVel) * 0.2;
      lastScrollY = window.scrollY;
      if (Math.abs(scrollVel) < 1) scrollVel = 0;

      const vel = velRef.current;
      if (vel.id && now - vel.t > 60) vel.vx *= 0.8;

      let active = false;
      for (const s of states) {
        const target =
          s.id === vel.id
            ? Math.max(-7, Math.min(7, 0.009 * vel.vx))
            : Math.max(-3, Math.min(3, 0.0022 * scrollVel * s.gain));
        s.v += ((target - s.a) * 140 - 9 * s.v) * dt;
        s.a += s.v * dt;
        if (Math.abs(s.a) < 0.01 && Math.abs(s.v) < 0.01 && target === 0) {
          s.a = 0;
          s.v = 0;
        } else {
          active = true;
        }
        const deg = `${s.a.toFixed(3)}deg`;
        if (deg !== s.shown) {
          s.el.style.setProperty('--sway', deg);
          s.shown = deg;
        }
      }
      rafId = visible || active || vel.id ? requestAnimationFrame(step) : 0;
    };

    const wake = () => {
      if (!rafId) {
        lastTs = performance.now();
        lastScrollY = window.scrollY;
        rafId = requestAnimationFrame(step);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(surface);
    surface.addEventListener('pointerdown', wake);

    return () => {
      io.disconnect();
      surface.removeEventListener('pointerdown', wake);
      cancelAnimationFrame(rafId);
    };
  }, [pieces]);

  const bringToFront = (id: string) => {
    const nextLayer = ++topLayerCounterRef.current;
    setMonitorLayerMap((prev) => ({ ...prev, [id]: nextLayer }));
    setStackOrder((prev) => (prev[prev.length - 1] === id ? prev : [...prev.filter((x) => x !== id), id]));
  };

  const nudgeOffset = (id: string, x: number, y: number) => {
    setOffsets((prev) => ({ ...prev, [id]: { x, y } }));
  };

  const handlePieceKey = (e: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    const deltaMap: Record<string, [number, number]> = {
      ArrowLeft: [-12, 0],
      ArrowRight: [12, 0],
      ArrowUp: [0, -12],
      ArrowDown: [0, 12],
    };
    const delta = deltaMap[e.key];
    if (!delta && e.key !== 'Home') return;
    e.preventDefault();
    bringToFront(id);
    if (e.key === 'Home') {
      nudgeOffset(id, 0, 0);
      return;
    }
    const surface = surfaceRef.current;
    const piece = e.currentTarget.closest('.cork-piece');
    if (!surface || !piece) return;
    const sr = surface.getBoundingClientRect();
    const pr = piece.getBoundingClientRect();
    const cur = offsets[id] || { x: 0, y: 0 };
    nudgeOffset(
      id,
      cur.x + Math.max(sr.left - pr.left + 10, Math.min(sr.right - pr.right - 10, delta[0])),
      cur.y + Math.max(sr.top - pr.top + 10, Math.min(sr.bottom - pr.bottom - 10, delta[1]))
    );
  };

  const isRevealed = boardShownDelayPassed && surfaceInView;
  const headingWords = (about.corkboardHeading || "… and a scrapbook of every adventure i've lived through…")
    .trim()
    .split(/\s+/);

  return (
    <section
      className="corkboard-section"
      id="corkboard"
      aria-label="Pinned photographs and collected things"
      data-cursor="scroll"
    >
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <filter id="cork-stamp-cutout" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -20 -20 -20 0 59" />
            <feComposite in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
      </svg>

      <h2
        ref={headingRef}
        className="corkboard-heading is-tracing"
        data-cursor="scroll"
        data-cms-path="about.corkboardHeading"
      >
        {headingWords.map((word, idx) => {
          const isAccent = word.toLowerCase().includes('scrapbook');
          return (
            <span key={`${word}-${idx}`} className={isAccent ? 'corkboard-heading-accent' : undefined}>
              <span className="ch-word">{word}</span>
              {idx < headingWords.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </h2>

      <div
        className={`corkboard-frame${headingWritten ? ' is-shown' : ''}`}
        data-cursor={headingWritten ? '' : undefined}
        style={{ borderImageSource: `url("${WOOD_FRAME_URI}")` }}
      >
        <div
          ref={surfaceRef}
          className={`corkboard-surface${isRevealed ? ' is-revealed' : ''}`}
          data-cms-path="about.corkboardItems"
          style={
            {
              backgroundImage: `url("${CORK_TEXTURE_URI}")`,
              '--reveal-end': `${80 + 80 * pieces.length}ms`,
            } as React.CSSProperties
          }
        >
          {pieces.map(({ item, slot }) => {
            const customImg = item.imageUrl ? resolveAssetUrl(item.imageUrl) : '';
            const offset = offsets[item.id] || { x: 0, y: 0 };
            const isSticker = item.kind === 'sticker';
            const noteSpecs = CORK_NOTE_SPECS[slot.slotId];

            return (
              <article
                key={item.id}
                data-item={item.id}
                data-ready=""
                data-cursor="drag"
                className={`cork-piece cork-piece--${item.kind}${movingId === item.id ? ' is-moving' : ''}`}
                style={
                  {
                    '--monitor-x': `${slot.monitorX}%`,
                    '--monitor-y': `${slot.monitorY}%`,
                    '--monitor-width': `${slot.monitorWidth}%`,
                    '--monitor-layer': monitorLayerMap[item.id] ?? slot.monitorLayer,
                    '--monitor-reveal-order': revealOrders.monitor.indexOf(item.id),
                    '--x': `${slot.x}%`,
                    '--y': `${slot.y}%`,
                    '--w': `${slot.width}%`,
                    '--fit-factor': 0.0105 * slot.width,
                    '--photo-scale': isSticker ? 1 : 1.3,
                    '--mobile-x': `${slot.mobileX}%`,
                    '--mobile-y': `${slot.mobileY}%`,
                    '--angle': `${item.rotate ?? slot.rotate}deg`,
                    '--dx': `${offset.x}px`,
                    '--dy': `${offset.y}px`,
                    '--reveal-order': revealOrders.desktop.indexOf(item.id),
                    '--mobile-reveal-order': revealOrders.mobile.indexOf(item.id),
                    '--stack-layer': stackOrder.indexOf(item.id) + 1,
                  } as React.CSSProperties
                }
                onPointerDown={(e) => {
                  bringToFront(item.id);
                  if (e.button !== 0) return;
                  if (e.pointerType === 'touch' && !(e.target as HTMLElement).closest('.cork-pin, .cork-sticker')) {
                    return;
                  }
                  const surface = surfaceRef.current;
                  const pieceEl = e.currentTarget;
                  if (!surface) return;
                  const sr = surface.getBoundingClientRect();
                  const pr = pieceEl.getBoundingClientRect();
                  const cur = offsets[item.id] || { x: 0, y: 0 };
                  dragRef.current = {
                    id: item.id,
                    px: e.clientX,
                    py: e.clientY,
                    x: cur.x,
                    y: cur.y,
                    minX: cur.x + sr.left - pr.left + 10,
                    maxX: cur.x + sr.right - pr.right - 10,
                    minY: cur.y + sr.top - pr.top + 10,
                    maxY: cur.y + sr.bottom - pr.bottom - 10,
                  };
                  pieceEl.setPointerCapture(e.pointerId);
                  velRef.current = { id: item.id, vx: 0, x: e.clientX, t: e.timeStamp };
                  setMovingId(item.id);
                }}
                onPointerMove={(e) => {
                  const active = dragRef.current;
                  if (!active) return;
                  const dt = Math.max(1, e.timeStamp - velRef.current.t);
                  velRef.current.vx += (((e.clientX - velRef.current.x) / dt) * 1000 - velRef.current.vx) * 0.35;
                  velRef.current.x = e.clientX;
                  velRef.current.t = e.timeStamp;
                  nudgeOffset(
                    active.id,
                    Math.max(active.minX, Math.min(active.maxX, active.x + e.clientX - active.px)),
                    Math.max(active.minY, Math.min(active.maxY, active.y + e.clientY - active.py))
                  );
                }}
                onPointerUp={() => {
                  dragRef.current = null;
                  velRef.current.id = null;
                  setMovingId(null);
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                  velRef.current.id = null;
                  setMovingId(null);
                }}
                onLostPointerCapture={() => {
                  dragRef.current = null;
                  velRef.current.id = null;
                  setMovingId(null);
                }}
                onClick={() => bringToFront(item.id)}
                onFocus={() => bringToFront(item.id)}
              >
                {isSticker ? (
                  <button
                    type="button"
                    className="cork-sticker"
                    data-cursor="drag"
                    aria-label={`Move ${item.title}`}
                    aria-describedby="corkboard-keyboard"
                    onKeyDown={(e) => handlePieceKey(e, item.id)}
                  >
                    <img
                      src={customImg || getCorkStickerSvgUri(slot.slotId)}
                      alt={item.title}
                      loading="lazy"
                      draggable={false}
                    />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className={`cork-pin cork-pin--${slot.pin || 'tape-teal'}`}
                      data-cursor="drag"
                      aria-label={`Move ${item.title}`}
                      aria-describedby="corkboard-keyboard"
                      style={
                        {
                          '--stationery-angle': deterministicDeg(item.id, 'pin'),
                        } as React.CSSProperties
                      }
                      onKeyDown={(e) => handlePieceKey(e, item.id)}
                    >
                      <span style={{ backgroundImage: `url("${COTTON_PAPER_URI}")` }} />
                    </button>

                    <div
                      className="cork-paper"
                      style={{ backgroundImage: `url("${COTTON_PAPER_URI}")` }}
                    >
                      <img
                        src={customImg || getCorkPhotoSvgUri(slot.slotId, item.title)}
                        alt={item.note || item.title}
                        loading="lazy"
                        draggable={false}
                      />

                      {noteSpecs ? (
                        noteSpecs.map((spec, nIdx) => {
                          // Preserve CMS note customization on the primary cutout note
                          const lines =
                            nIdx === 0 && item.note && item.note.trim().length > 0 && spec.id !== 'cork-desert-top'
                              ? [item.note.trim()]
                              : spec.lines;
                          return (
                            <img
                              key={spec.id}
                              id={spec.id}
                              className={spec.className}
                              src={getCorkNotePaperSvgUri(lines, spec.accent, spec.bg)}
                              alt={lines.join(' ')}
                              loading="lazy"
                              draggable={false}
                            />
                          );
                        })
                      ) : (
                        <p className="cork-photo-caption">{item.note || item.title}</p>
                      )}
                    </div>
                  </>
                )}
              </article>
            );
          })}

          <p className="sr-only" id="corkboard-keyboard">
            Drag a photo, its washi tape or a sticker to move it. With the tape or sticker focused, use arrow keys to move it, or Home to restore its position.
          </p>

          <button
            type="button"
            className="corkboard-reset"
            aria-label="Reset arrangement"
            title="Reset arrangement"
            onClick={() => {
              setOffsets({});
              setStackOrder(pieces.map((p) => p.item.id));
              setMonitorLayerMap({});
              topLayerCounterRef.current = pieces.length + 20;
            }}
          >
            [REFRESH]
          </button>
        </div>
      </div>
    </section>
  );
};
