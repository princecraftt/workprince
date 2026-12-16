import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCms } from '../../context/CmsContext';

gsap.registerPlugin(ScrollTrigger);

const CIPHER_GLYPHS = '0123456789#%&*/+=<>?!@$';

function findQuoteAtPoint(container: HTMLElement, x: number, y: number): number {
  const styles = getComputedStyle(container);
  const fs = parseFloat(styles.fontSize);
  const lh = parseFloat(styles.lineHeight) || fs;
  let bestIdx = -1;
  let bestDist = lh / 2;

  container.querySelectorAll('.prose-q').forEach((qEl, idx) => {
    for (const rect of qEl.getClientRects()) {
      if (x < rect.left || x > rect.right) continue;
      const base = rect.top + 1.22 * fs;
      const dist = y < base - 0.696 * fs ? base - 0.696 * fs - y : y > base ? y - base : 0;
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    }
  });
  return bestIdx;
}

export const QuotesProse: React.FC = () => {
  const { content } = useCms();
  const about = content.about;

  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerTypeRef = useRef('mouse');
  const prevFocusRef = useRef(-1);
  const [focusIdx, setFocusIdx] = useState(-1);
  const [noHover, setNoHover] = useState(false);

  const headingText = about.manifestoHeading || "... and a sum of everything i've learned on the way.";
  const sumIndex = headingText.toLowerCase().indexOf(' sum ') + 1;

  useEffect(() => {
    const mq = window.matchMedia('(hover: none)');
    const sync = () => {
      setNoHover(mq.matches);
      setFocusIdx((cur) => (mq.matches ? Math.max(cur, 0) : -1));
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Scroll cipher scramble on heading + quote-by-quote fade-in
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.querySelectorAll<HTMLElement>('.prose-in').forEach((el) => {
        el.style.opacity = '1';
      });
      return;
    }

    const chars = [...root.querySelectorAll<HTMLElement>('.prose-sum .sc')];
    const timings = chars.map(() => ({
      show: 0.35 * Math.random(),
      lock: 0.45 + 0.55 * Math.random(),
    }));
    const prevCodes = chars.map(() => '');

    const updateCipher = (prog: number) => {
      const step = Math.floor(64 * prog);
      chars.forEach((el, idx) => {
        const state = prog >= timings[idx].lock ? '' : prog < timings[idx].show ? '0' : '1';
        let glyph = '';
        if (state === '1') {
          let h = Math.imul(idx + 1, 0x165667b1) ^ Math.imul(step + 1, 0x27d4eb2f);
          h = Math.imul(h ^ (h >>> 13), 0x4bf19f61);
          h = (h ^ (h >>> 16)) >>> 0;
          glyph = CIPHER_GLYPHS[h % CIPHER_GLYPHS.length];
        }
        const combined = state + glyph;
        if (combined !== prevCodes[idx]) {
          prevCodes[idx] = combined;
          if (state) {
            el.dataset.s = state;
          } else {
            delete el.dataset.s;
          }
          if (glyph) {
            el.dataset.g = glyph;
          }
        }
      });
    };

    const sumTrigger = ScrollTrigger.create({
      trigger: root.querySelector('.prose-sum'),
      start: 'top 95%',
      end: 'top 50%',
      scrub: 0.5,
      onUpdate: (self) => updateCipher(self.progress),
      onRefresh: (self) => updateCipher(self.progress),
    });

    const bodyEl = root.querySelector<HTMLElement>('.prose-body');
    const quotesEls = root.querySelectorAll<HTMLElement>('.prose-in');
    if (!bodyEl || !quotesEls.length) {
      return () => sumTrigger.kill();
    }

    bodyEl.dataset.cursor = 'scroll';
    const revealTl = gsap.fromTo(
      quotesEls,
      { opacity: 0 },
      { opacity: 1, ease: 'none', duration: 1, stagger: 0.5, paused: true }
    );

    let maxBodyProg = 0;
    const onBodyScroll = (self: ScrollTrigger) => {
      if (self.progress <= maxBodyProg) return;
      maxBodyProg = self.progress;
      if (maxBodyProg >= 0.999) bodyEl.dataset.cursor = 'hover';
      gsap.to(revealTl, {
        progress: maxBodyProg,
        duration: 0.5,
        ease: 'power1.out',
        overwrite: true,
      });
    };

    const bodyTrigger = ScrollTrigger.create({
      trigger: bodyEl,
      start: () => sumTrigger.end,
      end: (self) =>
        Math.max(
          (self.start || 0) + 0.5 * window.innerHeight,
          bodyEl.getBoundingClientRect().bottom + window.scrollY - 0.9 * window.innerHeight
        ),
      onUpdate: onBodyScroll,
      onRefresh: onBodyScroll,
    });

    return () => {
      sumTrigger.kill();
      bodyTrigger.kill();
      revealTl.kill();
    };
  }, [about.manifestoQuotes.length]);

  // Vertical slot-roll on the active quote index digits ("001" -> "012")
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const prev = prevFocusRef.current;
    prevFocusRef.current = focusIdx;
    if (prev === focusIdx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const quoteNodes = root.querySelectorAll<HTMLElement>('.prose-q');
    const roll = (idx: number, up: boolean) => {
      const digits = quoteNodes[idx]?.querySelectorAll<HTMLElement>('.ch');
      if (!digits?.length) return;
      gsap.to(digits, {
        y: up ? '-1.1em' : 0,
        duration: 0.72,
        ease: 'power3.out',
        stagger: { each: 0.05, from: 'random' },
        overwrite: true,
      });
    };

    if (prev >= 0) roll(prev, false);
    if (focusIdx >= 0) roll(focusIdx, true);
  }, [focusIdx]);

  return (
    <section
      className="quotes-prose"
      ref={sectionRef}
      aria-label="quotes"
      data-cursor="scroll"
    >
      <h2
        className="prose-sum"
        aria-label={headingText}
        data-cursor="scroll"
        data-cms-path="about.manifestoHeading"
      >
        <span aria-hidden="true">
          {[...headingText].map((ch, idx) =>
            ch === ' ' ? (
              ' '
            ) : (
              <span
                key={idx}
                className={sumIndex > 0 && idx >= sumIndex && idx < sumIndex + 3 ? 'sc is-ink' : 'sc'}
              >
                {ch === '.' ? <span className="fullstop">.</span> : ch}
              </span>
            )
          )}
        </span>
      </h2>

      <p
        className={`prose-body${focusIdx >= 0 ? ' is-focus' : ''}`}
        data-cursor="hover"
        data-cms-path="about.manifestoQuotes"
        onPointerDown={(e) => {
          pointerTypeRef.current = e.pointerType;
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const idx = findQuoteAtPoint(e.currentTarget, e.clientX, e.clientY);
          if (idx >= 0) setFocusIdx(idx);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setFocusIdx(-1);
        }}
        onClick={(e) => {
          if (pointerTypeRef.current === 'mouse') return;
          const idx = findQuoteAtPoint(e.currentTarget, e.clientX, e.clientY);
          setFocusIdx((cur) => (noHover ? (idx >= 0 ? idx : cur) : cur === idx ? -1 : idx));
        }}
      >
        {about.manifestoQuotes.map((q, idx) => {
          const clean = q.text.trim().replace(/\.$/, '');
          const splitAt = clean.indexOf(' ');
          const leadWord = splitAt > -1 ? clean.slice(0, splitAt) : clean;
          const restText = splitAt > -1 ? clean.slice(splitAt) : '';

          const lastSpace = restText.lastIndexOf(' ');
          const midText = lastSpace > -1 ? restText.slice(0, lastSpace + 1) : '';
          const tailWord = lastSpace > -1 ? restText.slice(lastSpace + 1) : '';

          const renderText = (txt: string) =>
            txt.split('.').map((part, pIdx, arr) => (
              <React.Fragment key={pIdx}>
                {part}
                {pIdx < arr.length - 1 && <span className="fullstop">.</span>}
              </React.Fragment>
            ));

          return (
            <span
              key={q.index || idx}
              className={`prose-q${focusIdx === idx ? ' is-on' : ''}`}
              tabIndex={0}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) setFocusIdx(idx);
              }}
              onBlur={() => {
                if (!noHover) setFocusIdx(-1);
              }}
            >
              <span className="prose-in">
                <span className="prose-lead">
                  <span className="prose-n">
                    {[...String(idx + 1).padStart(3, '0')].map((digit, dIdx) => (
                      <span className="ch" key={dIdx}>
                        {digit}
                      </span>
                    ))}
                  </span>
                  {tailWord ? renderText(leadWord) : (
                    <span className="prose-tail">
                      {renderText(leadWord)}
                      <span className="fullstop prose-stop">.</span>
                    </span>
                  )}
                </span>
                {tailWord && (
                  <>
                    {renderText(midText)}
                    <span className="prose-tail">
                      {renderText(tailWord)}
                      <span className="fullstop prose-stop">.</span>
                    </span>
                  </>
                )}
              </span>{' '}
            </span>
          );
        })}
      </p>
    </section>
  );
};
