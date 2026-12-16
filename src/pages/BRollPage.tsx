import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCms } from '../context/CmsContext';
import { resolveAssetUrl } from '../lib/assetUrl';
import { BROLL_ITEMS, BRollItem, getBrollSvgUri, wobble } from '../data/brollMedia';

interface FlyingState {
  key: string;
  item: BRollItem;
  src: string;
  phase: 'opening' | 'closing';
  top: number;
  left: number;
  width: number;
  height: number;
  rot: number;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

export const BRollPage: React.FC = () => {
  const { content } = useCms();
  const stageRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const firstSetRefs = useRef<(HTMLUListElement | null)[]>([]);
  const hitRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [cols, setCols] = useState(6);
  const [sets, setSets] = useState(2);
  const [showDive, setShowDive] = useState(true);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [flying, setFlying] = useState<FlyingState | null>(null);

  // Physics & geometry refs
  const targetY = useRef(0);
  const targetX = useRef(0);
  const curY = useRef(0);
  const curX = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameTime = useRef(0);
  const initializedCenter = useRef(false);

  const metricsRef = useRef({
    pitch: 356.9,
    probeH: 421.6,
    tileW: 259,
    setHeights: [] as number[],
  });

  const dragRef = useRef({
    active: false,
    captured: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    vx: 0,
    vy: 0,
  });

  const openKeyRef = useRef<string | null>(null);
  openKeyRef.current = openKey;
  const closeTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);

  // Merge CMS custom items, overrides, and deletions with built-in B-roll clips
  const activeItems = useMemo(() => {
    const removed = new Set(content.broll.removedDefaultIds || []);
    const overrides = content.broll.overrides || {};
    const customList = content.broll.customItems || [];

    const base = BROLL_ITEMS.filter((it) => !removed.has(it.id)).map((it) => {
      const ov = overrides[String(it.id)];
      return {
        item: {
          ...it,
          caption: ov?.caption || it.caption,
        },
        src: ov?.imageUrl ? resolveAssetUrl(ov.imageUrl) : getBrollSvgUri(it),
      };
    });

    const customs = customList.map((c, idx) => ({
      item: {
        id: 1000 + idx,
        slug: c.id,
        caption: c.caption,
        w: c.w || 400,
        h: c.h || 500,
        palette: ['#1c1b1a', '#e33529', '#f3f3e9', '#afd8fb'] as [
          string,
          string,
          string,
          string,
        ],
        scene: 0,
      },
      src: resolveAssetUrl(c.imageUrl),
    }));

    return [...customs, ...base];
  }, [content.broll]);

  // Lookup src by item.id
  const srcById = useMemo(() => {
    const map = new Map<number, string>();
    for (const entry of activeItems) {
      map.set(entry.item.id, entry.src);
    }
    return map;
  }, [activeItems]);

  // Round-robin distribution across columns: k % cols === colIdx
  const columns = useMemo(() => {
    const out: BRollItem[][] = Array.from({ length: cols }, () => []);
    activeItems.forEach((entry, k) => {
      out[k % cols].push(entry.item);
    });
    return out;
  }, [cols, activeItems]);

  // Apply html.broll-page class & manage .bs-dive intro
  useEffect(() => {
    document.documentElement.classList.add('broll-page');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) setShowDive(false);

    const t = window.setTimeout(() => setShowDive(false), 780);
    const dismiss = () => setShowDive(false);
    window.addEventListener('pointerdown', dismiss, { once: true });
    window.addEventListener('keydown', dismiss, { once: true });

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('keydown', dismiss);
      document.documentElement.classList.remove('broll-page');
      document.getElementById('site-nav')?.classList.remove('away');
    };
  }, []);

  // Position all columns using modular 2D infinite wrapping + desktop counter-scroll
  const layoutColumns = useCallback(() => {
    const { pitch, probeH, setHeights } = metricsRef.current;
    const isDesktop = window.innerWidth >= 810;
    const totalTrack = cols * pitch;

    for (let r = 0; r < cols; r += 1) {
      const colEl = colRefs.current[r];
      const setH = setHeights[r] || firstSetRefs.current[r]?.offsetHeight || 1;
      if (!colEl || setH <= 0 || totalTrack <= 0) continue;

      const dir = isDesktop ? (r % 2 ? -1 : 1) : 1;
      const p = mod(dir * curY.current - (r % 2 ? 0.5 * probeH : 0), setH);
      const c = mod(r * pitch + curX.current + pitch, totalTrack) - pitch - r * pitch;
      colEl.style.transform = `translate3d(${c.toFixed(2)}px, ${(-p).toFixed(2)}px, 0)`;
    }
  }, [cols]);

  // Physics loop (exponential smoothing exp(-6.93 * dt))
  const startPanLoop = useCallback(() => {
    if (rafRef.current !== null || openKeyRef.current !== null) return;
    lastFrameTime.current = performance.now();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      const dt = Math.min((now - lastFrameTime.current) / 1000, 0.1);
      lastFrameTime.current = now;
      const alpha = reduced ? 1 : 1 - Math.exp(-6.93 * dt);

      curY.current += (targetY.current - curY.current) * alpha;
      curX.current += (targetX.current - curX.current) * alpha;
      layoutColumns();

      if (
        Math.abs(targetY.current - curY.current) < 0.05 &&
        Math.abs(targetX.current - curX.current) < 0.05
      ) {
        curY.current = targetY.current;
        curX.current = targetX.current;
        layoutColumns();
        rafRef.current = null;
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [layoutColumns]);

  const stopPanLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Measure probe & calculate dynamic cols, sets, and initial center offset
  const measureGrid = useCallback(() => {
    const probe = probeRef.current;
    if (!probe) return;
    const pitch = probe.offsetWidth || 356.9;
    const probeH = probe.offsetHeight || 421.6;
    const tileEl = probe.firstElementChild as HTMLElement | null;
    const tileW = tileEl?.offsetWidth || 259;

    const raw = Math.floor(window.innerWidth / pitch) + 2;
    const nextCols = Math.max(2, raw % 2 ? raw + 1 : raw);

    metricsRef.current.pitch = pitch;
    metricsRef.current.probeH = probeH;
    metricsRef.current.tileW = tileW;

    if (!initializedCenter.current) {
      initializedCenter.current = true;
      const centerX = (window.innerWidth - tileW) / 2;
      targetX.current = centerX;
      curX.current = centerX;
    }

    setCols((prev) => (prev !== nextCols ? nextCols : prev));

    // Measure first set height to compute set repetition count
    const sampleSetH = firstSetRefs.current[0]?.offsetHeight;
    if (sampleSetH && sampleSetH > 0) {
      const nextSets = Math.max(2, 1 + Math.ceil(window.innerHeight / sampleSetH));
      setSets((prev) => (prev !== nextSets ? nextSets : prev));
    }

    metricsRef.current.setHeights = Array.from({ length: nextCols }, (_, r) => {
      return firstSetRefs.current[r]?.offsetHeight || sampleSetH || 1;
    });

    layoutColumns();
  }, [layoutColumns]);

  useEffect(() => {
    measureGrid();
    const ro = new ResizeObserver(() => measureGrid());
    if (probeRef.current) ro.observe(probeRef.current);
    if (firstSetRefs.current[0]) ro.observe(firstSetRefs.current[0]);
    window.addEventListener('resize', measureGrid);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureGrid);
    };
  }, [measureGrid, cols, sets, activeItems]);

  // Navbar auto-hide on desktop wheel / drag below y = 88px
  useEffect(() => {
    const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFine) return;

    const onTopPeek = (e: PointerEvent) => {
      if (e.clientY <= 88) {
        document.getElementById('site-nav')?.classList.remove('away');
      }
    };

    const navEl = document.getElementById('site-nav');
    const onNavFocus = () => navEl?.classList.remove('away');

    window.addEventListener('pointermove', onTopPeek, { passive: true });
    navEl?.addEventListener('focusin', onNavFocus);
    return () => {
      window.removeEventListener('pointermove', onTopPeek);
      navEl?.removeEventListener('focusin', onNavFocus);
    };
  }, []);

  // Close flying card
  const closeCard = useCallback(() => {
    const key = openKeyRef.current;
    if (!key) return;
    const hitBtn = hitRefs.current[key];

    setOpenKey(null);
    if (hitBtn) {
      const rect = hitBtn.getBoundingClientRect();
      setFlying((prev) =>
        prev
          ? {
              ...prev,
              phase: 'closing',
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              rot: 0,
            }
          : null,
      );
    } else {
      setFlying(null);
    }

    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setFlying(null);
    }, 680);
  }, []);

  // Open flying card via double-rAF FLIP
  const openAt = useCallback(
    (key: string, item: BRollItem, src: string) => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      if (openKeyRef.current === key) {
        closeCard();
        return;
      }

      const hitBtn = hitRefs.current[key];
      if (!hitBtn) return;

      stopPanLoop();
      const rect = hitBtn.getBoundingClientRect();

      setOpenKey(key);
      setFlying({
        key,
        item,
        src,
        phase: 'opening',
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        rot: 0,
      });

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const maxW = window.innerWidth * (window.innerWidth < 810 ? 0.88 : 0.62);
          let h = window.innerHeight * 0.66;
          let w = h * (item.w / item.h);
          if (w > maxW) {
            w = maxW;
            h = w / (item.w / item.h);
          }
          const top = (window.innerHeight - h) / 2;
          const left = (window.innerWidth - w) / 2;
          const rot = wobble(item.id).r * 0.8;

          setFlying((prev) =>
            prev && prev.key === key
              ? { ...prev, top, left, width: w, height: h, rot }
              : prev,
          );
        });
      });
    },
    [closeCard, stopPanLoop],
  );

  // Wheel listener (2D pan + Shift horizontal)
  useEffect(() => {
    const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (openKeyRef.current !== null) return;

      const mult = e.deltaMode === 1 ? 33 : 1;
      if (e.shiftKey && !e.deltaX) {
        targetX.current -= e.deltaY * mult;
      } else {
        targetY.current += e.deltaY * mult;
        targetX.current -= e.deltaX * mult;
      }

      if (isFine && e.clientY > 88) {
        document.getElementById('site-nav')?.classList.add('away');
      }

      startPanLoop();
    };

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openKeyRef.current !== null) {
        closeCard();
      }
    };

    const onResizeClose = () => {
      if (openKeyRef.current !== null) closeCard();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onEsc);
    window.addEventListener('resize', onResizeClose);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onEsc);
      window.removeEventListener('resize', onResizeClose);
      stopPanLoop();
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, [closeCard, startPanLoop, stopPanLoop]);

  // Pointer drag + velocity EMA + <80ms fling
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (openKeyRef.current !== null || e.button > 0) return;
    dragRef.current = {
      active: true,
      captured: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTs: e.timeStamp,
      vx: 0,
      vy: 0,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || openKeyRef.current !== null) return;

    if (!d.captured && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6) {
      d.captured = true;
      suppressNextClickRef.current = true;
      stageRef.current?.setPointerCapture(e.pointerId);
      if (
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        e.clientY > 88
      ) {
        document.getElementById('site-nav')?.classList.add('away');
      }
    }

    if (!d.captured) return;

    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    const dt = Math.max(e.timeStamp - d.lastTs, 1);

    targetY.current += -dy;
    targetX.current += dx;

    d.vy = (-dy / dt) * 800 + 0.2 * d.vy;
    d.vx = (dx / dt) * 800 + 0.2 * d.vx;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTs = e.timeStamp;

    startPanLoop();
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;

    if (d.captured) {
      if (stageRef.current?.hasPointerCapture(e.pointerId)) {
        stageRef.current.releasePointerCapture(e.pointerId);
      }
      if (e.timeStamp - d.lastTs < 80) {
        targetY.current += d.vy / 6.93;
        targetX.current += d.vx / 6.93;
        startPanLoop();
      }
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 40);
    }
    d.captured = false;
  };

  // Keyboard navigation on .bs
  const onRegionKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (openKeyRef.current !== null) return;
    let handled = true;
    switch (e.key) {
      case 'ArrowDown':
        targetY.current += 120;
        break;
      case 'ArrowUp':
        targetY.current -= 120;
        break;
      case 'ArrowLeft':
        targetX.current += 120;
        break;
      case 'ArrowRight':
        targetX.current -= 120;
        break;
      case 'PageDown':
        targetY.current += 0.85 * window.innerHeight;
        break;
      case 'PageUp':
        targetY.current -= 0.85 * window.innerHeight;
        break;
      case ' ':
        targetY.current += (e.shiftKey ? -0.85 : 0.85) * window.innerHeight;
        break;
      case 'Home':
        targetY.current = 0;
        break;
      default:
        handled = false;
    }

    if (handled) {
      e.preventDefault();
      startPanLoop();
    }
  };

  return (
    <>
      <h1 className="visually-hidden">b-roll</h1>

      {showDive && (
        <div className="bs-dive" aria-hidden="true">
          <svg className="bs-dive-heart" viewBox="0 0 60 60" fill="currentColor">
            <path d="M30 50 C30 50 9 35 9 20 C9 12 16 8 23 10 C27 11 29 15 30 18 C31 15 33 11 37 10 C44 8 51 12 51 20 C51 35 30 50 30 50 Z" />
          </svg>
        </div>
      )}

      <div
        ref={stageRef}
        className="bs"
        tabIndex={0}
        role="region"
        data-open={openKey !== null ? 'true' : 'false'}
        aria-label="b-roll — an endless photo reel. scroll or drag to wander; arrow keys step, page keys leap; tab to a photo and press enter to open it."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onRegionKeyDown}
      >
        <div className="bs-scrim" aria-hidden="true" onClick={closeCard} />

        <div ref={probeRef} className="bs-probe" aria-hidden="true">
          <i />
        </div>

        <div className="bs-track" style={{ '--bs-cols': cols } as React.CSSProperties}>
          {columns.map((colItems, colIdx) => (
            <div
              key={`col-${cols}-${colIdx}`}
              ref={(el) => {
                colRefs.current[colIdx] = el;
              }}
              className="bs-col"
            >
              {Array.from({ length: sets }).map((_, setIdx) => (
                <ul
                  key={`set-${setIdx}`}
                  ref={
                    setIdx === 0
                      ? (el) => {
                          firstSetRefs.current[colIdx] = el;
                        }
                      : undefined
                  }
                  className="bs-set"
                  aria-hidden={setIdx !== 0 ? 'true' : undefined}
                >
                  {colItems.map((item, k) => {
                    const key = `${setIdx}:${item.id}`;
                    const w = wobble(item.id);
                    const isOpen = openKey === key;
                    const eager = setIdx === 0 && k < 8;
                    const src = srcById.get(item.id) || '';

                    return (
                      <li key={key} className="bs-slot">
                        <button
                          ref={(el) => {
                            hitRefs.current[key] = el;
                          }}
                          type="button"
                          className="bs-hit"
                          data-open={isOpen ? 'true' : 'false'}
                          aria-label={item.caption}
                          aria-pressed={isOpen}
                          tabIndex={setIdx === 0 ? 0 : -1}
                          onClick={() => {
                            if (suppressNextClickRef.current) return;
                            openAt(key, item, src);
                          }}
                          onBlur={() => {
                            if (isOpen) closeCard();
                          }}
                        >
                          <span
                            className="bs-card"
                            style={
                              {
                                '--bs-r': `${(w.r * 1.6).toFixed(2)}deg`,
                                '--bs-x': `${(w.x * 10).toFixed(1)}px`,
                                '--bs-y': `${(w.y * 10).toFixed(1)}px`,
                              } as React.CSSProperties
                            }
                          >
                            <img
                              src={src}
                              alt=""
                              width={item.w}
                              height={item.h}
                              loading={eager ? 'eager' : 'lazy'}
                              decoding="async"
                              draggable={false}
                              className="bs-in"
                            />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          ))}
        </div>

        {flying && (
          <div
            className="bs-flying"
            aria-hidden="true"
            data-phase={flying.phase}
            style={{
              top: `${flying.top}px`,
              left: `${flying.left}px`,
              width: `${flying.width}px`,
              height: `${flying.height}px`,
              transform: `rotate(${flying.rot}deg)`,
            }}
          >
            <img src={flying.src} alt="" draggable={false} />
          </div>
        )}
      </div>
    </>
  );
};
