import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCms } from '../context/CmsContext';
import { ClaudePixelIcon, PrinceLogo } from './EditorialArt';
import { RollText } from './RollText';

gsap.registerPlugin(ScrollTrigger);

const UNFOLD_WORD = 'FUCK NORMAL';

export const HomeFooter: React.FC = () => {
  const { content } = useCms();
  const [returning, setReturning] = useState(false);
  const unfoldRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const unfoldEl = unfoldRef.current;
    const panelEl = panelRef.current;
    if (!unfoldEl || !panelEl || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelEl,
        { y: () => -panelEl.offsetHeight * 0.75 },
        {
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: unfoldEl,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        },
      );
    }, unfoldEl);

    // Per-letter spring repulsion on hover
    const letters = letterRefs.current;
    const state = letters.map(() => ({ y: 0, vy: 0 }));
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    const onLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    const tick = () => {
      const w = window.innerWidth;
      const radius = 0.12 * w;
      const push = 0.014 * w;

      for (let i = 0; i < letters.length; i += 1) {
        const el = letters[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(pointerX - cx, pointerY - cy);
        const targetY = dist < radius ? -(1 - dist / radius) * push : 0;

        // Damped spring (k=120, d=14 approx discrete step)
        const force = (targetY - state[i].y) * 0.18;
        state[i].vy = (state[i].vy + force) * 0.78;
        state[i].y += state[i].vy;
        el.style.transform = `translate3d(0, ${state[i].y.toFixed(2)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    unfoldEl.addEventListener('pointermove', onMove);
    unfoldEl.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      ctx.revert();
      unfoldEl.removeEventListener('pointermove', onMove);
      unfoldEl.removeEventListener('pointerleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleBackToTop = () => {
    setReturning(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => setReturning(false), 600);
  };

  const links = content.footer.links;
  const half = Math.ceil(links.length / 2);
  const col1 = links.slice(0, half);
  const col2 = links.slice(half);
  const socials = content.navigation.socials;

  return (
    <>
      <footer className="site-footer" data-cms-path="footer">
        <div className="footer-top-row">
          <button
            type="button"
            className={`back-to-top${returning ? ' is-returning' : ''}`}
            onClick={handleBackToTop}
            data-cms-path="footer.backToTopLabel"
          >
            <RollText text={content.footer.backToTopLabel || '[ BACK TO TOP ]'} />
          </button>
        </div>

        <div className="footer-grid">
          <div>
            <Link to="/" aria-label="Prince home" style={{ display: 'inline-block' }}>
              <PrinceLogo className="footer-brand-logo" />
            </Link>
            <p className="f-convo" data-cms-path="footer.conversationLead">
              {content.footer.conversationLead}
              <br />
              say hi at <span className="pf-slot" aria-hidden="true" />
              <a
                href={`mailto:${content.footer.contactEmail}`}
                className="cinnabar"
                style={{ textDecoration: 'underline' }}
                data-cms-path="footer.contactEmail"
              >
                {content.footer.contactEmail}
              </a>
            </p>
            <div className="footer-socials" data-cms-path="navigation.socials">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel={s.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <div className="footer-nav-cols" data-cms-path="footer.links">
            {[col1, col2].map((col, cIdx) => (
              <div key={cIdx} className="f-col">
                {col.map((item) =>
                  item.external ? (
                    <a
                      key={item.index + item.label}
                      href={item.to}
                      target="_blank"
                      rel="noreferrer"
                      className="footer-num-link"
                    >
                      <span>{item.label}</span>
                      <span className="idx">{item.index}</span>
                    </a>
                  ) : (
                    <Link key={item.index + item.label} to={item.to} className="footer-num-link">
                      <span>{item.label}</span>
                      <span className="idx">{item.index}</span>
                    </Link>
                  ),
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="footer-meta">
          <div className="handmade-credit" style={{ color: 'var(--grey)' }} data-cms-path="branding.handmadeLabel">
            <span>{content.branding.handmadeLabel}</span>
            <ClaudePixelIcon />
          </div>
          <span data-cms-path="branding.copyright">{content.branding.copyright}</span>
        </div>
      </footer>

      <div ref={unfoldRef} className="unfold" aria-hidden="true">
        <div ref={panelRef} className="unfold__panel">
          <div className="unfold__word">
            {Array.from(UNFOLD_WORD).map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                className="unfold__l"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export const SubpageFooter: React.FC<{ dark?: boolean; noDivider?: boolean }> = ({
  dark = false,
}) => {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const { content } = useCms();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const links = content.footer.links;
  const pairs: Array<[typeof links[number] | undefined, typeof links[number] | undefined]> = [];
  const half = Math.ceil(links.length / 2);
  for (let i = 0; i < half; i += 1) {
    pairs.push([links[i], links[i + half]]);
  }
  const socials = content.navigation.socials;

  return (
    <footer className={`footer-others${dark ? ' is-dark' : ''}`} data-cms-path="footer">
      <div className="footer-top-row">
        <button type="button" className="back-to-top" onClick={handleBackToTop} data-cms-path="footer.backToTopLabel">
          <RollText text={content.footer.backToTopLabel || '[ BACK TO TOP ]'} />
        </button>
      </div>

      <div className="footer-others-grid">
        <div>
          <Link to="/" aria-label="Prince home" style={{ display: 'inline-block' }}>
            <PrinceLogo className="footer-brand-logo" />
          </Link>
          <p className="f2-tagline" data-cms-path="footer.tagline">
            {content.footer.tagline}
          </p>
        </div>

        <div className="footer-others-cols" data-cms-path="footer.links">
          {pairs.map((col, idx) => (
            <div key={idx} className="footer-others-col">
              {col.filter(Boolean).map((item) =>
                item!.external ? (
                  <a key={item!.label + item!.index} href={item!.to} target="_blank" rel="noreferrer">
                    {item!.label}
                  </a>
                ) : (
                  <Link
                    key={item!.label + item!.index}
                    to={item!.to}
                    className={normalizedPath === (item!.to.replace(/\/+$/, '') || '/') ? 'is-current' : ''}
                  >
                    {item!.label}
                  </Link>
                ),
              )}
            </div>
          ))}
        </div>

        <div className="footer-others-socials" data-cms-path="navigation.socials">
          {socials.slice(0, 4).map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith('mailto:') ? undefined : '_blank'}
              rel={s.href.startsWith('mailto:') ? undefined : 'noreferrer'}
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <div className="footer-meta" style={dark ? { color: 'rgba(243,243,233,0.65)' } : undefined}>
        <span data-cms-path="branding.copyright">{content.branding.copyright}</span>
        <div className="handmade-credit" style={dark ? undefined : { color: 'var(--grey)' }} data-cms-path="branding.handmadeLabel">
          <span>{content.branding.handmadeLabel}</span>
          <ClaudePixelIcon />
        </div>
      </div>
    </footer>
  );
};
