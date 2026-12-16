import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCms } from '../../context/CmsContext';
import { FILM_ASPECT_RATIOS, getFilmPosterSvgUri } from '../../data/aboutMedia';
import { resolveAssetUrl } from '../../lib/assetUrl';

gsap.registerPlugin(ScrollTrigger);

const CHAR_WEIGHT = (ch: string) =>
  ch === ' ' ? 67 : /[.,;!?]/.test(ch) ? 140 : /[mwWM]/.test(ch) ? 90 : 58;

export const FilmsAccordion: React.FC = () => {
  const { content } = useCms();
  const about = content.about;

  const sectionRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const rowRef = useRef<HTMLUListElement | null>(null);

  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [gridMetrics, setGridMetrics] = useState<{ w: number; h: number; gap: number } | null>(
    null
  );

  const films = useMemo(
    () =>
      about.films.map((film) => ({
        ...film,
        ar: FILM_ASPECT_RATIOS[film.id] ?? 0.6667,
      })),
    [about.films]
  );

  const defaultCols = useMemo(() => films.map(() => '1fr').join(' '), [films]);
  const headingText = about.filmsHeading || '...and a museum of cinema that dented me...';

  // Typewriter character scrub reveal
  useEffect(() => {
    const section = sectionRef.current;
    const title = titleRef.current;
    if (!section || !title) return;

    const chars = [...title.querySelectorAll<HTMLElement>('.tw__c')];
    const applyTypeProgress = (prog: number) => {
      const clamped = Math.max(0, Math.min(1, prog));
      const revealCount = Math.round(clamped * chars.length);
      chars.forEach((el, idx) => {
        el.classList.toggle('is-vis', idx < revealCount);
      });
      const done = clamped >= 0.99;
      if (done) section.classList.add('is-typed');
      return done;
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTypeProgress(1);
      section.classList.add('in', 'is-typed');
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) section.classList.add('in');
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    const stType = ScrollTrigger.create({
      trigger: title,
      start: 'top 80%',
      end: 'top 35%',
      scrub: 0.5,
      onUpdate: (self) => applyTypeProgress(self.progress),
      onRefresh: (self) => applyTypeProgress(self.progress),
    });

    const stReset = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      onLeaveBack: () => {
        section.classList.remove('is-typed');
        applyTypeProgress(0);
      },
    });

    return () => {
      io.disconnect();
      stType.kill();
      stReset.kill();
    };
  }, [headingText]);

  // Measure grid dimensions on desktop / center middle item on mobile strip
  useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return;

    const measure = () => {
      const st = getComputedStyle(row);
      if (st.display !== 'grid') {
        setGridMetrics(null);
      } else {
        setGridMetrics({
          w: row.clientWidth,
          h: row.clientHeight,
          gap: parseFloat(st.columnGap) || 0,
        });
      }
    };

    measure();
    if (getComputedStyle(row).display !== 'grid') {
      const mid = row.children[Math.floor(films.length / 2)] as HTMLElement | undefined;
      if (mid) {
        row.scrollLeft = mid.offsetLeft + mid.offsetWidth / 2 - row.clientWidth / 2;
      }
    }

    const ro = new ResizeObserver(measure);
    ro.observe(row);
    return () => ro.disconnect();
  }, [films.length]);

  const gridTemplateColumns = useMemo(() => {
    if (openIdx === null || !gridMetrics) return defaultCols;
    const count = films.length;
    const availW = gridMetrics.w - gridMetrics.gap * (count - 1);
    if (availW <= 0 || gridMetrics.h <= 0) return defaultCols;
    const targetW = Math.min(gridMetrics.h * films[openIdx].ar, 0.62 * availW);
    const compressedW = (availW - targetW) / (count - 1);
    if (compressedW <= 0) return defaultCols;
    return films
      .map((_, i) => (i === openIdx ? `${(targetW / compressedW).toFixed(4)}fr` : '1fr'))
      .join(' ');
  }, [openIdx, gridMetrics, films, defaultCols]);

  const handleEnter = useCallback(
    (idx: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType !== 'touch') setOpenIdx(idx);
    },
    []
  );

  const handleLeave = useCallback((e: React.PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== 'touch') setOpenIdx(null);
  }, []);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLUListElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpenIdx(null);
  }, []);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIdx(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIdx]);

  // Pre-build character spans with realistic typewriter timing attributes
  let tCursor = 80;
  const charTokens = [...headingText].map((ch, idx) => {
    const dur = CHAR_WEIGHT(ch);
    const delay = tCursor;
    tCursor += dur;
    return { ch, idx, delay, dur };
  });

  return (
    <section
      id="films"
      className="films-acc"
      ref={sectionRef}
      data-cursor="scroll"
    >
      <h2
        className="films-acc-title"
        ref={titleRef}
        data-cursor="scroll"
        aria-label={headingText}
        data-cms-path="about.filmsHeading"
      >
        <span className="tw tw--scrub">
          <span className="sr-only">{headingText}</span>
          {charTokens.map((tok) => (
            <span
              key={tok.idx}
              className="tw__c"
              aria-hidden="true"
              style={
                {
                  '--t': `${tok.delay}ms`,
                  '--d': `${tok.dur}ms`,
                } as React.CSSProperties
              }
            >
              {tok.ch}
            </span>
          ))}
        </span>
      </h2>

      <ul
        className="films-acc-row"
        role="list"
        ref={rowRef}
        data-cms-path="about.films"
        style={{ gridTemplateColumns }}
        onPointerLeave={handleLeave}
        onBlur={handleBlur}
      >
        {films.map((film, idx) => {
          const posterSrc = film.posterUrl
            ? resolveAssetUrl(film.posterUrl)
            : getFilmPosterSvgUri(film.id, film.title);
          const isOpen = openIdx === idx;
          return (
            <li
              key={film.id}
              className="films-acc-item"
              data-open={isOpen ? '' : undefined}
              style={
                {
                  '--i': idx,
                  '--ar': film.ar,
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                className="films-acc-frame"
                data-cursor="scroll"
                onPointerEnter={handleEnter(idx)}
                onFocus={() => setOpenIdx(idx)}
                onClick={() => setOpenIdx((cur) => (cur === idx ? null : idx))}
                aria-expanded={isOpen}
              >
                <img
                  src={posterSrc}
                  alt={`${film.title.toLowerCase()} poster`}
                  width={Math.round(500 * film.ar)}
                  height={500}
                  loading="lazy"
                />
              </button>
              <p className="micro films-acc-cap">{film.title.toLowerCase()}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
