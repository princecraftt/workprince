import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCms } from '../../context/CmsContext';
import {
  CONSTELLATION_DOT_ANCHORS,
  CONSTELLATION_ORBIT_PARAMS,
  TIMELINE_BRIDGED_TARGETS,
  TIMELINE_CHRONO_MAP,
  TIMELINE_DESKTOP_POS,
  TIMELINE_MOBILE_POS,
} from '../../data/aboutMedia';
import { RollText } from '../RollText';
import { AtlasEngineHandle, WorldAtlasCanvas } from './WorldAtlasCanvas';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = gsap.utils.clamp(0, 1);
const range01 = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeArc = gsap.parseEase('power2.inOut');

const INVERSE_CHRONO = TIMELINE_CHRONO_MAP.map((_, idx) => TIMELINE_CHRONO_MAP.indexOf(idx));
const BRIDGED_SET = new Set(TIMELINE_BRIDGED_TARGETS);

export const DotsBridgeSection: React.FC = () => {
  const { content } = useCms();
  const about = content.about;

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const atlasRef = useRef<AtlasEngineHandle | null>(null);

  const constellationRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLElement | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const inkApiRef = useRef<{
    clear: (resetOpened?: boolean) => void;
    cancel: () => void;
    connect: (btn: HTMLButtonElement, spatialIdx: number, toggleStory: boolean) => void;
  } | null>(null);

  const [touchDraw, setTouchDraw] = useState(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [seeAll, setSeeAll] = useState(false);
  const [activeSpatialIdx, setActiveSpatialIdx] = useState<number | null>(null);
  const [openedSet, setOpenedSet] = useState<Set<number>>(() => new Set());
  const [coastSvgPath, setCoastSvgPath] = useState<string | null>(null);

  const stories = about.timelinePoints.map((pt) => pt.story);
  const storyCount = stories.length;
  const activeChronoIdx = activeSpatialIdx === null ? null : TIMELINE_CHRONO_MAP[activeSpatialIdx] ?? null;

  const constellationWords = (about.constellationText ||
    "i'm a constellation of everything that's happened to me."
  )
    .trim()
    .split(/\s+/);
  const mosaicWords = (about.mosaicText || "...and a mosaic of every place i've been to...")
    .trim()
    .split(/\s+/);

  useEffect(() => {
    let cancelled = false;
    const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    fetch(`${base}atlas/coast.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.d) setCoastSvgPath(data.d);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // Constellation 240Hz elliptical elastic-collision physics
  useEffect(() => {
    const cnBlock = constellationRef.current;
    if (!cnBlock) return;
    const particles = [...cnBlock.querySelectorAll<HTMLElement>('.cn-particle')];
    const stage = cnBlock.closest<HTMLElement>('.dots-bridge-stage');
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!particles.length) return;

    const redScale = 131 / 142;
    let isIntersecting = false;
    let rafId = 0;
    let lastTime = 0;
    let accum = 0;
    let particleDiameter = 30;
    let weights = stage?.dataset.orbitWeights
      ? (JSON.parse(stage.dataset.orbitWeights) as number[])
      : CONSTELLATION_DOT_ANCHORS.map(() => 1);

    const orbits = CONSTELLATION_ORBIT_PARAMS.map(([rx, ry, tilt, period, phase, dir]) => {
      const c = Math.cos(tilt);
      const s = Math.sin(tilt);
      const omega = (dir * Math.PI * 4) / period;
      const px = rx * Math.cos(phase);
      const py = ry * Math.sin(phase);
      const vx = -rx * Math.sin(phase) * omega;
      const vy = ry * Math.cos(phase) * omega;
      return {
        rx,
        ry,
        tilt,
        omega,
        x: px * c - py * s,
        y: px * s + py * c,
        vx: vx * c - vy * s,
        vy: vx * s + vy * c,
        impact: 0,
        impactAngle: 0,
      };
    });

    const measureParticleSize = () => {
      const redWord = cnBlock.querySelector<HTMLElement>('.cw--red');
      const w = redWord?.getBoundingClientRect().width;
      const dotParent = particles[0]?.parentElement;
      if (w && dotParent) {
        particleDiameter = (2860 * dotParent.offsetWidth) / w / 2;
      }
    };

    const resizeObs = new ResizeObserver(measureParticleSize);
    resizeObs.observe(cnBlock);
    measureParticleSize();

    const applyOrbitTransforms = () => {
      particles.forEach((el, idx) => {
        if (reducedMq.matches) {
          el.style.transform = 'none';
          return;
        }
        const orb = orbits[idx];
        const anchor = CONSTELLATION_DOT_ANCHORS[idx];
        if (!orb || !anchor) return;
        const weight = weights[idx] ?? 1;
        const dx = ((1430 + orb.x) * redScale - anchor.x * redScale) * weight;
        const dy = ((140 + orb.y) * redScale - anchor.y * redScale) * weight;
        const squash = orb.impact * weight;
        el.style.transform = `translate(calc(${dx.toFixed(3)} * var(--word-k)), calc(${dy.toFixed(
          3
        )} * var(--word-k))) rotate(${orb.impactAngle}rad) scale(${1 - squash}, ${1 + squash}) rotate(${-orb.impactAngle}rad)`;
      });
    };

    const stepPhysics = (dt: number, collide: boolean) => {
      for (const p of orbits) {
        const c = Math.cos(p.tilt);
        const s = Math.sin(p.tilt);
        const lx = p.x * c + p.y * s;
        const ly = -p.x * s + p.y * c;
        const angle = Math.atan2(ly / p.ry, lx / p.rx);
        const tx = p.rx * Math.cos(angle);
        const ty = p.ry * Math.sin(angle);
        const tvx = -p.rx * Math.sin(angle) * p.omega;
        const tvy = p.ry * Math.cos(angle) * p.omega;
        p.vx += ((tvx * c - tvy * s - p.vx) * 1.4 + (tx * c - ty * s - p.x) * 2) * dt;
        p.vy += ((tvx * s + tvy * c - p.vy) * 1.4 + (tx * s + ty * c - p.y) * 2) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.impact *= Math.exp(-18 * dt);
      }

      if (!collide) return;
      for (let i = 0; i < orbits.length; i++) {
        for (let j = i + 1; j < orbits.length; j++) {
          const a = orbits[i];
          const b = orbits[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist >= 2 * particleDiameter) continue;
          const nx = dist > 1e-4 ? dx / dist : 1;
          const ny = dist > 1e-4 ? dy / dist : 0;
          const overlap = (2 * particleDiameter - dist + 0.01) / 2;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const relV = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (relV >= 0) continue;
          const impulse = -(0.97 * relV);
          a.vx -= impulse * nx;
          a.vy -= impulse * ny;
          b.vx += impulse * nx;
          b.vy += impulse * ny;
          [a.rx, b.rx] = [b.rx, a.rx];
          [a.ry, b.ry] = [b.ry, a.ry];
          [a.tilt, b.tilt] = [b.tilt, a.tilt];
          for (const body of [a, b]) {
            const angMom = body.x * body.vy - body.y * body.vx;
            if (Math.abs(angMom) > 1) body.omega = Math.abs(body.omega) * Math.sign(angMom);
            body.impact = Math.min(0.14, -relV / 2500);
            body.impactAngle = Math.atan2(ny, nx);
          }
        }
      }
    };

    const tick = (now: number) => {
      if (lastTime) accum += Math.min(now - lastTime, 64) / 1000;
      lastTime = now;
      const collide = weights.every((w) => w > 0.99);
      while (accum >= 1 / 240) {
        stepPhysics(1 / 240, collide);
        accum -= 1 / 240;
      }
      applyOrbitTransforms();
      rafId = requestAnimationFrame(tick);
    };

    const updatePlayback = () => {
      applyOrbitTransforms();
      if (isIntersecting && !document.hidden && !reducedMq.matches && weights.some((w) => w > 0)) {
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
      }
    };

    const onFlight = (e: Event) => {
      const detail = (e as CustomEvent<{ weights?: number[] }>).detail;
      weights = detail?.weights ?? CONSTELLATION_DOT_ANCHORS.map(() => 1);
      updatePlayback();
    };

    const io = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
      updatePlayback();
    });
    io.observe(cnBlock);

    stage?.addEventListener('constellation-flight', onFlight);
    reducedMq.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    updatePlayback();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObs.disconnect();
      stage?.removeEventListener('constellation-flight', onFlight);
      reducedMq.removeEventListener('change', updatePlayback);
      document.removeEventListener('visibilitychange', updatePlayback);
    };
  }, []);

  // Timeline freehand pencil drawing & dot hit testing
  useEffect(() => {
    const section = timelineRef.current;
    const canvas = inkCanvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rect = section.getBoundingClientRect();
    let prevPt: { x: number; y: number } | null = null;
    let midPt: { x: number; y: number } | null = null;
    let activeStroke: Array<{ x: number; y: number }> | null = null;
    let activePointerId: number | null = null;
    let captureTarget: Element | null = null;
    let draggedDraw = false;
    let dotCenters: Array<{ x: number; y: number }> = [];
    const strokes: Array<Array<{ x: number; y: number }>> = [];

    const markOpened = (indices: number[]) => {
      if (!indices.length) return;
      setOpenedSet((prev) => {
        if (indices.every((idx) => prev.has(idx))) return prev;
        const next = new Set(prev);
        indices.forEach((idx) => next.add(idx));
        return next;
      });
    };

    const normToPx = (pt: { x: number; y: number }) => ({
      x: pt.x * rect.width,
      y: pt.y * rect.height,
    });
    const pxToNorm = (pt: { x: number; y: number }) => ({
      x: pt.x / Math.max(1, rect.width),
      y: pt.y / Math.max(1, rect.height),
    });
    const pointerLocal = (e: PointerEvent) => ({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });

    const paintStroke = (pts: Array<{ x: number; y: number }>) => {
      if (pts.length < 2) return;
      let p0 = normToPx(pts[0]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      for (let i = 1; i < pts.length; i++) {
        const p1 = normToPx(pts[i]);
        ctx.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
        p0 = p1;
      }
      ctx.lineTo(p0.x, p0.y);
      ctx.stroke();
    };

    const syncCanvasSize = () => {
      rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle =
        getComputedStyle(section).getPropertyValue('--cinnabar').trim() || '#e33529';
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      strokes.forEach(paintStroke);
      if (activeStroke?.length) {
        const last = normToPx(activeStroke[activeStroke.length - 1]);
        prevPt = last;
        midPt = last;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('.timeline-controls, .timeline-top-tools, .timeline-reader')) return;
      if (e.pointerType === 'touch' && section.dataset.touchDraw !== 'true') return;

      draggedDraw = false;
      rect = section.getBoundingClientRect();
      dotCenters = [...section.querySelectorAll<HTMLElement>('.timeline-dot')].map((dotEl) => {
        const dr = dotEl.getBoundingClientRect();
        return {
          x: dr.left + dr.width / 2 - rect.left,
          y: dr.top + dr.height / 2 - rect.top,
        };
      });
      const local = pointerLocal(e);
      prevPt = local;
      midPt = local;
      activeStroke = [pxToNorm(local)];
      strokes.push(activeStroke);
      activePointerId = e.pointerId;
      captureTarget = targetEl?.closest('.timeline-point-button') || section;
      captureTarget.setPointerCapture(e.pointerId);
      section.dataset.drawing = 'true';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeStroke || activePointerId !== e.pointerId || !prevPt || !midPt) return;
      const events = e.getCoalescedEvents?.() || [e];
      for (const ev of events) {
        const pt = pointerLocal(ev);
        const stepDist = Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y);
        if ((!draggedDraw && stepDist < 4) || stepDist < 0.8) continue;
        if (!draggedDraw) {
          draggedDraw = true;
          lastBtn = null;
          setActiveSpatialIdx(null);
        }
        const vx = pt.x - prevPt.x;
        const vy = pt.y - prevPt.y;
        const denom = vx * vx + vy * vy || 1;
        const hitIndices = dotCenters.flatMap((dot, idx) => {
          const proj = Math.max(0, Math.min(1, ((dot.x - prevPt!.x) * vx + (dot.y - prevPt!.y) * vy) / denom));
          return Math.hypot(dot.x - prevPt!.x - proj * vx, dot.y - prevPt!.y - proj * vy) <= 22 ? [idx] : [];
        });
        markOpened(hitIndices);

        const nextMid = { x: (prevPt.x + pt.x) / 2, y: (prevPt.y + pt.y) / 2 };
        ctx.beginPath();
        ctx.moveTo(midPt.x, midPt.y);
        ctx.quadraticCurveTo(prevPt.x, prevPt.y, nextMid.x, nextMid.y);
        ctx.stroke();
        midPt = nextMid;
        prevPt = pt;
        activeStroke.push(pxToNorm(pt));
      }
      if (activeStroke.length > 1) setHasDrawing(true);
    };

    const endStroke = (pointerId: number) => {
      if (activePointerId !== pointerId || !activeStroke) return;
      if (midPt && prevPt) {
        ctx.beginPath();
        ctx.moveTo(midPt.x, midPt.y);
        ctx.lineTo(prevPt.x, prevPt.y);
        ctx.stroke();
      }
      activeStroke = null;
      activePointerId = null;
      section.dataset.drawing = 'false';
      if (captureTarget?.hasPointerCapture(pointerId)) {
        captureTarget.releasePointerCapture(pointerId);
      }
      captureTarget = null;
    };

    let lastBtn: HTMLButtonElement | null = null;

    const clearAll = (resetStories = true) => {
      if (activePointerId !== null) endStroke(activePointerId);
      strokes.length = 0;
      lastBtn = null;
      setActiveSpatialIdx(null);
      if (resetStories) setOpenedSet(new Set());
      ctx.clearRect(0, 0, rect.width, rect.height);
      setHasDrawing(false);
    };

    const onEraseEvent = () => {
      clearAll(true);
      setSeeAll(false);
      setTouchDraw(false);
    };

    inkApiRef.current = {
      clear: clearAll,
      cancel: () => {
        if (activePointerId !== null) endStroke(activePointerId);
      },
      connect: (btn, spatialIdx, fromKeyboardOrReader) => {
        if (!fromKeyboardOrReader && draggedDraw) return;
        markOpened([spatialIdx]);
        if (btn === lastBtn) return;
        rect = section.getBoundingClientRect();
        const dotNorm = (el: HTMLButtonElement) => {
          const dr = el.querySelector<HTMLElement>('.timeline-dot')!.getBoundingClientRect();
          return pxToNorm({
            x: dr.left + dr.width / 2 - rect.left,
            y: dr.top + dr.height / 2 - rect.top,
          });
        };
        if (lastBtn) {
          const segment = [dotNorm(lastBtn), dotNorm(btn)];
          strokes.push(segment);
          paintStroke(segment);
          setHasDrawing(true);
        }
        lastBtn = btn;
        setActiveSpatialIdx(spatialIdx);
      },
    };

    section.addEventListener('timeline-erase', onEraseEvent);
    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(section);
    section.addEventListener('pointerdown', onPointerDown);
    section.addEventListener('pointermove', onPointerMove);
    const onPointerUp = (e: PointerEvent) => endStroke(e.pointerId);
    const onBlur = () => {
      if (activePointerId !== null) endStroke(activePointerId);
    };
    section.addEventListener('pointerup', onPointerUp);
    section.addEventListener('pointercancel', onPointerUp);
    section.addEventListener('lostpointercapture', onPointerUp);
    window.addEventListener('blur', onBlur);

    return () => {
      ro.disconnect();
      section.removeEventListener('timeline-erase', onEraseEvent);
      section.removeEventListener('pointerdown', onPointerDown);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerup', onPointerUp);
      section.removeEventListener('pointercancel', onPointerUp);
      section.removeEventListener('lostpointercapture', onPointerUp);
      window.removeEventListener('blur', onBlur);
      inkApiRef.current = null;
    };
  }, []);

  // Master Dots-Bridge ScrollTrigger choreography (Constellation -> Timeline -> Mosaic -> World Map)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const timeline = timelineRef.current;
    if (!wrapper || !stage || !timeline) return;

    const scene = stage.querySelector<HTMLElement>('.travel-scene');
    const mosaicBlock = scene?.querySelector<HTMLElement>('.mosaic-block');
    const mosaicWordsEls = scene ? [...scene.querySelectorAll<HTMLElement>('.mo-word')] : [];
    const atlasControls = scene?.querySelector<HTMLElement>('.atlas-controls');
    const cwWords = [...stage.querySelectorAll<HTMLElement>('.cw-word')];
    const cwInks = [...stage.querySelectorAll<HTMLElement>('.cw-ink')];
    const cnDots = [...stage.querySelectorAll<HTMLElement>('.cn-dot')];
    const cnParticles = [...stage.querySelectorAll<HTMLElement>('.cn-particle')];
    const tlDots = [...timeline.querySelectorAll<HTMLElement>('.timeline-dot')];
    const tlNums = [...timeline.querySelectorAll<HTMLElement>('.timeline-number')];
    const tlQuoteItems = [...timeline.querySelectorAll<HTMLElement>('.timeline-quote > p, .timeline-quote > cite')];
    const tlTools = timeline.querySelectorAll<HTMLElement>('.timeline-top-tools, .timeline-controls, .timeline-reader');
    const tlCenterAndStories = timeline.querySelectorAll<HTMLElement>('.timeline-center, .timeline-story');
    const tlInk = timeline.querySelector<HTMLElement>('.timeline-ink');

    if (!scene || !mosaicBlock || !tlDots.length || !cnDots.length) return;

    const origWrapperHeight = wrapper.style.height;
    const mm = gsap.matchMedia();

    mm.add(
      {
        reduced: '(prefers-reduced-motion: reduce)',
        motion: '(prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const reduced = Boolean(context.conditions?.reduced);
        let dotMetrics: Array<{ x: number; y: number; w: number; h: number }> = [];
        let flightDeltas: Array<{ x: number; y: number }> = [];
        let dotColors: string[] = [];
        let cnColors: string[] = [];
        let scaleRatios: number[] = [];
        let lastProgress = 0;
        let inSequence = false;
        let mobileHold = 0;
        let isTimelineActive = true;

        const centerMetrics = (el: HTMLElement) => {
          const r = el.getBoundingClientRect();
          const sr = stage.getBoundingClientRect();
          return {
            x: r.left - sr.left + r.width / 2,
            y: r.top - sr.top + r.height / 2,
            w: r.width,
            h: r.height,
          };
        };

        const recalcGeometry = () => {
          const savedCss = [...tlDots, ...cnDots].map((el) => el.style.cssText);
          gsap.set(tlDots, {
            clearProps: 'transform,width,height,marginLeft,alignSelf,backgroundColor',
          });
          gsap.set(cnDots, { x: 0, y: 0, scale: 1 });

          dotMetrics = tlDots.map(centerMetrics);
          dotColors = tlDots.map((el) => getComputedStyle(el).backgroundColor);
          flightDeltas = cnDots.map((dotEl, idx) => {
            const src = centerMetrics(dotEl);
            const dst = dotMetrics[TIMELINE_BRIDGED_TARGETS[idx]];
            return { x: dst.x - src.x, y: dst.y - src.y };
          });
          cnColors = cnParticles.map((el) => getComputedStyle(el).getPropertyValue('--dc').trim());
          scaleRatios = cnDots.map((dotEl, idx) => {
            const tw = parseFloat(getComputedStyle(tlDots[TIMELINE_BRIDGED_TARGETS[idx]]).width);
            const dw = parseFloat(getComputedStyle(dotEl).width);
            return tw / dw || 1;
          });

          [...tlDots, ...cnDots].forEach((el, idx) => {
            el.style.cssText = savedCss[idx];
          });

          mobileHold = window.matchMedia('(max-width: 600px)').matches ? 1.5 : 0;
          stage.dataset.hold = String(mobileHold);
          wrapper.style.height = `${stage.offsetHeight * (14.2 + mobileHold + 1)}px`;
        };

        const applyPhase = (rawProg: number) => {
          lastProgress = rawProg;
          const rawUnits = rawProg * (14.2 + mobileHold);
          const u = rawUnits < 5.5 ? rawUnits : rawUnits < 5.5 + mobileHold ? 5.5 : rawUnits - mobileHold;

          const cnTextOut = range01(u, 1.6, 2);
          const tlFadeOut = 1 - range01(u, 6, 6.4);
          const tileMorph = range01(u, 6.8, 7.8);
          const atlasZoom = reduced ? (u >= 11 ? 1 : 0) : range01(u, 9.8, 11);
          const atlasPins = range01(u, 11, 13.5);
          const isComplete = u >= 13.8;

          if (!(isComplete && inSequence)) {
            atlasRef.current?.setSequence({
              zoom: atlasZoom,
              draw: range01(u, 7.7, 9),
              pins: atlasPins,
            });
            if (isComplete) atlasRef.current?.setSequence(null);
          }
          inSequence = isComplete && Boolean(atlasRef.current);

          const cam = atlasRef.current?.sequenceTransform();

          cwWords.forEach((wordEl, idx) => {
            const p = range01(u, 0.04 * idx, 0.04 * idx + 0.22);
            gsap.set(wordEl, { opacity: p, y: reduced ? 0 : 12 * (1 - p) });
          });
          gsap.set(cwInks, { opacity: 1 - cnTextOut });

          const orbitWeights = cnDots.map((dotEl, idx) => {
            const flightRaw = range01(u, 2 + 0.04 * idx, 3.4);
            const flight = easeArc(flightRaw);
            const delta = flightDeltas[idx];
            const dist = Math.hypot(delta.x, delta.y) || 1;
            const arc = 0.12 * Math.sin(Math.PI * flight) * dist * (idx % 2 ? 1 : -1);
            const particleIn = range01(u, 0.35 + 0.08 * idx, 0.65 + 0.08 * idx);

            gsap.set(dotEl, {
              x: reduced ? 0 : delta.x * flight - (delta.y / dist) * arc,
              y: reduced ? 0 : delta.y * flight + (delta.x / dist) * arc,
              scale: reduced ? 1 : lerp(1, scaleRatios[idx], flight),
              visibility: flightRaw >= 1 ? 'hidden' : 'visible',
              opacity: reduced ? 1 - flightRaw : 1,
            });
            gsap.set(cnParticles[idx], {
              opacity: particleIn,
              scale: reduced ? 1 : 0.9 + 0.1 * particleIn,
              backgroundColor: gsap.utils.interpolate(
                cnColors[idx],
                dotColors[TIMELINE_BRIDGED_TARGETS[idx]],
                flight
              ),
            });
            return 1 - flightRaw;
          });

          stage.dataset.orbitWeights = JSON.stringify(orbitWeights);
          stage.dataset.orbitProgress = String(u);
          stage.dispatchEvent(
            new CustomEvent('constellation-flight', {
              detail: { weights: orbitWeights, progress: u },
            })
          );

          tlDots.forEach((dotEl, idx) => {
            const m = dotMetrics[idx];
            const cols = stage.clientWidth < 810 ? 3 : 5;
            const rows = tlDots.length / cols;
            const cellW = stage.clientWidth / cols;
            const cellH = stage.clientHeight / rows;
            const gridX = ((idx % cols) + 0.5) * cellW;
            const gridY = (Math.floor(idx / cols) + 0.5) * cellH;
            const zoomScale = cam && atlasZoom > 0 ? cam.scale : 1;
            const destX = (gridX - stage.clientWidth / 2) * zoomScale + stage.clientWidth / 2 + (atlasZoom > 0 && cam ? cam.x : 0);
            const destY = (gridY - stage.clientHeight / 2) * zoomScale + stage.clientHeight / 2 + (atlasZoom > 0 && cam ? cam.y : 0);
            const targetW = lerp(m.w, cellW * zoomScale, tileMorph);
            const targetH = lerp(m.h, cellH * zoomScale, tileMorph);

            const dotVis = BRIDGED_SET.has(idx)
              ? reduced
                ? range01(u, 2, 3.4)
                : u >= 3.4
                  ? 1
                  : 0
              : range01(u, 3.6 + 0.025 * idx, 3.9 + 0.025 * idx);

            gsap.set(dotEl, {
              autoRound: false,
              alignSelf: 'flex-start',
              marginLeft: (dotEl.parentElement!.clientWidth - m.w) / 2,
              x: reduced ? 0 : lerp(m.x, destX, tileMorph) - m.x - (targetW - m.w) / 2,
              y: reduced ? 0 : lerp(m.y, destY, tileMorph) - m.y - (targetH - m.h) / 2,
              width: reduced ? m.w : targetW,
              height: reduced ? m.h : targetH,
              opacity: dotVis * (1 - range01(u, reduced ? 6.8 : 9.8, reduced ? 7.8 : 11)),
              scale: 1,
              borderRadius: `${50 * (1 - range01(u, 6.4, 6.8))}%`,
              backgroundColor: gsap.utils.interpolate(
                gsap.utils.interpolate(dotColors[idx], '#000', 1 - tlFadeOut),
                'rgba(0,0,0,0)',
                tileMorph
              ),
            });
          });

          tlNums.forEach((el, idx) => {
            const p = range01(u, 4.2 + 0.02 * idx, 4.5 + 0.02 * idx);
            gsap.set(el, { opacity: p * tlFadeOut, y: reduced ? 0 : 12 * (1 - p) });
          });

          tlQuoteItems.forEach((el, idx) => {
            const p = range01(u, 4.8 + 0.1 * idx, 5.05 + 0.1 * idx);
            gsap.set(el, { opacity: p, y: reduced ? 0 : 12 * (1 - p) });
          });

          gsap.set(tlCenterAndStories, { opacity: tlFadeOut });
          if (tlInk) gsap.set(tlInk, { opacity: (u >= 3.4 ? 1 : 0) * tlFadeOut });

          const outsideTimeline = u < 3.4 || u >= 6.4;
          if (outsideTimeline && !isTimelineActive) {
            timeline.dispatchEvent(new Event('timeline-erase'));
          }
          isTimelineActive = outsideTimeline;

          gsap.set(tlTools, { autoAlpha: range01(u, 5.2, 5.5) * tlFadeOut });
          gsap.set(timeline, { autoAlpha: u >= 11 ? 0 : 1 });
          gsap.set(scene, { visibility: u >= 6 ? 'visible' : 'hidden' });

          mosaicWordsEls.forEach((el, idx) => {
            const threshold = 8.7 + idx * (0.6 / Math.max(1, mosaicWordsEls.length));
            gsap.set(el, { visibility: u >= threshold ? 'visible' : 'hidden' });
          });

          gsap.set(mosaicBlock, { autoAlpha: u >= 8.7 ? 1 - range01(u, 9.8, 10.3) : 0 });
          if (atlasControls) gsap.set(atlasControls, { opacity: range01(u, 13.5, 13.8) });

          stage.classList.toggle('travel-active', u >= 6);
          stage.classList.toggle('is-emerging', u >= 3.4 && u < 6);
          stage.dataset.travelState = isComplete
            ? 'complete'
            : u >= 9.8
              ? 'map'
              : u >= 6
                ? 'mosaic'
                : 'constellation';
          stage.dataset.scrollProgress = String(rawProg);
          scene.inert = !isComplete;
          timeline.inert = !(u >= 3.4 && u < 6);
        };

        recalcGeometry();

        const st = ScrollTrigger.create({
          trigger: wrapper,
          start: 'top top',
          end: () => `+=${stage.offsetHeight * (14.2 + mobileHold)}`,
          onRefreshInit: recalcGeometry,
          onUpdate: (self) => applyPhase(self.progress),
          onRefresh: (self) => applyPhase(self.progress),
        });

        const onAtlasReady = () => {
          inSequence = false;
          applyPhase(lastProgress);
        };
        scene.addEventListener('atlas-ready', onAtlasReady);

        const stageRo = new ResizeObserver(() => ScrollTrigger.refresh());
        stageRo.observe(stage);
        applyPhase(st.progress);

        return () => {
          stageRo.disconnect();
          scene.removeEventListener('atlas-ready', onAtlasReady);
          st.kill();
          wrapper.style.height = origWrapperHeight;
          scene.inert = true;
          timeline.inert = false;
          stage.classList.remove('travel-active', 'is-emerging');
          delete stage.dataset.travelState;
          delete stage.dataset.scrollProgress;
          delete stage.dataset.hold;
        };
      }
    );

    return () => mm.revert();
  }, [storyCount]);

  const jumpReader = (chronoIdx: number) => {
    const spatialIdx = INVERSE_CHRONO[chronoIdx];
    const btn = timelineRef.current?.querySelector<HTMLButtonElement>(
      `.timeline-point[data-index="${spatialIdx}"] .timeline-point-button`
    );
    if (btn) inkApiRef.current?.connect(btn, spatialIdx, true);
  };

  return (
    <div className="dots-bridge" ref={wrapperRef} data-cursor="scroll">
      <div className="dots-bridge-stage" ref={stageRef}>
        {/* TIMELINE LAYER */}
        <section
          id="timeline"
          ref={timelineRef}
          className="timeline timeline--layer"
          aria-label="My timeline"
          data-cursor="draw"
          data-touch-draw={touchDraw}
          data-reveal-all={seeAll}
          onKeyDown={(e) => {
            if (e.key === 'Escape') (e.target as HTMLElement).blur();
          }}
        >
          <div className="timeline-center">
            <blockquote className="timeline-quote">
              <p className="h9" data-cms-path="about.timelineQuote">
                {about.timelineQuote}
              </p>
              <cite className="micro" data-cms-path="about.timelineAuthor">
                {about.timelineAuthor}
              </cite>
            </blockquote>
          </div>

          <canvas className="timeline-ink" ref={inkCanvasRef} aria-hidden="true" />

          <ol
            id="timeline-stories"
            className="timeline-points"
            aria-label={`${storyCount} timeline points`}
            data-cms-path="about.timelinePoints"
          >
            {TIMELINE_DESKTOP_POS.map(([px, py], spatialIdx) => {
              const chronoIdx = TIMELINE_CHRONO_MAP[spatialIdx] ?? spatialIdx;
              const mob = TIMELINE_MOBILE_POS[spatialIdx] || [50, 0];
              const pointStory = stories[chronoIdx] || '';
              const dotColor =
                spatialIdx === 15 ? 'var(--tl-c7)' : `var(--tl-c${(3 * spatialIdx) % 7})`;

              return (
                <li
                  key={spatialIdx}
                  className="timeline-point"
                  data-index={spatialIdx}
                  data-bridged={BRIDGED_SET.has(spatialIdx) ? '' : undefined}
                  data-story-open={openedSet.has(spatialIdx)}
                  style={
                    {
                      '--point-x': `${px}cqw`,
                      '--point-y': `${py}cqh`,
                      '--mobile-x': `${mob[0]}cqw`,
                      '--mobile-offset': `${mob[1]}px`,
                      '--mobile-row': mob[2] ?? Math.floor(spatialIdx / 3),
                      '--k': chronoIdx,
                    } as React.CSSProperties
                  }
                >
                  <button
                    className="timeline-point-button"
                    type="button"
                    data-cursor="draw"
                    data-cursor-tone="light"
                    aria-label={`Timeline point ${chronoIdx + 1}. Read story and connect points.`}
                    aria-describedby={`timeline-story-${spatialIdx}`}
                    aria-controls={`timeline-story-${spatialIdx}`}
                    aria-pressed={activeSpatialIdx === spatialIdx}
                    onClick={(e) =>
                      inkApiRef.current?.connect(e.currentTarget, spatialIdx, e.detail === 0)
                    }
                  >
                    <span
                      className="timeline-dot"
                      aria-hidden="true"
                      style={{ '--dot-color': dotColor } as React.CSSProperties}
                    />
                    <span className="micro timeline-number">
                      {String(chronoIdx + 1).padStart(2, '0')}
                    </span>
                  </button>
                  <p id={`timeline-story-${spatialIdx}`} className="timeline-story">
                    {pointStory}
                  </p>
                </li>
              );
            })}
          </ol>

          <div className="timeline-top-tools" role="group" aria-label="Canvas tools">
            <button
              className="tl-tool micro tap"
              type="button"
              aria-controls="timeline-stories"
              aria-expanded={seeAll}
              aria-pressed={seeAll}
              onClick={() => {
                setTouchDraw(false);
                if (
                  window.matchMedia(
                    '(max-width: 600px), (orientation: landscape) and (max-height: 520px)'
                  ).matches
                ) {
                  inkApiRef.current?.clear();
                  if (!seeAll) {
                    for (let i = 0; i < storyCount; i++) jumpReader(i);
                  }
                } else {
                  inkApiRef.current?.clear(false);
                }
                setSeeAll((v) => !v);
              }}
            >
              <span className="tl-tool-bracket" aria-hidden="true">
                [
              </span>
              <RollText text={seeAll ? 'hide' : 'see all'} />
              <span className="tl-tool-bracket" aria-hidden="true">
                ]
              </span>
            </button>

            <button
              className="tl-tool micro tap timeline-mobile-draw"
              type="button"
              aria-pressed={touchDraw}
              onClick={() => {
                inkApiRef.current?.cancel();
                setTouchDraw((v) => !v);
              }}
            >
              <span className="tl-tool-bracket" aria-hidden="true">
                [
              </span>
              <span>{touchDraw ? 'done' : 'draw'}</span>
              <span className="tl-tool-bracket" aria-hidden="true">
                ]
              </span>
            </button>

            <button
              className="tl-tool micro tap"
              type="button"
              aria-label="clean up"
              disabled={!hasDrawing && activeSpatialIdx === null && openedSet.size === 0 && !seeAll}
              onClick={() => {
                inkApiRef.current?.clear();
                setSeeAll(false);
              }}
            >
              <span className="tl-tool-bracket" aria-hidden="true">
                [
              </span>
              <RollText text="clean up" />
              <span className="tl-tool-bracket" aria-hidden="true">
                ]
              </span>
            </button>
          </div>

          <div className="timeline-reader" aria-live="polite">
            <div className="timeline-reader-head">
              <p className="micro timeline-reader-num">
                {activeChronoIdx === null
                  ? 'tap a dot and connect'
                  : `${String(activeChronoIdx + 1).padStart(2, '0')} / ${storyCount}`}
              </p>
              <div className="timeline-reader-steps">
                <button
                  className="micro"
                  type="button"
                  aria-label="previous story"
                  disabled={activeChronoIdx === null || activeChronoIdx === 0}
                  onClick={() => activeChronoIdx !== null && jumpReader(activeChronoIdx - 1)}
                >
                  ←
                </button>
                <button
                  className="micro"
                  type="button"
                  aria-label={
                    activeChronoIdx === null ? 'start from the first story' : 'next story'
                  }
                  disabled={activeChronoIdx === storyCount - 1}
                  onClick={() =>
                    jumpReader(activeChronoIdx === null ? 0 : activeChronoIdx + 1)
                  }
                >
                  →
                </button>
              </div>
            </div>
            <p className="timeline-reader-story">
              {activeChronoIdx === null ? '' : stories[activeChronoIdx]}
            </p>
          </div>

          <div className="timeline-controls">
            <div className="timeline-tools">
              <button
                className="micro timeline-touch-toggle"
                type="button"
                aria-pressed={touchDraw}
                onClick={() => {
                  inkApiRef.current?.cancel();
                  setTouchDraw((v) => !v);
                }}
              >
                {touchDraw ? 'done' : 'draw'}
              </button>
            </div>
          </div>
        </section>

        {/* CONSTELLATION LAYER */}
        <div className="constellation-block constellation-block--layer" ref={constellationRef}>
          <section
            className="constellation-stage constellation-stage--layer"
            aria-label={about.constellationText}
          >
            <h2 className="sr-only">{about.constellationText}</h2>
            <div className="constellation-line" aria-hidden="true">
              <div className="constellation-art">
                <div className="cw-row">
                  {constellationWords.slice(0, 3).map((word, wIdx) => {
                    const isRed = word.toLowerCase().includes('constellation');
                    return (
                      <span
                        className={`cw${isRed ? ' cw--red' : ''}`}
                        style={{ '--wi': wIdx } as React.CSSProperties}
                        key={`c-top-${wIdx}`}
                      >
                        <span className="cw-word">
                          <span className="cw-ink">{word}</span>
                        </span>
                        {isRed &&
                          CONSTELLATION_DOT_ANCHORS.map((anchor, dIdx) => (
                            <span
                              key={dIdx}
                              className="cn-dot"
                              data-fly={dIdx}
                              style={
                                {
                                  '--dx': anchor.x * (131 / 142),
                                  '--dy': anchor.y * (131 / 142),
                                  '--dc': `var(--cn-d${anchor.k})`,
                                  '--di': dIdx,
                                } as React.CSSProperties
                              }
                            >
                              <span className="cn-particle" />
                            </span>
                          ))}
                      </span>
                    );
                  })}
                </div>

                <div className="cw-row">
                  {constellationWords.slice(3).map((word, wIdx) => (
                    <span
                      className="cw"
                      style={{ '--wi': 3 + wIdx } as React.CSSProperties}
                      key={`c-bot-${wIdx}`}
                    >
                      <span className="cw-word">
                        <span className="cw-ink">{word}</span>
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* TRAVEL SCENE (WORLD ATLAS + MOSAIC) */}
        <div className="travel-scene" data-cursor="scroll">
          <WorldAtlasCanvas embedded transition engineRef={atlasRef} />

          <div className="mosaic-block mosaic-block--layer">
            <section className="mosaic-stage" aria-label={about.mosaicText}>
              <h2 className="sr-only">{about.mosaicText}</h2>
              {coastSvgPath && (
                <svg
                  className="mosaic-map"
                  viewBox="560 40 880 660"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <path d={coastSvgPath} />
                </svg>
              )}
              <div className="mosaic-line" aria-hidden="true">
                <div className="mosaic-art" data-cms-path="about.mosaicText">
                  <div className="mo-row">
                    {mosaicWords.map((word, idx) => (
                      <span
                        key={idx}
                        className={`mo-word${word.toLowerCase().includes('mosaic') ? ' mo--red' : ''}`}
                        style={{ '--wi': idx } as React.CSSProperties}
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
