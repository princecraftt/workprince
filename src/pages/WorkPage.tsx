import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import { ProjectArtThumb } from '../components/EditorialArt';
import { SubpageFooter } from '../components/Footer';

export const WorkPage: React.FC = () => {
  const { content } = useCms();
  const projects = content.projects;
  const wall = content.workPage.wallWord || 'LOVE';
  const r1 = (content.workPage.redLine1 || 'SOLVING PROBLEMS').split(/\s+/);
  const r2 = (content.workPage.redLine2 || "DIDN'T CREATE").split(/\s+/);
  const ribbons = [
    [wall, wall, wall, wall, wall, wall, wall],
    [wall, wall, wall, wall, wall, wall, wall],
    [wall, wall, r1[0] || 'SOLVING', r1.slice(1).join(' ') || 'PROBLEMS', wall, wall, wall],
    [wall, wall, r2[0] || "DIDN'T", r2.slice(1).join(' ') || 'CREATE', wall, wall, wall],
    [wall, wall, wall, wall, wall, wall, wall],
    [wall, wall, wall, wall, wall, wall, wall],
  ];
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dimmed = scrollY > window.innerHeight * 0.42;

  return (
    <main id="content" className="work-page">
      <div className={`work-love-bg${dimmed ? ' is-dimmed' : ''}`} aria-hidden="true" data-cms-path="workPage">
        {ribbons.map((row, rIdx) => {
          const dir = rIdx % 2 === 0 ? 1 : -1;
          const shift = Math.min(80, scrollY * 0.08) * dir;
          return (
            <div
              key={rIdx}
              className="pr-ribbon"
              style={{ transform: `translate3d(${shift}px, 0, 0)` }}
            >
              {row.map((word, wIdx) => {
                const isCinnabar = (rIdx === 2 || rIdx === 3) && (wIdx === 2 || wIdx === 3);
                return (
                  <span
                    key={`${rIdx}-${wIdx}`}
                    className={`pr-w${isCinnabar ? ' cinnabar' : ''}`}
                    style={{ animationDelay: `${(rIdx * 5 + wIdx) * 30}ms` }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>

      <section className="work-zz" aria-label="Selected work" data-cms-path="projects">
        {projects.map((project, idx) => {
          const isEven = idx % 2 === 1;
          const mediaCard = (
            <div className="work-zz-media" data-cms-path={`projects.${idx}.imageUrl`}>
              <ProjectArtThumb
                id={project.id}
                palette={project.palette}
                badge={project.badge}
                imageUrl={project.imageUrl}
              />
            </div>
          );

          const meta = (
            <div className="work-zz-meta" data-cms-path={`projects.${idx}`}>
              <span className="micro cinnabar">{project.tag}</span>
              <h2 className="display" style={{ fontSize: 'clamp(2rem, 3.6vw, 3.5rem)' }}>
                {project.title}
              </h2>
              <p className="muted">{project.subtitle}</p>
              <span className="micro" style={{ marginTop: '0.5rem' }}>
                {project.external ? 'READ ON SUBSTACK ↗' : 'OPEN CASE STUDY →'}
              </span>
            </div>
          );

          return (
            <div key={project.id} className="work-zz-row">
              {isEven ? (
                <>
                  {meta}
                  {project.external ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="work-zz-card"
                      style={{ '--zz-tilt': '1.5deg' } as React.CSSProperties}
                      data-cursor="open"
                    >
                      {mediaCard}
                    </a>
                  ) : (
                    <Link
                      to={project.href}
                      className="work-zz-card"
                      style={{ '--zz-tilt': '1.5deg' } as React.CSSProperties}
                      data-cursor="open"
                    >
                      {mediaCard}
                    </Link>
                  )}
                </>
              ) : (
                <>
                  {project.external ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="work-zz-card"
                      style={{ '--zz-tilt': '-1.5deg' } as React.CSSProperties}
                      data-cursor="open"
                    >
                      {mediaCard}
                    </a>
                  ) : (
                    <Link
                      to={project.href}
                      className="work-zz-card"
                      style={{ '--zz-tilt': '-1.5deg' } as React.CSSProperties}
                      data-cursor="open"
                    >
                      {mediaCard}
                    </Link>
                  )}
                  {meta}
                </>
              )}
            </div>
          );
        })}
      </section>

      <SubpageFooter />
    </main>
  );
};
