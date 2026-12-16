import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCms } from '../../context/CmsContext';
import { resolveAssetUrl } from '../../lib/assetUrl';

gsap.registerPlugin(ScrollTrigger);

const ZOOM_WIN: [number, number] = [0.03, 0.56];
const PART_WIN: [number, number] = [0.07, 0.34];
const DARK_WIN: [number, number] = [0.03, 0.36];
const CLOTH_WIN: [number, number] = [0.72, 1.0];
const MELT_WIN: [number, number] = [0.45, 0.95];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const range01 = (v: number, [a, b]: [number, number]) => clamp01((v - a) / (b - a));
const foldEase = (t: number) => 1 - Math.pow(1 - Math.min(t / 0.6, 1), 3);
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const zoomEase = (t: number) => 1 - Math.pow(1 - t, 1.25);

const formatSec = (s: number) => {
  const safe = Number.isFinite(s) && s > 0 ? Math.floor(s) : 0;
  const mins = Math.floor(safe / 60) % 60;
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

export const VideoHero: React.FC = () => {
  const { content } = useCms();
  const about = content.about;

  const sectionRef = useRef<HTMLElement | null>(null);
  const holdRef = useRef<HTMLDivElement | null>(null);
  const darkRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const groupARefs = useRef<Array<HTMLSpanElement | null>>([]);
  const groupBRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef<HTMLSpanElement | null>(null);
  const seekRef = useRef<HTMLInputElement | null>(null);

  const [inViewReady, setInViewReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [controlsLive, setControlsLive] = useState(false);
  const [duration, setDuration] = useState(33.73);
  const simTimeRef = useRef(0);

  const lastSecRef = useRef(-1);
  const isSeekingRef = useRef(false);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focusLockedRef = useRef(false);
  const activeWindowRef = useRef(false);
  const userWantedPlayRef = useRef(false);

  const videoSrc = (about as { videoUrl?: string }).videoUrl
    ? resolveAssetUrl((about as { videoUrl?: string }).videoUrl!)
    : '';
  const hasRealVideo = Boolean(videoSrc && (videoSrc.endsWith('.mp4') || videoSrc.endsWith('.webm') || videoSrc.includes('video')));
  const posterUrl = about.videoPosterUrl ? resolveAssetUrl(about.videoPosterUrl) : '';

  const quoteLines = about.videoQuote
    .split(/\s{2,}|\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const scatteredLines =
    quoteLines.length >= 2
      ? quoteLines
      : ['LIFE', 'ISN’T A STORYLINE', 'IT’S', 'A COLLECTION OF', 'UNREHEARSED SCENES.'];

  const allHeroWords = (about.videoHeroLines || [])
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const heroWords = allHeroWords.length >= 2 ? allHeroWords : ['I', 'WANT', 'A', 'BIG', 'LIFE.'];
  const splitIdx = heroWords.length === 5 ? 3 : Math.ceil(heroWords.length / 2);
  const heroLeftWords = heroWords.slice(0, splitIdx);
  const heroRightWords = heroWords.slice(splitIdx);

  const syncSeekUI = useCallback(
    (cur: number, dur: number) => {
      const ratio = dur > 0 ? clamp01(cur / dur) : 0;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${ratio})`;
      if (knobRef.current) knobRef.current.style.left = `${(100 * ratio).toFixed(3)}%`;
      if (seekRef.current && !isSeekingRef.current) seekRef.current.value = String(cur);
      const sec = Math.floor(cur);
      if (sec !== lastSecRef.current) {
        lastSecRef.current = sec;
        if (timeRef.current) timeRef.current.textContent = formatSec(cur);
        seekRef.current?.setAttribute('aria-valuetext', `${formatSec(cur)} of ${formatSec(dur)}`);
      }
    },
    []
  );

  // Trigger initial word rise entrance after mount
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  // Synthetic playback loop when no external MP4 is configured
  useEffect(() => {
    if (hasRealVideo || !playing || !inViewReady) return;
    let raf = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      const next = simTimeRef.current + dt;
      if (next >= duration) {
        simTimeRef.current = 0;
        setPlaying(false);
        syncSeekUI(0, duration);
        return;
      }
      simTimeRef.current = next;
      syncSeekUI(next, duration);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasRealVideo, playing, inViewReady, duration, syncSeekUI]);

  // Real <video> raf sync
  useEffect(() => {
    if (!hasRealVideo || !inViewReady) return;
    const vid = videoRef.current;
    if (!vid) return;
    if (!playing) {
      syncSeekUI(vid.currentTime, vid.duration || duration);
      return;
    }
    let raf = 0;
    const tick = () => {
      syncSeekUI(vid.currentTime, vid.duration || duration);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hasRealVideo, inViewReady, playing, duration, syncSeekUI]);

  const pokeControls = useCallback(() => {
    setControlsLive(true);
    clearTimeout(controlsTimerRef.current);
    if (!focusLockedRef.current) {
      controlsTimerRef.current = setTimeout(() => setControlsLive(false), 2400);
    }
  }, []);

  // Main GSAP ScrollTrigger + Procedural <canvas class="vh-cloth"> wave engine
  useEffect(() => {
    const section = sectionRef.current;
    const hold = holdRef.current;
    const dark = darkRef.current;
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!section || !hold || !dark || !frame || !canvas) return;

    const pairs = groupARefs.current
      .map((aEl, idx) => [aEl, groupBRefs.current[idx]] as const)
      .filter((pair): pair is [HTMLSpanElement, HTMLSpanElement] => Boolean(pair[0] && pair[1]));
    const midPair = pairs[1] || pairs[0];
    if (!midPair) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let axis: 'x' | 'y' = 'x';
    let startCenter = 0;
    let endCenter = 0;
    let halfGap = 0;
    let groupOriginA = 0;
    let groupOriginB = 0;
    let frameW = 0;
    let frameH = 0;
    let overShiftA = 0;
    let overShiftB = 0;
    let vpW = 0;
    let vpH = 0;
    let waveStart = 0;
    let waveTravel = 0;
    let foldSpan = 0;
    let waveAmp = 0;
    let isMobile = false;

    let dpr = 1;
    let cinnabarRgb = '#E33529';
    let blendRgb = '#E33529';
    let lastClothVal = -1;
    let lastBlendMode = false;

    let darkFade = 0;
    let meltFade = 0;
    let navHiddenByFrame = false;
    let navInvertedState = true;
    let isMeltScroll = false;
    let currentZoomScale = 0;
    let leaveProgress = 0;

    const calcCurve = (fold: number, s: number, origin: number, travel: number, dir: number) =>
      origin + dir * (travel * fold + waveAmp * foldEase(fold) * Math.pow(clamp01(s / foldSpan), 1.5)) - 0.5 * dir;

    const paintHalf = (
      fold: number,
      dir: number,
      origin: number,
      travel: number,
      fillCol: string,
      seed: number,
      foldStrength: number
    ) => {
      const shade = foldEase(fold) * foldStrength;
      const limit = dir < 0 ? 0 : axis === 'x' ? vpW : vpH;
      const edge = limit + 0.5 * dir * travel * fold;
      const baseSpacing = 96 * clamp01(Math.min(vpW, vpH) / 900 + 0.45);
      const count = Math.max(5, Math.round(Math.abs(origin - limit) / Math.max(48, baseSpacing)));

      const rawWeights = Array.from({ length: count }, (_, idx) => {
        const h = 43758.5453 * Math.sin((idx + 1) * 12.9898 + 78.233 * seed);
        return 0.7 + 0.6 * (h - Math.floor(h));
      });
      const weightSum = rawWeights.reduce((acc, w) => acc + w, 0);
      let acc = 0;
      const splits = [0, ...rawWeights.map((w) => (acc += w / weightSum))];
      const toPt = (p: number, s: number): [number, number] => (axis === 'x' ? [p, s] : [s, p]);

      const traceBand = (bandIdx: number, reverse: boolean) => {
        const pts: Array<[number, number]> = [];
        for (let step = 0; step <= 12; step++) {
          const s = (foldSpan * (reverse ? 12 - step : step)) / 12;
          const crv = calcCurve(fold, s, origin, travel, dir);
          pts.push(toPt(edge + (crv - edge) * splits[bandIdx], s));
        }
        return pts;
      };

      if (fillCol) {
        ctx.beginPath();
        traceBand(count, false).forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        const outerBound = dir < 0 ? -2 : (axis === 'x' ? vpW : vpH) + 2;
        const [bx1, by1] = toPt(outerBound, foldSpan + 2);
        const [bx2, by2] = toPt(outerBound, -2);
        ctx.lineTo(bx1, by1);
        ctx.lineTo(bx2, by2);
        ctx.closePath();
        ctx.fillStyle = fillCol;
        ctx.fill();
      }

      if (shade < 0.004) return;
      const midS = foldSpan / 2;
      const midCrv = calcCurve(fold, midS, origin, travel, dir);
      for (let i = 0; i < count; i++) {
        const p1 = edge + (midCrv - edge) * splits[i];
        const p2 = edge + (midCrv - edge) * splits[i + 1];
        if (Math.abs(p2 - p1) < 0.5) continue;
        const [gx1, gy1] = toPt(p1, midS);
        const [gx2, gy2] = toPt(p2, midS);
        const grad = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
        grad.addColorStop(0, `rgba(0,0,0,${(0.46 * shade).toFixed(3)})`);
        grad.addColorStop(0.32, `rgba(255,255,255,${(0.13 * shade).toFixed(3)})`);
        grad.addColorStop(0.58, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(0,0,0,${(0.46 * shade).toFixed(3)})`);
        ctx.beginPath();
        [...traceBand(i, false), ...traceBand(i + 1, true)].forEach(([px, py], idx) =>
          idx ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
        );
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    const initClothPalette = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vpW * dpr);
      canvas.height = Math.round(vpH * dpr);
      const styles = getComputedStyle(document.documentElement);
      cinnabarRgb = styles.getPropertyValue('--cinnabar').trim() || '#e33529';
      const parseHex = (color: string) => {
        ctx.fillStyle = '#000';
        ctx.fillStyle = color;
        const hex = ctx.fillStyle;
        return [1, 3, 5].map((idx) => parseInt(hex.slice(idx, idx + 2), 16));
      };
      const spring = parseHex(styles.getPropertyValue('--spring').trim() || '#f3f3e9');
      const red = parseHex(cinnabarRgb);
      blendRgb = `rgb(${red.map((v, i) => Math.min(255, Math.round((255 * v) / Math.max(1, spring[i])))).join(',')})`;
      lastClothVal = -1;
    };

    const drawCloth = (val: number, melting: boolean) => {
      if (val === lastClothVal && melting === lastBlendMode) return;
      lastClothVal = val;
      lastBlendMode = melting;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vpW, vpH);
      if (val >= 1) return;
      const col = melting ? blendRgb : cinnabarRgb;
      paintHalf(val, -1, waveStart, waveTravel, col, 3, 0.62);
      paintHalf(val, 1, waveStart, waveTravel, col, 4, 0.62);
    };

    const measure = () => {
      pairs.forEach(([a, b]) => {
        a.style.transform = '';
        b.style.transform = '';
      });
      frame.style.transform = '';
      isMobile = window.matchMedia('(max-width: 809px)').matches;

      const rA = midPair[0].getBoundingClientRect();
      const rB = midPair[1].getBoundingClientRect();
      frameW = frame.offsetWidth;
      frameH = frame.offsetHeight;
      vpW = window.innerWidth;
      vpH = hold.getBoundingClientRect().height;
      const s6 = 24;

      if (isMobile) {
        axis = 'y';
        startCenter = (rA.bottom + rB.top) / 2;
        halfGap = (rB.top - rA.bottom) / 2;
        endCenter = vpH / 2;
        groupOriginA = rA.bottom;
        groupOriginB = rB.top;
        const h1 = frameH;
        const minEdge = -s6;
        const maxEdge = vpH + s6;
        const zPart = zoomEase(range01(PART_WIN[1], ZOOM_WIN));
        const cPart = startCenter + (endCenter - startCenter) * zPart;
        overShiftA = Math.max(0, cPart - (h1 * zPart) / 2 - halfGap - minEdge);
        overShiftB = Math.max(0, maxEdge - (cPart + (h1 * zPart) / 2 + halfGap));
        waveStart = vpH / 2;
        waveTravel = waveStart + s6;
        foldSpan = vpW;
        waveAmp = 0.11 * vpH;
      } else {
        axis = 'x';
        startCenter = (rA.right + rB.left) / 2;
        halfGap = (rB.left - rA.right) / 2;
        endCenter = vpW / 2;
        groupOriginA = rA.right;
        groupOriginB = rB.left;
        const w1 = frameW;
        const minEdge = -s6;
        const maxEdge = vpW + s6;
        const zPart = zoomEase(range01(PART_WIN[1], ZOOM_WIN));
        const cPart = startCenter + (endCenter - startCenter) * zPart;
        overShiftA = Math.max(0, cPart - (w1 * zPart) / 2 - halfGap - minEdge);
        overShiftB = Math.max(0, maxEdge - (cPart + (w1 * zPart) / 2 + halfGap));
        waveStart = vpW / 2;
        waveTravel = waveStart + s6;
        foldSpan = vpH;
        waveAmp = 0.11 * vpW;
      }
      initClothPalette();
    };

    const syncNavChrome = () => {
      const nextAway = currentZoomScale >= 0.05 && !isMeltScroll;
      const nextInv = !(isMeltScroll && meltFade >= 0.5) && (currentZoomScale < 0.05 || !nextAway) && !(darkFade >= 0.5 && !isMeltScroll);
      if (nextAway !== navHiddenByFrame || nextInv !== navInvertedState) {
        navHiddenByFrame = nextAway;
        navInvertedState = nextInv;
        window.dispatchEvent(
          new CustomEvent('about-nav-state', {
            detail: { away: nextAway, inverted: nextInv },
          })
        );
      }
      const cursorTone = isMeltScroll ? (meltFade >= 0.5 ? 'light' : 'red') : darkFade >= 0.5 ? 'dark' : 'red';
      if (hold.dataset.cursorTone !== cursorTone) {
        hold.dataset.cursorTone = cursorTone;
      }
    };

    const applyLeaveProgress = (prog: number) => {
      leaveProgress = prog;
      const meltingNow = isMeltScroll && prog > 0;
      meltFade = meltingNow ? range01(prog, MELT_WIN) : 0;
      hold.classList.toggle('is-melting', meltingNow);
      if (meltingNow !== lastBlendMode) {
        if (meltingNow) {
          drawCloth(0, true);
        } else if (lastClothVal >= 0) {
          drawCloth(lastClothVal, false);
        } else {
          lastBlendMode = false;
        }
      }
      hold.style.transform =
        meltingNow || isMobile ? '' : `translate3d(0, ${(-prog * hold.offsetHeight).toFixed(2)}px, 0)`;
      canvas.style.opacity = meltingNow ? String(1 - meltFade) : '';
      hold.style.visibility = meltingNow && meltFade >= 1 ? 'hidden' : '';
      syncNavChrome();
    };

    const applyScrollProgress = (rawProg: number) => {
      const p = isMobile ? rawProg * CLOTH_WIN[0] : rawProg;
      const zm = zoomEase(range01(p, ZOOM_WIN));
      const prt = smoothstep(range01(p, PART_WIN));
      const scaleVal = Math.max(0.0001, zm);

      const center = startCenter + (endCenter - startCenter) * zm;
      const fx = axis === 'x' ? center : vpW / 2;
      const fy = axis === 'x' ? vpH / 2 : center;
      frame.style.transform = `translate3d(${fx - frameW / 2}px, ${fy - frameH / 2}px, 0) scale(${scaleVal})`;

      const dim = axis === 'x' ? frameW : frameH;
      const targetA = center - (dim * zm) / 2 - halfGap - overShiftA * prt;
      const targetB = center + (dim * zm) / 2 + halfGap + overShiftB * prt;
      const shiftA = targetA - groupOriginA;
      const shiftB = targetB - groupOriginB;
      const txA = axis === 'x' ? `translate3d(${shiftA}px, 0, 0)` : `translate3d(0, ${shiftA}px, 0)`;
      const txB = axis === 'x' ? `translate3d(${shiftB}px, 0, 0)` : `translate3d(0, ${shiftB}px, 0)`;

      pairs.forEach(([elA, elB]) => {
        elA.style.transform = txA;
        elB.style.transform = txB;
      });

      darkFade = smoothstep(range01(p, DARK_WIN));
      dark.style.opacity = String(darkFade);

      const clothPhase = isMobile ? 0 : range01(p, CLOTH_WIN);
      isMeltScroll = clothPhase >= 1;
      const a = 1 - clothPhase;
      const foldProgress = (a < 0.7 ? a * a : 0.7 * 0.7 + 1.4 * (a - 0.7)) / (0.7 * 1.3);
      drawCloth(foldProgress, isMeltScroll && leaveProgress > 0);

      currentZoomScale = zm;
      syncNavChrome();

      const active = p >= 0.46 && !isMeltScroll;
      if (active !== activeWindowRef.current) {
        activeWindowRef.current = active;
        setInViewReady(active);
        if (active) {
          pokeControls();
        } else {
          videoRef.current?.pause();
          if (videoRef.current) videoRef.current.currentTime = 0;
          userWantedPlayRef.current = false;
          setPlaying(false);
        }
      }
      applyLeaveProgress(leaveProgress);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    measure();
    applyScrollProgress(reduced ? 0.56 : 0);

    const stMain = reduced
      ? null
      : ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onRefresh: (self) => {
            measure();
            applyScrollProgress(self.progress);
          },
          onUpdate: (self) => applyScrollProgress(self.progress),
        });

    const stLeave = ScrollTrigger.create({
      trigger: section,
      start: 'bottom bottom',
      end: 'bottom top',
      scrub: true,
      onRefresh: (self) => applyLeaveProgress(self.progress),
      onUpdate: (self) => applyLeaveProgress(self.progress),
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        hold.classList.toggle('is-covered', !entry.isIntersecting);
        if (!entry.isIntersecting) {
          window.dispatchEvent(
            new CustomEvent('about-nav-state', { detail: { away: false, inverted: false } })
          );
        }
      },
      { threshold: 0 }
    );
    io.observe(section);

    return () => {
      stMain?.kill();
      stLeave.kill();
      io.disconnect();
      hold.style.transform = '';
      hold.style.visibility = '';
      hold.classList.remove('is-melting', 'is-covered');
      delete hold.dataset.cursorTone;
      canvas.style.opacity = '';
      window.dispatchEvent(
        new CustomEvent('about-nav-state', { detail: { away: false, inverted: false } })
      );
    };
  }, [pokeControls]);

  const togglePlay = () => {
    if (!activeWindowRef.current) return;
    if (hasRealVideo && videoRef.current) {
      if (videoRef.current.paused) {
        userWantedPlayRef.current = true;
        videoRef.current.play().catch(() => undefined);
        setPlaying(true);
      } else {
        userWantedPlayRef.current = false;
        videoRef.current.pause();
        setPlaying(false);
      }
    } else {
      setPlaying((p) => !p);
    }
    pokeControls();
  };

  const seekTo = (val: number) => {
    const clamped = Math.max(0, Math.min(duration, val));
    if (hasRealVideo && videoRef.current) {
      videoRef.current.currentTime = clamped;
    } else {
      simTimeRef.current = clamped;
    }
    syncSeekUI(clamped, duration);
  };

  const controlsShow = inViewReady && (!playing || controlsLive);

  return (
    <section
      id="about-video-hero"
      className={`video-hero${entered ? ' in' : ''}`}
      aria-labelledby="about-video-hero-title"
      ref={sectionRef}
      data-cursor="scroll"
    >
      <h1 id="about-video-hero-title" className="sr-only">
        i want a big life.
      </h1>

      <div className="video-hero-hold" ref={holdRef}>
        <div className="video-hero-dark" ref={darkRef} aria-hidden="true" />
        <canvas className="vh-cloth" ref={canvasRef} aria-hidden="true" />

        <div className="vh-head" aria-hidden="true">
          <div className="vh-head__stack">
            {[0, 1, 2].map((rowIdx) => (
              <div className="vh-head__row" key={rowIdx}>
                <span
                  className="vh-head__group vh-head__a"
                  ref={(el) => {
                    groupARefs.current[rowIdx] = el;
                  }}
                >
                  <span className="line">
                    <span className="txt">
                      {heroLeftWords.map((word, wIdx) => (
                        <span
                          className="vh-word"
                          style={{ '--i': wIdx } as React.CSSProperties}
                          key={`${rowIdx}-a-${wIdx}`}
                        >
                          {word}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>

                <span
                  className="vh-head__group vh-head__b"
                  ref={(el) => {
                    groupBRefs.current[rowIdx] = el;
                  }}
                >
                  <span className="line">
                    <span className="txt">
                      {heroRightWords.map((word, wIdx) => (
                        <span
                          className="vh-word"
                          style={{ '--i': heroLeftWords.length + wIdx } as React.CSSProperties}
                          key={`${rowIdx}-b-${wIdx}`}
                        >
                          {word}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="video-hero-frame"
          ref={frameRef}
          data-cursor={inViewReady ? '' : undefined}
          onPointerMove={inViewReady ? pokeControls : undefined}
          onPointerLeave={
            inViewReady
              ? (e) => {
                  if (e.pointerType === 'mouse' && !focusLockedRef.current) {
                    clearTimeout(controlsTimerRef.current);
                    setControlsLive(false);
                  }
                }
              : undefined
          }
        >
          {hasRealVideo ? (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={posterUrl || undefined}
              playsInline
              muted={muted}
              preload="none"
              aria-hidden="true"
              onClick={togglePlay}
              onLoadedMetadata={(e) => {
                const dur = Number.isFinite(e.currentTarget.duration)
                  ? e.currentTarget.duration
                  : 33.73;
                setDuration(dur);
                syncSeekUI(e.currentTarget.currentTime, dur);
              }}
              onEnded={(e) => {
                e.currentTarget.currentTime = 0;
                setPlaying(false);
              }}
            />
          ) : (
            <div className="vh-video-grid" onClick={togglePlay}>
              <div className="vh-video-left">
                <div className="vh-scattered-quote">
                  {scatteredLines.map((line, i) => (
                    <div className={`vh-sq-row vh-sq-row--${i % 5}`} key={i}>
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="vh-video-right">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt="About video poster"
                    className={`vh-poster-img${playing ? ' is-playing' : ''}`}
                    draggable={false}
                  />
                ) : (
                  <div className="vh-film-reel-stage">
                    <div className={`vh-film-frame${playing ? ' is-playing' : ''}`}>
                      <span className="vh-film-status">
                        {playing ? '● REEL PLAYING' : '▶ CLICK TO PLAY REEL'}
                      </span>
                    </div>
                  </div>
                )}
                <div className="vh-film-scanlines" aria-hidden="true" />
              </div>
            </div>
          )}

          {inViewReady && (
            <div
              className={`vh-transport${controlsShow ? ' is-live' : ''}`}
              role="group"
              aria-label="video controls"
              onFocusCapture={() => {
                focusLockedRef.current = true;
                setControlsLive(true);
              }}
              onBlurCapture={() => {
                focusLockedRef.current = false;
                pokeControls();
              }}
            >
              <button
                type="button"
                className="vh-tp-btn vh-tp-play"
                onClick={togglePlay}
                aria-label={playing ? 'pause' : 'play'}
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="14" y="3" width="5" height="18" rx="1" />
                    <rect x="5" y="3" width="5" height="18" rx="1" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
                  </svg>
                )}
              </button>

              <div className="vh-seek">
                <div className="vh-seek-track" aria-hidden="true">
                  <div className="vh-seek-fill" ref={fillRef} />
                </div>
                <div className="vh-seek-knob" ref={knobRef} aria-hidden="true" />
                <input
                  ref={seekRef}
                  type="range"
                  className="vh-seek-input"
                  min={0}
                  max={duration}
                  step={0.01}
                  defaultValue={0}
                  aria-label="seek"
                  onInput={(e) => seekTo(Number(e.currentTarget.value))}
                  onPointerDown={() => {
                    isSeekingRef.current = true;
                    focusLockedRef.current = true;
                  }}
                  onPointerUp={() => {
                    isSeekingRef.current = false;
                    focusLockedRef.current = false;
                    pokeControls();
                  }}
                />
              </div>

              <span className="micro vh-time">
                <span ref={timeRef}>0:00</span> / {formatSec(duration)}
              </span>

              <button
                type="button"
                className="vh-tp-btn"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  if (videoRef.current) videoRef.current.muted = next;
                  pokeControls();
                }}
                aria-pressed={!muted}
                aria-label={muted ? 'turn sound on' : 'turn sound off'}
              >
                {muted ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 9a5 5 0 0 1 .95 2.293" />
                    <path d="M19.364 5.636a9 9 0 0 1 1.889 9.96" />
                    <path d="m2 2 20 20" />
                    <path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
                    <path d="M16 9a5 5 0 0 1 0 6" />
                    <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
                  </svg>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
