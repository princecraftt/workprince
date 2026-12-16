import React, { useEffect, useRef, useState } from 'react';

const TRAIL_COUNT = 6;

export const CustomCursor: React.FC = () => {
  const tcRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const verbRef = useRef<HTMLDivElement>(null);
  const [verb, setVerb] = useState<string>('');
  const [isHover, setIsHover] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine) return;

    document.documentElement.classList.add('has-tc');

    const target = { x: -200, y: -200 };
    const points = Array.from({ length: TRAIL_COUNT + 1 }, () => ({ x: -200, y: -200 }));
    let rafId = 0;
    let hasMoved = false;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!hasMoved) {
        hasMoved = true;
        for (const pt of points) {
          pt.x = e.clientX;
          pt.y = e.clientY;
        }
        setReady(true);
      }

      const el = e.target as HTMLElement | null;
      const cursorCarrier = el?.closest<HTMLElement>('[data-cursor]');
      const interactive = el?.closest('a, button, [role="button"], input, textarea');
      setVerb(cursorCarrier?.dataset.cursor ?? '');
      setIsHover(Boolean(interactive || cursorCarrier));
    };

    const onLeave = () => {
      setReady(false);
      setVerb('');
    };

    const animate = () => {
      const ease = reduced ? 1 : 0.34;
      points[0].x += (target.x - points[0].x) * ease;
      points[0].y += (target.y - points[0].y) * ease;

      for (let i = 1; i < points.length; i += 1) {
        const follow = reduced ? 1 : 0.42;
        points[i].x += (points[i - 1].x - points[i].x) * follow;
        points[i].y += (points[i - 1].y - points[i].y) * follow;
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${points[0].x - 7}px, ${points[0].y - 7}px, 0)`;
      }

      if (verbRef.current) {
        const vw = verbRef.current.offsetWidth || 72;
        const flipLeft = points[0].x + 16 + vw > window.innerWidth - 8;
        const vx = flipLeft ? points[0].x - vw - 14 : points[0].x + 16;
        const vy = Math.min(window.innerHeight - 36, points[0].y + 14);
        verbRef.current.style.transform = `translate3d(${vx}px, ${vy}px, 0)`;
      }

      for (let i = 0; i < TRAIL_COUNT; i += 1) {
        const node = trailRefs.current[i];
        if (!node) continue;
        const size = Math.max(4.5, 12 - i * 1.4);
        node.style.width = `${size}px`;
        node.style.height = `${size}px`;
        node.style.opacity = `${Math.max(0.12, 0.55 - i * 0.08)}`;
        node.style.transform = `translate3d(${points[i + 1].x - size / 2}px, ${points[i + 1].y - size / 2}px, 0)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove('has-tc');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={tcRef} className={`tc${ready ? ' is-ready' : ''}`} aria-hidden="true">
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          className="tc-trail__dot"
        />
      ))}
      <div ref={dotRef} className={`tc-ball__dot${isHover ? ' is-hover' : ''}`} />
      <div ref={verbRef} className={`tc-verb${verb ? ' visible' : ''}`} data-verb={verb}>
        {verb}
      </div>
    </div>
  );
};
