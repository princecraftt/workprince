import React, { useEffect, useRef, useState } from 'react';
import { ATLAS_PLACES, CONTINENT_LABELS, AtlasPlace } from '../../data/aboutMedia';

interface RawFeature {
  id: string;
  name: string;
  box: [number, number, number, number];
  center: [number, number];
  d: string;
}

interface ParsedSegment {
  path: Path2D;
  length: number;
}

interface ParsedFeature extends RawFeature {
  path: Path2D;
  segments: ParsedSegment[];
  length: number;
  pen?: Path2D;
  penBucket?: number;
}

export interface AtlasSequenceState {
  zoom: number;
  draw: number;
  pins: number;
}

export interface AtlasEngineHandle {
  sequenceTransform: () => { scale: number; x: number; y: number };
  isReady: () => boolean;
  setSequence: (seq: AtlasSequenceState | null) => void;
  setVisible: (vis: boolean) => void;
  zoomBy: (factor: number) => void;
  reset: () => void;
}

interface WorldAtlasCanvasProps {
  embedded?: boolean;
  transition?: boolean;
  engineRef?: React.MutableRefObject<AtlasEngineHandle | null>;
}

const projectCoord = (lon: number, lat: number): [number, number] => [
  (lon + 180) * 4,
  (90 - lat) * 4,
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const boxesOverlap = (a: [number, number, number, number], b: [number, number, number, number]) =>
  a[2] >= b[0] && a[0] <= b[2] && a[3] >= b[1] && a[1] <= b[3];

function computeSubpathLength(subpath: string): number {
  let len = 0;
  let prevX = 0;
  let prevY = 0;
  let hasPrev = false;
  const tokens = subpath.matchAll(/([ML])(-?[\d.]+),(-?[\d.]+)/g);
  for (const m of tokens) {
    const x = Number(m[2]);
    const y = Number(m[3]);
    if (m[1] === 'L' && hasPrev) {
      len += Math.hypot(x - prevX, y - prevY);
    }
    prevX = x;
    prevY = y;
    hasPrev = true;
  }
  return Math.max(len, 0.5);
}

function parseFeatures(raw: RawFeature[]): ParsedFeature[] {
  return raw.map((item) => {
    const chunks = item.d.match(/M[^M]+/g) || [];
    const segments = chunks.map((chunk) => ({
      path: new Path2D(chunk),
      length: computeSubpathLength(chunk),
    }));
    const totalLen = Math.max(
      segments.reduce((acc, s) => acc + s.length, 0),
      1
    );
    return {
      ...item,
      path: new Path2D(item.d),
      segments,
      length: totalLen,
    };
  });
}

function getAtlasBaseUrl(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export const WorldAtlasCanvas: React.FC<WorldAtlasCanvasProps> = ({
  embedded = true,
  transition = true,
  engineRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<AtlasEngineHandle | null>(null);
  const [zoomValue, setZoomValue] = useState(1);
  const [status, setStatus] = useState<'loading' | 'ready'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initEngine = () => {
      if (instanceRef.current) return;

      const places = ATLAS_PLACES;
      let seq: AtlasSequenceState | null = transition ? { zoom: 0, draw: 0, pins: 0 } : null;
      let isDataReady = false;
      const pinOrderMap = new Map(
        [...places].sort((a, b) => a.point[0] - b.point[0]).map((p, idx) => [p, idx])
      );

      const ctx = canvas.getContext('2d');
      const cacheCanvas = document.createElement('canvas');
      const cacheCtx = cacheCanvas.getContext('2d');
      if (!ctx || !cacheCtx) return;

      const controller = new AbortController();
      const { signal } = controller;

      const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');

      const randRange = (min: number, max: number) => min + Math.random() * (max - min);
      const animStateMap = new Map(
        places.map((pl) => [
          pl,
          {
            time: randRange(0, 30000),
            period: randRange(2800, 6500),
            height: randRange(4, 8),
            sway: randRange(2, 5),
            driftPeriod: randRange(4300, 9700),
            glowPeriod: randRange(2900, 8100),
            wanderPeriod: randRange(8000, 15000),
            phase: randRange(0, Math.PI * 2),
            glowPhase: randRange(0, Math.PI * 2),
          },
        ])
      );

      let needsRedraw = true;
      let lastPinTime = 0;
      let lastReportedZoom: number | null = null;
      let visible = true;
      let destroyed = false;
      let viewW = 1;
      let viewH = 1;
      let baseScale = 1;
      let dpr = 1;
      let rafId = 0;

      const view = { x: 720, y: 342, z: 1 };
      let tween: {
        from: { x: number; y: number; z: number };
        to: { x: number; y: number; z: number };
        start: number;
        duration: number;
      } | null = null;

      let drawStartMs = -1;
      let lastFrameMs = 0;
      let selectedPlace: AtlasPlace | null = null;
      let hoveredPlace: AtlasPlace | null = null;
      let screenPins: Array<{ place: AtlasPlace; x: number; y: number }> = [];
      let detailFeatures: ParsedFeature[] = [];
      let introProgress = 1;

      const layers: ParsedFeature[][] = [];
      const loadedLayers = new Set<number>();
      const activePointers = new Map<number, [number, number]>();
      let pointerDownPt: [number, number] | null = null;
      let hasDragged = false;

      const toScreen = ([gx, gy]: [number, number]): [number, number] => [
        (gx - view.x) * (baseScale * view.z) + viewW / 2,
        (gy - view.y) * (baseScale * view.z) + viewH / 2,
      ];

      const toMap = (sx: number, sy: number): [number, number] => [
        (sx - viewW / 2) / (baseScale * view.z) + view.x,
        (sy - viewH / 2) / (baseScale * view.z) + view.y,
      ];

      const eventCoords = (e: { clientX: number; clientY: number }): [number, number] => {
        const rect = canvas.getBoundingClientRect();
        return [e.clientX - rect.left, e.clientY - rect.top];
      };

      const requestRender = () => {
        needsRedraw = true;
        if (!destroyed && visible && !rafId) {
          rafId = requestAnimationFrame(renderLoop);
        }
      };

      const clampCamera = () => {
        const halfW = viewW / (baseScale * view.z) / 2;
        const halfH = viewH / (baseScale * view.z) / 2;
        view.x = halfW > 740 ? 720 : clamp(view.x, halfW - 20, 1460 - halfW);
        view.y = halfH > 380 ? 342 : clamp(view.y, halfH - 20, 740 - halfH);
      };

      const computeFocusZoom = () =>
        clamp(
          Math.min(
            Math.sqrt((viewW * viewH * 0.4) / 13421.178009),
            (0.9 * viewW) / 116.713,
            (0.9 * viewH) / 114.993
          ) / baseScale,
          1,
          600
        );

      const applySequenceCamera = () => {
        if (!seq) return;
        const focusZ = computeFocusZoom();
        const zm = seq.zoom;
        view.x = 720 + (1051.016 - 720) * zm;
        view.y = 342 + (275.51 - 342) * zm;
        view.z = Math.exp(Math.log(focusZ) * zm);
        drawStartMs = -1;
        tween = null;
        requestRender();
      };

      const loadWorldLayer = async (lod: number) => {
        if (loadedLayers.has(lod)) return;
        loadedLayers.add(lod);
        try {
          const res = await fetch(`${getAtlasBaseUrl()}atlas/world-${lod}.json`, { signal });
          if (!res.ok) throw new Error('Map geometry unavailable');
          const data: RawFeature[] = await res.json();
          if (destroyed) return;
          layers[lod] = parseFeatures(data);
          requestRender();
          if (lod === 0) {
            isDataReady = true;
            drawStartMs = seq ? -1 : performance.now();
            setStatus('ready');
            canvas.dispatchEvent(new Event('atlas-ready', { bubbles: true }));
          }
        } catch (err) {
          loadedLayers.delete(lod);
          if ((err as Error).name !== 'AbortError' && lod === 0) {
            setErrorMsg('Map unavailable');
          }
        }
      };

      const loadDetailLayer = async () => {
        try {
          const res = await fetch(`${getAtlasBaseUrl()}atlas/detail.json`, { signal });
          if (!res.ok) return;
          const data: { states: RawFeature[] } = await res.json();
          if (destroyed) return;
          detailFeatures = parseFeatures(data.states);
          requestRender();
        } catch {
          // Non-critical secondary detail borders
        }
      };

      const drawMapLabel = (
        text: string,
        x: number,
        y: number,
        size: number,
        color = '#707070',
        rotation = 0
      ) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.font = `${size}px "Geist Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;
        ctx.fillText(text.toUpperCase(), 0, 0);
        ctx.restore();
      };

      const drawGraticule = (bounds: [number, number, number, number]) => {
        const s = baseScale * view.z;
        const step = 4 * ([0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30].find((v) => 4 * v * s >= 85) ?? 30);
        const minX = Math.max(0, bounds[0]);
        const minY = Math.max(0, bounds[1]);
        const maxX = Math.min(1440, bounds[2]);
        const maxY = Math.min(720, bounds[3]);

        ctx.save();
        ctx.strokeStyle = 'rgba(100, 110, 120, 0.12)';
        ctx.lineWidth = 0.65 / s;
        ctx.beginPath();
        for (let gx = Math.ceil(minX / step) * step; gx <= maxX; gx += step) {
          ctx.moveTo(gx, minY);
          ctx.lineTo(gx, maxY);
        }
        for (let gy = Math.ceil(minY / step) * step; gy <= maxY; gy += step) {
          ctx.moveTo(minX, gy);
          ctx.lineTo(maxX, gy);
        }
        ctx.stroke();
        ctx.restore();
      };

      const renderLoop = (now: number) => {
        rafId = 0;
        if (destroyed || !visible) return;

        if (tween) {
          needsRedraw = true;
          const t = clamp((now - tween.start) / tween.duration, 0, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          view.x = tween.from.x + (tween.to.x - tween.from.x) * eased;
          view.y = tween.from.y + (tween.to.y - tween.from.y) * eased;
          view.z = Math.exp(
            Math.log(tween.from.z) + (Math.log(tween.to.z) - Math.log(tween.from.z)) * eased
          );
          if (t === 1) tween = null;
          clampCamera();
        }

        if (now - lastFrameMs < 32 && drawStartMs >= 0 && !tween) {
          requestRender();
          return;
        }
        lastFrameMs = now;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, viewW, viewH);

        if (needsRedraw || tween || drawStartMs >= 0) {
          const worldScale = baseScale * view.z;
          ctx.translate(viewW / 2 - view.x * worldScale, viewH / 2 - view.y * worldScale);
          ctx.scale(worldScale, worldScale);

          const viewBounds: [number, number, number, number] = [
            ...toMap(0, 0),
            ...toMap(viewW, viewH),
          ];

          if (!seq || seq.zoom > 0.75) {
            ctx.save();
            ctx.globalAlpha = seq ? clamp((seq.zoom - 0.75) / 0.25, 0, 1) : 1;
            drawGraticule(viewBounds);
            ctx.restore();
          }

          const lod = view.z > 12 ? 2 : view.z > 2.5 ? 1 : 0;
          if (lod > 0 && !layers[lod]) {
            loadWorldLayer(lod);
          }

          const activeFeatures = layers[lod] ?? layers[1] ?? layers[0] ?? [];
          const drawProgress = seq
            ? seq.draw
            : reducedMq.matches || drawStartMs < 0
              ? 1
              : clamp((now - drawStartMs) / 2300, 0, 1);

          if (drawProgress > 0) {
            const penBucket = Math.round(2 * Math.log2(worldScale));
            for (const feat of activeFeatures) {
              if (!boxesOverlap(feat.box, viewBounds)) continue;
              const isCoast = feat.id === 'coast';
              if (!isCoast && view.z < 3) continue;

              if (feat.penBucket !== penBucket) {
                const divisor = Math.pow(2, penBucket / 2);
                let ptIdx = 0;
                feat.pen = new Path2D(
                  feat.d.replace(
                    /([ML])(-?[\d.]+),(-?[\d.]+)/g,
                    (_match, cmd, rawX, rawY) => {
                      const k = 1.618 * ptIdx++;
                      const dx = ((Math.sin(1.9 * k) + Math.sin(0.31 * k)) * 0.24) / divisor;
                      const dy = ((Math.cos(1.3 * k) + Math.sin(0.47 * k)) * 0.24) / divisor;
                      return `${cmd}${(Number(rawX) + dx).toFixed(4)},${(Number(rawY) + dy).toFixed(4)}`;
                    }
                  )
                );
                feat.penBucket = penBucket;
              }

              ctx.save();
              ctx.globalAlpha = seq && seq.zoom < 1 ? 0.28 + 0.72 * seq.zoom : 1;
              ctx.strokeStyle = isCoast ? '#303030' : '#b7b7b7';
              ctx.lineWidth = (isCoast ? 1.15 : 0.65) / worldScale;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';

              if (drawProgress < 1) {
                let remaining = drawProgress * feat.length;
                for (const seg of feat.segments) {
                  if (remaining <= 0) break;
                  ctx.setLineDash(remaining < seg.length ? [remaining, seg.length] : []);
                  ctx.stroke(seg.path);
                  remaining -= seg.length;
                }
                ctx.restore();
                continue;
              }

              if (feat.pen) {
                ctx.stroke(feat.pen);
                if (isCoast) {
                  ctx.translate(0.55 / worldScale, 0.35 / worldScale);
                  ctx.globalAlpha = 0.22;
                  ctx.lineWidth = 0.55 / worldScale;
                  ctx.stroke(feat.pen);
                }
              }
              ctx.restore();
            }
          }

          if (view.z > 7 && (!seq || seq.draw === 1)) {
            ctx.save();
            ctx.globalAlpha = clamp((view.z - 7) / 5, 0, 0.7);
            ctx.strokeStyle = '#aaaaaa';
            ctx.lineWidth = 0.8 / worldScale;
            ctx.setLineDash([3 / worldScale, 3 / worldScale]);
            for (const st of detailFeatures) {
              if (boxesOverlap(st.box, viewBounds)) {
                ctx.stroke(st.path);
              }
            }
            ctx.restore();
          }

          if (!seq || seq.zoom === 1) {
            if (view.z < 3.2 && 18 * baseScale * Math.sqrt(view.z) >= 12) {
              ctx.globalAlpha = 1;
              for (const [label, lon, lat] of CONTINENT_LABELS) {
                const [cx, cy] = projectCoord(lon, lat);
                drawMapLabel(label, cx, cy, 18 / Math.sqrt(view.z), '#707070', -0.055);
              }
            }
            if (view.z >= 3) {
              const placedLabels: Array<{ x: number; y: number; w: number }> = [];
              const labelSource = (view.z > 12 ? detailFeatures : layers[layers[1] ? 1 : 0] ?? []).filter(
                (f) => f.id !== 'coast' && f.name
              );
              ctx.save();
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              const labelPx = view.z > 12 ? 13 : 17;
              for (const feat of labelSource) {
                const [sx, sy] = toScreen(feat.center);
                if (sx < 50 || sx > viewW - 50 || sy < 45 || sy > viewH - 60) continue;
                ctx.font = `${labelPx}px "Geist Mono", monospace`;
                const upper = feat.name.toUpperCase();
                const textW = ctx.measureText(upper).width;
                const collides = placedLabels.some(
                  (pLabel) =>
                    Math.abs(sx - pLabel.x) < (textW + pLabel.w) / 2 + 12 &&
                    Math.abs(sy - pLabel.y) < 30
                );
                if (!collides) {
                  placedLabels.push({ x: sx, y: sy, w: textW });
                  ctx.globalAlpha = 1;
                  drawMapLabel(upper, sx, sy, labelPx, '#707070', -0.035);
                }
              }
              ctx.restore();
            }
          }

          cacheCtx.clearRect(0, 0, cacheCanvas.width, cacheCanvas.height);
          cacheCtx.drawImage(canvas, 0, 0);
          needsRedraw = false;
        } else {
          ctx.drawImage(cacheCanvas, 0, 0, viewW, viewH);
        }

        // Draw dynamic red visited pins + glowing pulse
        const dt = lastPinTime ? Math.min(now - lastPinTime, 50) : 0;
        lastPinTime = now;
        screenPins = [];

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const labelRects: Array<{ x: number; y: number; w: number }> = [];
        const zoomFactor = clamp((view.z - 1) / 5, 0, 1);
        const smoothZoom = zoomFactor * zoomFactor * (3 - 2 * zoomFactor);
        const driftScale = 0.06 + 0.94 * smoothZoom;
        const baseDotRadius = clamp(1.3 * baseScale, 0.75, 1.3);

        for (const place of places) {
          const pinAlpha = seq
            ? clamp(
                (1.2 * seq.pins - (pinOrderMap.get(place) ?? 0) / Math.max(1, places.length - 1)) /
                  0.2,
                0,
                1
              )
            : 1;
          if (!pinAlpha) continue;

          const anim = animStateMap.get(place)!;
          if (!reducedMq.matches && hoveredPlace?.name !== place.name) {
            anim.time += dt;
          }

          const cycle = ((anim.time % anim.period) / anim.period) * Math.PI * 2;
          const wander = (anim.time / anim.wanderPeriod) * Math.PI * 2 + anim.phase;
          const lift = reducedMq.matches
            ? 0
            : anim.height * (1 - Math.cos(cycle + 0.3 * Math.sin(wander))) * (0.85 + 0.15 * Math.sin(wander));
          const lateral = reducedMq.matches
            ? 0
            : anim.sway *
              (0.75 * Math.sin((anim.time / anim.driftPeriod) * Math.PI * 2 + anim.phase) +
                0.25 * Math.sin(wander));
          const glowPhase = reducedMq.matches
            ? 0
            : ((1 +
                Math.sin(
                  (anim.time / anim.glowPeriod) * Math.PI * 2 +
                    anim.glowPhase +
                    0.4 * Math.sin(wander)
                )) /
                2) **
              2;

          const [px, py] = toScreen(place.point);
          const pinX = px + lateral * driftScale;
          const pinY = py - lift * driftScale;
          if (pinX < -20 || pinX > viewW + 20 || pinY < -20 || pinY > viewH + 20) continue;

          screenPins.push({ place, x: pinX, y: pinY });
          const isFocus =
            selectedPlace?.name === place.name || hoveredPlace?.name === place.name;
          const dotRadius = isFocus
            ? 2.5 + 3 * smoothZoom
            : baseDotRadius + ((view.z > 10 ? 3.8 : 3) - baseDotRadius) * smoothZoom;

          if (!seq && !reducedMq.matches && smoothZoom > 0) {
            const auraR = dotRadius + (5 + 5 * glowPhase) * smoothZoom;
            const grad = ctx.createRadialGradient(pinX, pinY, 0, pinX, pinY, auraR);
            grad.addColorStop(0, `rgba(240, 65, 36, ${(0.16 + 0.24 * glowPhase) * smoothZoom})`);
            grad.addColorStop(0.35, `rgba(240, 65, 36, ${(0.06 + 0.13 * glowPhase) * smoothZoom})`);
            grad.addColorStop(1, 'rgba(240, 65, 36, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pinX, pinY, auraR, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.globalAlpha =
            pinAlpha *
            (reducedMq.matches || isFocus
              ? 1
              : 0.8 - 0.2 * smoothZoom + glowPhase * (0.15 + 0.25 * smoothZoom));
          ctx.beginPath();
          ctx.arc(pinX, pinY, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = '#d52b2b';
          ctx.fill();
          ctx.globalAlpha = 1;

          if (reducedMq.matches) {
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
          }

          if (view.z > 16 || isFocus) {
            ctx.font = '16px "Geist Mono", monospace';
            const upperName = place.name.toUpperCase();
            const labelW = ctx.measureText(upperName).width + 12;
            const rect = { x: pinX + 9, y: pinY - 18, w: labelW };
            const hitsExisting =
              !isFocus &&
              labelRects.some(
                (r) => rect.x < r.x + r.w && rect.x + labelW > r.x && Math.abs(rect.y - r.y) < 21
              );
            if (!hitsExisting) {
              labelRects.push(rect);
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 3.5;
              ctx.lineJoin = 'round';
              ctx.strokeText(upperName, pinX + 10, pinY - 10);
              ctx.fillStyle = '#333333';
              ctx.fillText(upperName, pinX + 10, pinY - 10);
            }
          }
        }
        ctx.restore();

        if (lastReportedZoom !== view.z) {
          setZoomValue(view.z);
          lastReportedZoom = view.z;
        }

        introProgress = drawStartMs < 0 ? 1 : clamp((now - drawStartMs) / 2900, 0, 1);
        if (introProgress >= 1) drawStartMs = -1;

        if (introProgress < 1 || tween || (!reducedMq.matches && !document.hidden)) {
          rafId = requestAnimationFrame(renderLoop);
        }
      };

      const onResize = () => {
        const prevBase = baseScale;
        const rect = canvas.getBoundingClientRect();
        viewW = Math.max(1, rect.width);
        viewH = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(viewW * dpr);
        canvas.height = Math.round(viewH * dpr);
        cacheCanvas.width = canvas.width;
        cacheCanvas.height = canvas.height;
        baseScale =
          embedded && viewW <= 600 && viewH > viewW
            ? viewH / 740
            : Math.min(viewW / 1500, viewH / 810);

        if (!prevBase) {
          view.x = 1051.016;
          view.y = 275.51;
          view.z = computeFocusZoom();
        }
        if (seq) {
          applySequenceCamera();
        } else {
          clampCamera();
          requestRender();
        }
      };

      const animateTo = (x: number, y: number, z: number, animate = true) => {
        const target = { x, y, z: clamp(z, 1, 600) };
        if (reducedMq.matches || !animate) {
          view.x = target.x;
          view.y = target.y;
          view.z = target.z;
          tween = null;
          clampCamera();
        } else {
          tween = {
            from: { ...view },
            to: target,
            start: performance.now(),
            duration: 700,
          };
        }
        requestRender();
      };

      const zoomAtPoint = (factor: number, sx = viewW / 2, sy = viewH / 2) => {
        tween = null;
        const mapAnchor = toMap(sx, sy);
        view.z = clamp(view.z * factor, 1, 600);
        view.x = mapAnchor[0] - (sx - viewW / 2) / (baseScale * view.z);
        view.y = mapAnchor[1] - (sy - viewH / 2) / (baseScale * view.z);
        clampCamera();
        requestRender();
      };

      const findPinNear = (sx: number, sy: number): AtlasPlace | null => {
        let bestDist = 18;
        let best: AtlasPlace | null = null;
        for (const pItem of screenPins) {
          const dist = Math.hypot(pItem.x - sx, pItem.y - sy);
          if (dist < bestDist) {
            bestDist = dist;
            best = pItem.place;
          }
        }
        return best;
      };

      const endPointer = (e: PointerEvent) => {
        if (!activePointers.has(e.pointerId)) return;
        if (!hasDragged && e.type === 'pointerup') {
          const [sx, sy] = eventCoords(e);
          const hit = findPinNear(sx, sy);
          if (hit) {
            selectedPlace = hit;
            if (view.z < 18) {
              animateTo(hit.point[0], hit.point[1], 32);
            }
            requestRender();
          }
        }
        activePointers.delete(e.pointerId);
        canvas.style.cursor = 'grab';
      };

      canvas.addEventListener(
        'wheel',
        (e) => {
          if (!embedded || e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = clamp(e.deltaY * (e.deltaMode === 1 ? 16 : 1), -120, 120);
            zoomAtPoint(Math.exp(-0.005 * delta), ...eventCoords(e));
          }
        },
        { signal, passive: false }
      );

      canvas.addEventListener(
        'pointerdown',
        (e) => {
          if (e.button !== 0) return;
          tween = null;
          canvas.setPointerCapture(e.pointerId);
          const pt = eventCoords(e);
          activePointers.set(e.pointerId, pt);
          pointerDownPt = pt;
          hasDragged = false;
          canvas.style.cursor = 'grabbing';
        },
        { signal }
      );

      canvas.addEventListener(
        'pointermove',
        (e) => {
          const pt = eventCoords(e);
          const prev = activePointers.get(e.pointerId);
          if (!prev) {
            const hit = finePointerMq.matches ? findPinNear(pt[0], pt[1]) : null;
            if (hit?.name !== hoveredPlace?.name) {
              hoveredPlace = hit;
              canvas.style.cursor = hit ? 'pointer' : 'grab';
              if (embedded) canvas.dataset.cursor = hit ? 'hover' : 'scroll';
              requestRender();
            }
            return;
          }

          if (pointerDownPt && Math.hypot(pt[0] - pointerDownPt[0], pt[1] - pointerDownPt[1]) > 5) {
            hasDragged = true;
          }

          if (activePointers.size === 2) {
            const other = [...activePointers.entries()].find(([id]) => id !== e.pointerId)?.[1];
            if (other) {
              const midPrev: [number, number] = [(prev[0] + other[0]) / 2, (prev[1] + other[1]) / 2];
              const midCur: [number, number] = [(pt[0] + other[0]) / 2, (pt[1] + other[1]) / 2];
              const distPrev = Math.hypot(prev[0] - other[0], prev[1] - other[1]);
              if (distPrev > 1) {
                zoomAtPoint(Math.hypot(pt[0] - other[0], pt[1] - other[1]) / distPrev, midPrev[0], midPrev[1]);
              }
              view.x -= (midCur[0] - midPrev[0]) / (baseScale * view.z);
              view.y -= (midCur[1] - midPrev[1]) / (baseScale * view.z);
              hasDragged = true;
            }
          } else {
            view.x -= (pt[0] - prev[0]) / (baseScale * view.z);
            if (!(embedded && e.pointerType === 'touch')) {
              view.y -= (pt[1] - prev[1]) / (baseScale * view.z);
            }
          }

          activePointers.set(e.pointerId, pt);
          clampCamera();
          requestRender();
        },
        { signal }
      );

      canvas.addEventListener('pointerup', endPointer, { signal });
      canvas.addEventListener('pointercancel', endPointer, { signal });
      canvas.addEventListener(
        'lostpointercapture',
        (e) => activePointers.delete(e.pointerId),
        { signal }
      );
      canvas.addEventListener(
        'pointerleave',
        () => {
          hoveredPlace = null;
          if (embedded) canvas.dataset.cursor = 'scroll';
          requestRender();
        },
        { signal }
      );

      if (embedded) canvas.dataset.cursor = 'scroll';

      canvas.addEventListener(
        'dblclick',
        (e) => zoomAtPoint(2, ...eventCoords(e)),
        { signal }
      );

      canvas.addEventListener(
        'keydown',
        (e) => {
          if (
            ['+', '=', '-', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'Escape'].includes(
              e.key
            )
          ) {
            e.preventDefault();
            tween = null;
          }
          if (e.key === '+' || e.key === '=') zoomAtPoint(1.5);
          if (e.key === '-') zoomAtPoint(1 / 1.5);
          if (e.key === 'ArrowLeft') view.x -= 65 / (baseScale * view.z);
          if (e.key === 'ArrowRight') view.x += 65 / (baseScale * view.z);
          if (e.key === 'ArrowUp') view.y -= 65 / (baseScale * view.z);
          if (e.key === 'ArrowDown') view.y += 65 / (baseScale * view.z);
          if (e.key === 'Home') animateTo(720, 342, 1, false);
          if (e.key === 'Escape') selectedPlace = null;
          clampCamera();
          requestRender();
        },
        { signal }
      );

      reducedMq.addEventListener('change', requestRender, { signal });
      document.addEventListener(
        'visibilitychange',
        () => {
          lastPinTime = 0;
          requestRender();
        },
        { signal }
      );

      const resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(canvas);
      onResize();
      loadWorldLayer(0);
      loadDetailLayer();
      document.fonts?.ready.then(() => {
        if (!destroyed) requestRender();
      });

      const handle: AtlasEngineHandle = {
        sequenceTransform: () => ({
          scale: view.z,
          x: (720 - view.x) * (baseScale * view.z),
          y: (342 - view.y) * (baseScale * view.z),
        }),
        isReady: () => isDataReady,
        setSequence: (nextSeq) => {
          seq = nextSeq;
          if (nextSeq) {
            applySequenceCamera();
          } else {
            requestRender();
          }
        },
        setVisible: (vis) => {
          lastPinTime = 0;
          visible = vis;
          if (vis) {
            requestRender();
          } else {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        zoomBy: (factor) => zoomAtPoint(factor),
        reset: () => {
          selectedPlace = null;
          animateTo(720, 342, 1);
        },
      };

      instanceRef.current = handle;
      if (engineRef) engineRef.current = handle;

      (canvas as HTMLCanvasElement & { __atlasCleanup?: () => void }).__atlasCleanup = () => {
        destroyed = true;
        controller.abort();
        resizeObs.disconnect();
        cancelAnimationFrame(rafId);
      };
    };

    let io: IntersectionObserver | null = null;
    if (embedded) {
      io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) initEngine();
        instanceRef.current?.setVisible(entry.isIntersecting);
      });
      io.observe(canvas);
    } else {
      initEngine();
    }

    return () => {
      io?.disconnect();
      const cleanup = (canvas as HTMLCanvasElement & { __atlasCleanup?: () => void }).__atlasCleanup;
      cleanup?.();
      instanceRef.current = null;
      if (engineRef) engineRef.current = null;
    };
  }, [retryCount, embedded, transition, engineRef]);

  const isReady = status === 'ready';

  return (
    <section
      id={embedded ? 'map' : undefined}
      className={`atlas-page ${embedded ? 'atlas-embedded' : 'atlas-standalone'}`}
      aria-label="World atlas"
    >
      <canvas
        ref={canvasRef}
        className="atlas-canvas"
        tabIndex={0}
        role="img"
        aria-label={
          embedded
            ? 'Interactive world map with red dots marking visited places. Drag with a mouse or swipe sideways to pan; pinch to zoom. Scroll or swipe vertically to continue the page. Use plus and minus to zoom, arrow keys to pan, Home to reset.'
            : 'Interactive world map with red dots marking visited places. Drag to pan, scroll or pinch to zoom. Use plus and minus to zoom, arrow keys to pan, Home to reset.'
        }
      />

      <div className="atlas-controls" role="group" aria-label="Map controls">
        <button
          type="button"
          aria-label="Zoom in"
          disabled={!isReady || zoomValue >= 599}
          onClick={() => instanceRef.current?.zoomBy(1.7)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 4v16M4 12h16" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          disabled={!isReady || zoomValue <= 1.01}
          onClick={() => instanceRef.current?.zoomBy(1 / 1.7)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 12h16" />
          </svg>
        </button>
        <button
          type="button"
          className="atlas-reset"
          aria-label="Reset to world view"
          disabled={!isReady}
          onClick={() => instanceRef.current?.reset()}
        >
          world
        </button>
      </div>

      {errorMsg && (
        <div className="atlas-loading" role="alert">
          <p>the map couldn’t load.</p>
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setStatus('loading');
              setRetryCount((n) => n + 1);
            }}
          >
            try again
          </button>
        </div>
      )}
    </section>
  );
};
