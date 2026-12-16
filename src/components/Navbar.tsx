import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import { ClaudePixelIcon, PrinceLogo } from './EditorialArt';
import { RollText } from './RollText';

export const Navbar: React.FC = () => {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const navigate = useNavigate();
  const { content } = useCms();
  const [menuOpen, setMenuOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [aboutNavState, setAboutNavState] = useState<{ inverted: boolean; away: boolean }>({
    inverted: true,
    away: false,
  });

  const visibleLinks = content.navigation.links.filter((l) => l.visible);
  const socials = content.navigation.socials;

  const isAbout = normalizedPath === '/about';
  const isAboutInverted = isAbout && aboutNavState.inverted;
  const isPlayground = normalizedPath === '/playground';

  useEffect(() => {
    setMenuOpen(false);
    setAboutNavState({ inverted: true, away: false });
  }, [pathname]);

  useEffect(() => {
    if (!isAbout) return;
    const onAboutNav = (e: Event) => {
      const detail = (e as CustomEvent<{ inverted?: boolean; away?: boolean }>).detail;
      if (!detail) return;
      setAboutNavState((prev) => ({
        inverted: typeof detail.inverted === 'boolean' ? detail.inverted : prev.inverted,
        away: typeof detail.away === 'boolean' ? detail.away : prev.away,
      }));
    };
    window.addEventListener('about-nav-state', onAboutNav);
    return () => window.removeEventListener('about-nav-state', onAboutNav);
  }, [isAbout]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (!menuOpen && y > 120 && y > lastY) {
        setAway(true);
      } else {
        setAway(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleRouteClick = (to: string, e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(() => navigate(to));
    } else {
      navigate(to);
    }
  };

  const navAway = away || (isAbout && !menuOpen && aboutNavState.away);

  return (
    <>
      <header
        id="site-nav"
        className={`site-nav${navAway ? ' away' : ''}${menuOpen ? ' is-open' : ''}${isAboutInverted && !menuOpen ? ' inverted' : ''}${isPlayground && !menuOpen ? ' on-dark' : ''}`}
      >
        <Link
          to="/"
          className="nav-logo"
          aria-label="Prince home"
          data-cursor="home"
          onClick={(e) => handleRouteClick('/', e)}
        >
          <PrinceLogo />
        </Link>

        <button
          id="nav-burger"
          type="button"
          className="nav-burger"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="nav-takeover"
          onClick={() => setMenuOpen((prev) => !prev)}
          data-cursor={menuOpen ? 'close' : 'menu'}
        >
          <svg
            className="burger-heart-svg"
            viewBox="0 0 300 238"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <g className="burger-bar" stroke="currentColor" strokeWidth="22" strokeLinecap="round">
              <line x1="30" y1="48" x2="270" y2="48" />
              <line x1="30" y1="119" x2="270" y2="119" />
              <line x1="30" y1="190" x2="270" y2="190" />
            </g>

            <g className="heart-half half-l" stroke="currentColor" strokeWidth="14" strokeLinecap="round">
              <path d="M148 56C124 14 54 14 34 68C18 112 58 164 146 218" />
              <line x1="48" y1="74" x2="144" y2="74" />
              <line x1="38" y1="108" x2="145" y2="108" />
              <line x1="60" y1="142" x2="144" y2="142" />
              <line x1="94" y1="176" x2="144" y2="176" />
            </g>

            <g className="heart-half half-r" stroke="currentColor" strokeWidth="14" strokeLinecap="round">
              <path d="M152 56C176 14 246 14 266 68C282 112 242 164 154 218" />
              <line x1="156" y1="74" x2="252" y2="74" />
              <line x1="155" y1="108" x2="262" y2="108" />
              <line x1="156" y1="142" x2="240" y2="142" />
              <line x1="156" y1="176" x2="206" y2="176" />
            </g>
          </svg>
        </button>
      </header>

      <nav
        id="nav-takeover"
        className={`nav-takeover${menuOpen ? ' open' : ''}`}
        aria-label="Full screen navigation"
        aria-hidden={!menuOpen}
      >
        <div className="takeover-body">
          <ul className="takeover-links" data-cms-path="navigation.links">
            {visibleLinks.map((item) => {
              const active = normalizedPath === (item.to.replace(/\/+$/, '') || '/');
              return (
                <li key={item.id || item.to}>
                  <Link
                    to={item.to}
                    className={`takeover-link${active ? ' is-active' : ''}`}
                    onClick={(e) => handleRouteClick(item.to, e)}
                    data-cursor="open"
                  >
                    {active && <span className="takeover-dot" aria-hidden="true" />}
                    <RollText text={item.label} />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="takeover-visual" aria-hidden="true">
            <svg viewBox="0 0 280 340" width="260" height="316">
              <rect width="280" height="340" rx="14" fill="#272523" />
              <circle cx="140" cy="130" r="56" fill="#d8d4ca" />
              <path d="M84 106C82 68 126 48 176 62C206 70 212 96 196 108Z" fill="#141312" />
              <path d="M142 56L148 44" stroke="#141312" strokeWidth="6" strokeLinecap="round" />
              <circle cx="118" cy="130" r="21" fill="#1c1b1a" stroke="#f3f3e9" strokeWidth="4" />
              <circle cx="162" cy="130" r="21" fill="#1c1b1a" stroke="#f3f3e9" strokeWidth="4" />
              <circle cx="118" cy="130" r="9" fill="#e33529" />
              <circle cx="162" cy="130" r="9" fill="#e33529" />
              <path d="M58 340C68 242 212 242 222 340" fill="#141312" />
              <text x="20" y="318" fill="#f3f3e9" opacity="0.55" fontFamily="Geist Mono, monospace" fontSize="11">
                ALWAYS LOOKING FOR THE PLOT
              </text>
            </svg>
          </div>
        </div>

        <div className="takeover-footer">
          <div className="takeover-socials" data-cms-path="navigation.socials">
            {socials.slice(0, 4).map((soc) => (
              <a
                key={soc.label}
                href={soc.href}
                target={soc.href.startsWith('mailto:') ? undefined : '_blank'}
                rel={soc.href.startsWith('mailto:') ? undefined : 'noreferrer'}
              >
                {soc.label}
              </a>
            ))}
          </div>

          <div className="handmade-credit" data-cms-path="branding.handmadeLabel">
            <span>{content.branding.handmadeLabel}</span>
            <ClaudePixelIcon />
          </div>
        </div>
      </nav>
    </>
  );
};
