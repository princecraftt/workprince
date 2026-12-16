import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCms } from '../context/CmsContext';
import type { HomeSectionId } from '../types/cms';
import { HeroSelfieArtwork, ProjectArtThumb } from '../components/EditorialArt';
import { HomeFooter } from '../components/Footer';
import { RollText } from '../components/RollText';

gsap.registerPlugin(ScrollTrigger);

const STORAGE_KEY = 'prince:first-name';

const SCRIBBLES = [
  { top: '8%', left: '7%', rotate: -14, zigs: 5, beat: '0.05s', d: 'M4 18 L14 6 L24 20 L36 6 L46 18' },
  { top: '12%', right: '10%', rotate: 18, zigs: 6, beat: '0.12s', d: 'M4 8 L16 20 L26 6 L38 20 L48 8' },
  { top: '26%', left: '4%', rotate: 9, zigs: 5, beat: '0.18s', d: 'M4 14 L14 4 L22 18 L34 6 L42 16' },
  { top: '22%', right: '5%', rotate: -22, zigs: 6, beat: '0.24s', d: 'M4 20 L14 6 L26 20 L36 6 L48 18' },
  { top: '46%', left: '6%', rotate: -8, zigs: 5, beat: '0.3s', d: 'M4 16 L16 6 L26 18 L38 6 L48 16' },
  { top: '48%', right: '6%', rotate: 12, zigs: 6, beat: '0.36s', d: 'M4 8 L16 20 L28 6 L38 20 L50 8' },
  { top: '70%', left: '8%', rotate: 15, zigs: 5, beat: '0.42s', d: 'M4 14 L16 4 L26 18 L38 6 L48 16' },
  { top: '74%', right: '9%', rotate: -12, zigs: 6, beat: '0.48s', d: 'M4 8 L14 20 L26 6 L36 20 L46 8' },
  { bottom: '9%', left: '18%', rotate: -5, zigs: 5, beat: '0.54s', d: 'M4 16 L16 6 L28 18 L40 6 L50 14' },
  { bottom: '10%', right: '19%', rotate: 8, zigs: 5, beat: '0.6s', d: 'M4 10 L16 20 L28 8 L38 20 L50 10' },
  { top: '14%', left: '26%', rotate: -11, zigs: 4, beat: '0.66s', d: 'M4 16 L14 6 L24 18 L34 6' },
];

const HIRE_LINES = [
  { tx: '-1.5%', r: -1.1, sx: 1.02 },
  { tx: '1.8%', r: 0.9, sx: 0.98 },
  { tx: '-0.8%', r: -0.7, sx: 1.01 },
  { tx: '1.2%', r: 1.2, sx: 0.99 },
  { tx: '-1.8%', r: -1.0, sx: 1.03 },
  { tx: '0.9%', r: 0.8, sx: 0.97 },
  { tx: '-1.1%', r: -0.9, sx: 1.01 },
  { tx: '1.4%', r: 1.1, sx: 0.98 },
];

export const HomePage: React.FC = () => {
  const { content, isPreview } = useCms();
  const bylineFull = content.hero.byline;
  const skills = content.services.skills;
  const projects = content.projects;
  const faqs = content.faqs.items;
  const hiddenSet = new Set<HomeSectionId>(content.hiddenHomeSections || []);
  const orderedSections = (content.homeSectionOrder || ['hero', 'quote', 'person', 'work', 'faqs', 'hire']).filter(
    (id) => !hiddenSet.has(id),
  );
  const layoutKey = `${orderedSections.join(',')}|${skills.length}|${projects.length}`;

  const [firstName, setFirstName] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(firstName);
  const [typedCount, setTypedCount] = useState(bylineFull.length);
  const [quoteInView, setQuoteInView] = useState(false);

  const quoteRef = useRef<HTMLElement>(null);
  const personRef = useRef<HTMLElement>(null);
  const personStageRef = useRef<HTMLDivElement>(null);
  const skillsTrackRef = useRef<HTMLUListElement>(null);
  const skillItemsRef = useRef<(HTMLLIElement | null)[]>([]);
  const workRef = useRef<HTMLElement>(null);
  const workStageRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Typewriter byline (30ms/char; instant in Visual Preview so live edits render immediately)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || isPreview) {
      setTypedCount(bylineFull.length);
      return;
    }
    setTypedCount(0);
    let idx = 0;
    const id = window.setInterval(() => {
      idx += 1;
      setTypedCount(idx);
      if (idx >= bylineFull.length) window.clearInterval(id);
    }, 30);
    return () => window.clearInterval(id);
  }, [bylineFull, isPreview]);

  useEffect(() => {
    if (editingName) nameInputRef.current?.focus();
  }, [editingName]);

  // Quote scribbles reveal
  useEffect(() => {
    const node = quoteRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setQuoteInView(true);
      },
      { threshold: 0.25 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [layoutKey]);

  // GSAP ScrollTrigger Pinning for #person (.sfold) & #work (.wstrip) on desktop
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    skillItemsRef.current = skillItemsRef.current.slice(0, skills.length);
    tilesRef.current = tilesRef.current.slice(0, projects.length);

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1025px)', () => {
      const stage = personStageRef.current;
      const track = skillsTrackRef.current;
      const items = skillItemsRef.current.filter(Boolean) as HTMLLIElement[];

      if (stage && track && items.length > 0) {
        const foldH = stage.clientHeight || window.innerHeight;
        const trackH = track.offsetHeight;
        const yStart = 0.78 * foldH;
        const yEnd = -Math.max(trackH - 0.36 * foldH, 420);
        const pinLen = Math.round(yStart + Math.abs(yEnd));

        const updateFocalBlur = () => {
          const focalTop = foldH * 0.24;
          const focalBot = foldH * 0.72;
          for (const item of items) {
            const rect = item.getBoundingClientRect();
            const center = rect.top + rect.height / 2;
            const inFocal = center >= focalTop && center <= focalBot;
            const dist = inFocal
              ? 0
              : Math.min(Math.abs(center - focalTop), Math.abs(center - focalBot));
            const blurVal = inFocal ? 0 : Math.min(3.4, (dist / (foldH * 0.22)) * 3.2);
            const opVal = inFocal ? 1 : Math.max(0.24, 1 - dist / (foldH * 0.35));
            item.style.setProperty('--sfold-blur', blurVal.toFixed(2));
            item.style.setProperty('--sfold-op', opVal.toFixed(2));
          }
        };

        gsap.set(track, { y: yStart });
        updateFocalBlur();

        gsap.to(track, {
          y: yEnd,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: `+=${pinLen}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: updateFocalBlur,
          },
        });
      }

      const wStage = workStageRef.current;
      const tiles = tilesRef.current.filter(Boolean) as HTMLAnchorElement[];
      if (wStage && tiles.length > 0) {
        const foldH = wStage.clientHeight || window.innerHeight;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wStage,
            start: 'top top',
            end: () => `+=${Math.round(0.6 * 4 * window.innerHeight)}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        tiles.forEach((tile) => {
          tl.fromTo(
            tile,
            { y: () => foldH - tile.offsetTop + 40 },
            { y: 0, duration: 1, ease: 'none' },
          );
        });
      }
    });

    return () => mm.revert();
  }, [layoutKey]);

  const commitName = () => {
    const cleaned = draftName.trim().toUpperCase();
    setFirstName(cleaned);
    setEditingName(false);
    try {
      if (cleaned) localStorage.setItem(STORAGE_KEY, cleaned);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage failure
    }
  };

  const renderSection = (sectionId: HomeSectionId) => {
    switch (sectionId) {
      case 'hero':
        return (
          <section key="hero" id="top" className="hero">
            <div className="hero-stage">
              <div className="hero-word hero-word--hello" data-cms-path="hero.helloWord">
                {content.hero.helloWord}
              </div>

              <div className={`hero-slot${firstName && !editingName ? ' is-merged' : ''}`}>
                {editingName ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitName();
                    }}
                  >
                    <label htmlFor="hero-name-input" className="visually-hidden">
                      Your first name
                    </label>
                    <input
                      id="hero-name-input"
                      ref={nameInputRef}
                      className="hero-slot-input"
                      type="text"
                      maxLength={14}
                      value={draftName}
                      placeholder="FIRST NAME"
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={commitName}
                    />
                  </form>
                ) : firstName ? (
                  <button
                    type="button"
                    className="hero-word hero-word--merged"
                    onClick={() => {
                      setDraftName(firstName);
                      setEditingName(true);
                    }}
                    title="Click to edit your name"
                    data-cursor="edit"
                  >
                    {firstName}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="hero-slot-btn"
                    onClick={() => setEditingName(true)}
                    data-cursor="type"
                    data-cms-path="hero.firstNamePrompt"
                  >
                    <span>{content.hero.firstNamePrompt}</span>
                    <span className="hero-slot-caret" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="hero-photo" data-cms-path="hero.portraitUrl">
                <HeroSelfieArtwork />
              </div>

              <div className="hero-word hero-word--meet" data-cms-path="hero.meetWord">
                {content.hero.meetWord}
              </div>

              <p className="hero-byline" data-cms-path="hero.byline">
                {bylineFull.slice(0, typedCount)}
                <span className="hero-type-caret" aria-hidden="true" />
              </p>

              <h1 className="hero-word hero-word--prince" data-cms-path="hero.nameWord">
                {content.hero.nameWord}
              </h1>
            </div>
          </section>
        );

      case 'quote':
        return (
          <section
            key="quote"
            ref={quoteRef}
            className={`bq${quoteInView ? ' in-view' : ''}`}
            aria-label="Ex-boss quote"
            data-cms-path="quote"
          >
            {SCRIBBLES.map((s, i) => (
              <svg
                key={i}
                className="bq-s"
                viewBox="0 0 54 26"
                width="54"
                height="26"
                style={
                  {
                    top: s.top,
                    left: s.left,
                    right: s.right,
                    bottom: s.bottom,
                    transform: `rotate(${s.rotate}deg)`,
                    '--zigs': s.zigs,
                    '--beat': s.beat,
                  } as React.CSSProperties
                }
                aria-hidden="true"
              >
                <path
                  d={s.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ))}

            <blockquote className="bq-ink">
              <p className="bq-hand-line" data-cms-path="quote.text">
                {content.quote.text}
              </p>
              <footer className="bq-attribution" data-cms-path="quote.attribution">
                {content.quote.attribution}
              </footer>
            </blockquote>
          </section>
        );

      case 'person':
        return (
          <section key="person" id="person" ref={personRef} className="sfold" data-cms-path="services">
            <div ref={personStageRef} className="sfold-stage">
              <div className="sfold-copy">
                <h2 className="display sfold-head" data-cms-path="services.heading">
                  {content.services.heading}
                </h2>
                <p className="sfold-body" data-cms-path="services.bodyLine1">
                  {content.services.bodyLine1}
                  <br />
                  {content.services.bodyLine2}
                </p>
                <Link
                  to={content.services.ctaHref || '/work'}
                  className="sfold-btn micro"
                  data-cursor="open"
                  data-cms-path="services.ctaLabel"
                >
                  <RollText text={content.services.ctaLabel} />
                </Link>
              </div>

              <div className="sfold-rail" data-cms-path="services.skills">
                <ul id="skills" ref={skillsTrackRef} className="sfold-list" aria-label="Capabilities">
                  {skills.map((skill, idx) => (
                    <li
                      key={`${skill}-${idx}`}
                      ref={(el) => {
                        skillItemsRef.current[idx] = el;
                      }}
                      className="sfold-item"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );

      case 'work':
        return (
          <section key="work" id="work" ref={workRef} className="wstrip" data-cms-path="projects">
            <div ref={workStageRef} className="wstrip-stage">
              <h2 className="display wstrip-head" data-cms-path="workPage.headingLine1">
                {content.workPage.headingLine1}
                <br />
                {content.workPage.headingLine2}
                <span className="fullstop">.</span>
              </h2>

              {projects.map((project, idx) => {
                const tileContent = (
                  <div className="wtile-frame">
                    <ProjectArtThumb
                      id={project.id}
                      palette={project.palette}
                      badge={project.badge}
                      imageUrl={project.imageUrl}
                    />
                  </div>
                );

                const tileStyle = {
                  '--i': idx,
                  '--tilt': `${project.tilt}deg`,
                  '--drop': project.drop,
                } as React.CSSProperties;

                if (project.external) {
                  return (
                    <a
                      key={project.id}
                      ref={(el) => {
                        tilesRef.current[idx] = el;
                      }}
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="wtile"
                      style={tileStyle}
                      aria-label={project.title}
                      data-cursor="open"
                      data-cms-path={`projects.${idx}`}
                    >
                      {tileContent}
                    </a>
                  );
                }

                return (
                  <Link
                    key={project.id}
                    ref={(el) => {
                      tilesRef.current[idx] = el;
                    }}
                    to={project.href}
                    className="wtile"
                    style={tileStyle}
                    aria-label={project.title}
                    data-cursor="open"
                    data-cms-path={`projects.${idx}`}
                  >
                    {tileContent}
                  </Link>
                );
              })}
            </div>
          </section>
        );

      case 'faqs':
        return (
          <section key="faqs" id="faqs" className="faq" data-cms-path="faqs">
            <h2 className="display faq-heading" data-cms-path="faqs.heading">
              {content.faqs.heading.split('\n').map((line, idx, arr) => (
                <React.Fragment key={idx}>
                  {line}
                  {idx < arr.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h2>
            <div className="faq-grid">
              {faqs.map((item, idx) => (
                <article key={item.index + idx} className="faq-item" data-cms-path={`faqs.items.${idx}`}>
                  <span className="faq-index">{item.index}</span>
                  <h3 className="faq-question">{item.question}</h3>
                  <p className="faq-answer">{item.answer}</p>
                </article>
              ))}
            </div>
          </section>
        );

      case 'hire':
        return (
          <section key="hire" id="hire" className="hli" data-cms-path="hire">
            <a
              className="hli-stage"
              href={`mailto:${content.hire.email || content.footer.contactEmail}`}
              aria-label="Email Prince to hire your unfair advantage"
              data-cursor="say hi"
              data-cms-path="hire.email"
            >
              {HIRE_LINES.map((cfg, i) => (
                <div
                  key={i}
                  className="hli-ink-line"
                  aria-hidden="true"
                  style={
                    {
                      '--tx': cfg.tx,
                      '--r': `${cfg.r}deg`,
                      '--sx': cfg.sx,
                    } as React.CSSProperties
                  }
                >
                  {content.hire.inkPhrase}
                </div>
              ))}

              <div className="hli-words" aria-hidden="true" data-cms-path="hire.overlayWords">
                <span
                  className="hli-red-word"
                  style={{ left: '5%', top: '7%', transform: 'rotate(-7deg)' }}
                >
                  {content.hire.overlayWords[0]}
                </span>
                <span
                  className="hli-red-word"
                  style={{ left: '36%', top: '16%', transform: 'rotate(3deg)' }}
                >
                  {content.hire.overlayWords[1]}
                </span>
                <span
                  className="hli-red-word"
                  style={{ left: '8%', top: '52%', transform: 'rotate(-4deg)' }}
                >
                  {content.hire.overlayWords[2]}
                </span>
                <span
                  className="hli-red-word"
                  style={{ left: '70%', top: '50%', transform: 'rotate(6deg)' }}
                >
                  {content.hire.overlayWords[3]}
                </span>
              </div>
            </a>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <main id="content">
      {orderedSections.map((id) => renderSection(id))}
      <HomeFooter />
    </main>
  );
};
