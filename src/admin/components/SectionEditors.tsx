import React, { useState } from 'react';
import { resolveAssetUrl } from '../../lib/assetUrl';
import type {
  CmsBRollCustomItem,
  CmsCorkboardItem,
  CmsFaqItem,
  CmsFilmItem,
  CmsManifestoQuote,
  CmsPlaygroundCard,
  CmsPlaygroundScatterPhoto,
  CmsTimelinePoint,
  CmsWorkProject,
  HomeSectionId,
  MediaAsset,
  SiteContent,
} from '../../types/cms';
import { BROLL_ITEMS, getBrollSvgUri } from '../../data/brollMedia';

export interface EditorCommonProps {
  draft: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
  onPickMedia: (folder: string, cb: (url: string, asset?: MediaAsset) => void) => void;
  highlightPath?: string | null;
}

export const ImageField: React.FC<{
  label: string;
  value: string;
  folder: string;
  placeholder?: string;
  onChange: (val: string) => void;
  onPickMedia: (folder: string, cb: (url: string, asset?: MediaAsset) => void) => void;
}> = ({ label, value, folder, placeholder, onChange, onPickMedia }) => (
  <div className="adm-field">
    <label>{label}</label>
    <div className="adm-image-control">
      <div className="adm-image-preview">
        {value ? (
          <img src={resolveAssetUrl(value)} alt={label} />
        ) : (
          <span style={{ fontSize: 11, color: 'var(--adm-text-muted)' }}>None</span>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <input
          type="text"
          className="adm-input"
          value={value}
          placeholder={placeholder || '/uploads/... or https://...'}
          onChange={(e) => onChange(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="adm-btn adm-btn-primary adm-btn-sm"
            onClick={() => onPickMedia(folder, onChange)}
          >
            Choose / Upload Image
          </button>
          {value && (
            <button
              type="button"
              className="adm-btn adm-btn-sm"
              onClick={() => onChange('')}
            >
              Reset / Clear
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);

export const HeroQuoteEditor: React.FC<EditorCommonProps> = ({
  draft,
  onChange,
  onPickMedia,
}) => (
  <>
    <div className="adm-card">
      <div className="adm-card-head">
        <div>
          <h3 className="adm-card-title">Hero Section</h3>
          <p className="adm-card-sub">Edit hero display typography, typewriter byline, and portrait cutout.</p>
        </div>
      </div>

      <div className="adm-grid-3">
        <div className="adm-field">
          <label>Top Greeting Word</label>
          <input
            className="adm-input"
            value={draft.hero.helloWord}
            onChange={(e) =>
              onChange((p) => ({ ...p, hero: { ...p.hero, helloWord: e.target.value } }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Middle Connector Word</label>
          <input
            className="adm-input"
            value={draft.hero.meetWord}
            onChange={(e) =>
              onChange((p) => ({ ...p, hero: { ...p.hero, meetWord: e.target.value } }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Hero Primary Name</label>
          <input
            className="adm-input"
            value={draft.hero.nameWord}
            onChange={(e) =>
              onChange((p) => ({ ...p, hero: { ...p.hero, nameWord: e.target.value } }))
            }
          />
        </div>
      </div>

      <div className="adm-grid-2">
        <div className="adm-field">
          <label>Visitor Name Placeholder</label>
          <input
            className="adm-input"
            value={draft.hero.firstNamePrompt}
            onChange={(e) =>
              onChange((p) => ({ ...p, hero: { ...p.hero, firstNamePrompt: e.target.value } }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Typewriter Byline</label>
          <input
            className="adm-input"
            value={draft.hero.byline}
            onChange={(e) =>
              onChange((p) => ({ ...p, hero: { ...p.hero, byline: e.target.value } }))
            }
          />
        </div>
      </div>

      <ImageField
        label="Hero Cutout Portrait Image"
        value={draft.hero.portraitUrl}
        folder="hero"
        onChange={(url) =>
          onChange((p) => ({ ...p, hero: { ...p.hero, portraitUrl: url || '/hero-prince.png' } }))
        }
        onPickMedia={onPickMedia}
      />

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <input
          type="checkbox"
          checked={draft.hero.showDoodles}
          onChange={(e) =>
            onChange((p) => ({ ...p, hero: { ...p.hero, showDoodles: e.target.checked } }))
          }
        />
        Show hand-drawn cinnabar doodles around portrait
      </label>
    </div>

    <div className="adm-card">
      <div className="adm-card-head">
        <div>
          <h3 className="adm-card-title">Quote Section</h3>
          <p className="adm-card-sub">Featured handwritten quote & attribution on Homepage.</p>
        </div>
      </div>
      <div className="adm-field">
        <label>Quote Text</label>
        <textarea
          className="adm-textarea"
          value={draft.quote.text}
          onChange={(e) =>
            onChange((p) => ({ ...p, quote: { ...p.quote, text: e.target.value } }))
          }
        />
      </div>
      <div className="adm-field">
        <label>Attribution</label>
        <input
          className="adm-input"
          value={draft.quote.attribution}
          onChange={(e) =>
            onChange((p) => ({ ...p, quote: { ...p.quote, attribution: e.target.value } }))
          }
        />
      </div>
    </div>
  </>
);

export const ServicesFaqsHireEditor: React.FC<EditorCommonProps> = ({ draft, onChange }) => {
  const addSkill = () => {
    onChange((p) => ({
      ...p,
      services: { ...p.services, skills: [...p.services.skills, 'NEW CAPABILITY'] },
    }));
  };

  const updateSkill = (idx: number, val: string) => {
    onChange((p) => ({
      ...p,
      services: {
        ...p.services,
        skills: p.services.skills.map((s, i) => (i === idx ? val : s)),
      },
    }));
  };

  const removeSkill = (idx: number) => {
    onChange((p) => ({
      ...p,
      services: {
        ...p.services,
        skills: p.services.skills.filter((_, i) => i !== idx),
      },
    }));
  };

  const addFaq = () => {
    const nextIdx = `[${String(draft.faqs.items.length + 1).padStart(2, '0')}]`;
    const item: CmsFaqItem = {
      index: nextIdx,
      question: 'new question?',
      answer: 'Write your answer here.',
    };
    onChange((p) => ({
      ...p,
      faqs: { ...p.faqs, items: [...p.faqs.items, item] },
    }));
  };

  return (
    <>
      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Services & Capabilities</h3>
            <p className="adm-card-sub">Pinned dark split section copy, CTA, and scrolling capability list.</p>
          </div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addSkill}>
            + Add Capability
          </button>
        </div>

        <div className="adm-field">
          <label>Section Heading</label>
          <input
            className="adm-input"
            value={draft.services.heading}
            onChange={(e) =>
              onChange((p) => ({ ...p, services: { ...p.services, heading: e.target.value } }))
            }
          />
        </div>

        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Body Paragraph</label>
            <textarea
              className="adm-textarea"
              value={draft.services.bodyLine1}
              onChange={(e) =>
                onChange((p) => ({ ...p, services: { ...p.services, bodyLine1: e.target.value } }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Closing Punchline</label>
            <textarea
              className="adm-textarea"
              value={draft.services.bodyLine2}
              onChange={(e) =>
                onChange((p) => ({ ...p, services: { ...p.services, bodyLine2: e.target.value } }))
              }
            />
          </div>
        </div>

        <div className="adm-grid-2">
          <div className="adm-field">
            <label>CTA Button Label</label>
            <input
              className="adm-input"
              value={draft.services.ctaLabel}
              onChange={(e) =>
                onChange((p) => ({ ...p, services: { ...p.services, ctaLabel: e.target.value } }))
              }
            />
          </div>
          <div className="adm-field">
            <label>CTA Link Path</label>
            <input
              className="adm-input"
              value={draft.services.ctaHref}
              onChange={(e) =>
                onChange((p) => ({ ...p, services: { ...p.services, ctaHref: e.target.value } }))
              }
            />
          </div>
        </div>

        <div className="adm-label" style={{ marginBottom: 8 }}>
          Capability Items ({draft.services.skills.length})
        </div>
        {draft.services.skills.map((skill, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              className="adm-input"
              value={skill}
              onChange={(e) => updateSkill(idx, e.target.value)}
            />
            <button
              type="button"
              className="adm-btn adm-btn-danger adm-btn-sm"
              onClick={() => removeSkill(idx)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">FAQs Section</h3>
            <p className="adm-card-sub">Manage frequently asked questions displayed on the Homepage.</p>
          </div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addFaq}>
            + Add FAQ
          </button>
        </div>

        <div className="adm-field">
          <label>FAQ Heading (use new lines for vertical stacking)</label>
          <textarea
            className="adm-textarea"
            value={draft.faqs.heading}
            onChange={(e) =>
              onChange((p) => ({ ...p, faqs: { ...p.faqs, heading: e.target.value } }))
            }
          />
        </div>

        {draft.faqs.items.map((item, idx) => (
          <div key={idx} className="adm-item-card">
            <div className="adm-item-row">
              <strong>FAQ {item.index}</strong>
              <button
                type="button"
                className="adm-btn adm-btn-danger adm-btn-sm"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    faqs: {
                      ...p.faqs,
                      items: p.faqs.items.filter((_, i) => i !== idx),
                    },
                  }))
                }
              >
                Delete
              </button>
            </div>
            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Index Label</label>
                <input
                  className="adm-input"
                  value={item.index}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      faqs: {
                        ...p.faqs,
                        items: p.faqs.items.map((it, i) =>
                          i === idx ? { ...it, index: e.target.value } : it,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Question</label>
                <input
                  className="adm-input"
                  value={item.question}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      faqs: {
                        ...p.faqs,
                        items: p.faqs.items.map((it, i) =>
                          i === idx ? { ...it, question: e.target.value } : it,
                        ),
                      },
                    }))
                  }
                />
              </div>
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label>Answer</label>
              <textarea
                className="adm-textarea"
                value={item.answer}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    faqs: {
                      ...p.faqs,
                      items: p.faqs.items.map((it, i) =>
                        i === idx ? { ...it, answer: e.target.value } : it,
                      ),
                    },
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Hire Advantage Callout</h3>
            <p className="adm-card-sub">Stacked ink lines and red overlay CTA section above the footer.</p>
          </div>
        </div>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Repeating Ink Phrase</label>
            <input
              className="adm-input"
              value={draft.hire.inkPhrase}
              onChange={(e) =>
                onChange((p) => ({ ...p, hire: { ...p.hire, inkPhrase: e.target.value } }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Target Email Address</label>
            <input
              className="adm-input"
              value={draft.hire.email}
              onChange={(e) =>
                onChange((p) => ({ ...p, hire: { ...p.hire, email: e.target.value } }))
              }
            />
          </div>
        </div>
        <div className="adm-grid-2">
          {draft.hire.overlayWords.map((w, idx) => (
            <div key={idx} className="adm-field">
              <label>Overlay Word #{idx + 1}</label>
              <input
                className="adm-input"
                value={w}
                onChange={(e) => {
                  const next = [...draft.hire.overlayWords] as [string, string, string, string];
                  next[idx] = e.target.value;
                  onChange((p) => ({ ...p, hire: { ...p.hire, overlayWords: next } }));
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export const ProjectsWorkEditor: React.FC<EditorCommonProps> = ({
  draft,
  onChange,
  onPickMedia,
}) => {
  const addProject = () => {
    const newProj: CmsWorkProject = {
      id: `project-${Date.now()}`,
      title: 'NEW CASE STUDY',
      subtitle: 'Short description of the campaign or project.',
      tag: 'CREATIVE DIRECTION',
      href: '/work',
      external: false,
      tilt: -1.5,
      drop: 0.08,
      palette: ['#1c1b1a', '#e33529', '#f3f3e9'],
      badge: 'NEW PROJECT',
      imageUrl: '',
    };
    onChange((p) => ({ ...p, projects: [...p.projects, newProj] }));
  };

  const moveProject = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.projects.length) return;
    onChange((p) => {
      const next = [...p.projects];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...p, projects: next };
    });
  };

  return (
    <>
      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Work Page & Showcase Headings</h3>
            <p className="adm-card-sub">Edit the Home work section title and /work kinetic ribbon typography.</p>
          </div>
        </div>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Home Work Heading Line 1</label>
            <input
              className="adm-input"
              value={draft.workPage.headingLine1}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  workPage: { ...p.workPage, headingLine1: e.target.value },
                }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Home Work Heading Line 2</label>
            <input
              className="adm-input"
              value={draft.workPage.headingLine2}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  workPage: { ...p.workPage, headingLine2: e.target.value },
                }))
              }
            />
          </div>
        </div>
        <div className="adm-grid-3">
          <div className="adm-field">
            <label>Work Wall Repeated Word</label>
            <input
              className="adm-input"
              value={draft.workPage.wallWord}
              onChange={(e) =>
                onChange((p) => ({ ...p, workPage: { ...p.workPage, wallWord: e.target.value } }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Ribbon Highlight Line 1</label>
            <input
              className="adm-input"
              value={draft.workPage.redLine1}
              onChange={(e) =>
                onChange((p) => ({ ...p, workPage: { ...p.workPage, redLine1: e.target.value } }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Ribbon Highlight Line 2</label>
            <input
              className="adm-input"
              value={draft.workPage.redLine2}
              onChange={(e) =>
                onChange((p) => ({ ...p, workPage: { ...p.workPage, redLine2: e.target.value } }))
              }
            />
          </div>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Portfolio Projects ({draft.projects.length})</h3>
            <p className="adm-card-sub">Edit, reorder, replace thumbnails, or add new portfolio projects.</p>
          </div>
          <button type="button" className="adm-btn adm-btn-primary adm-btn-sm" onClick={addProject}>
            + Add Project
          </button>
        </div>

        {draft.projects.map((proj, idx) => (
          <div key={proj.id} className="adm-item-card">
            <div className="adm-item-row">
              <strong>
                #{idx + 1} · {proj.title}
              </strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  disabled={idx === 0}
                  onClick={() => moveProject(idx, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  disabled={idx === draft.projects.length - 1}
                  onClick={() => moveProject(idx, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-danger adm-btn-sm"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      projects: p.projects.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Title</label>
                <input
                  className="adm-input"
                  value={proj.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      projects: p.projects.map((it, i) =>
                        i === idx ? { ...it, title: e.target.value } : it,
                      ),
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Category Tag</label>
                <input
                  className="adm-input"
                  value={proj.tag}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      projects: p.projects.map((it, i) =>
                        i === idx ? { ...it, tag: e.target.value } : it,
                      ),
                    }))
                  }
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Subtitle / Summary</label>
              <textarea
                className="adm-textarea"
                value={proj.subtitle}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    projects: p.projects.map((it, i) =>
                      i === idx ? { ...it, subtitle: e.target.value } : it,
                    ),
                  }))
                }
              />
            </div>

            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Destination Link</label>
                <input
                  className="adm-input"
                  value={proj.href}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      projects: p.projects.map((it, i) =>
                        i === idx ? { ...it, href: e.target.value } : it,
                      ),
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Artwork Badge Text</label>
                <input
                  className="adm-input"
                  value={proj.badge}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      projects: p.projects.map((it, i) =>
                        i === idx ? { ...it, badge: e.target.value } : it,
                      ),
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>External Link?</label>
                <label style={{ fontSize: 13, paddingTop: 6 }}>
                  <input
                    type="checkbox"
                    checked={Boolean(proj.external)}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        projects: p.projects.map((it, i) =>
                          i === idx ? { ...it, external: e.target.checked } : it,
                        ),
                      }))
                    }
                  />{' '}
                  Open in new tab
                </label>
              </div>
            </div>

            <ImageField
              label="Custom Thumbnail Image (optional — leave blank to keep bespoke SVG artwork)"
              value={proj.imageUrl || ''}
              folder="projects"
              onChange={(url) =>
                onChange((p) => ({
                  ...p,
                  projects: p.projects.map((it, i) => (i === idx ? { ...it, imageUrl: url } : it)),
                }))
              }
              onPickMedia={onPickMedia}
            />
          </div>
        ))}
      </div>
    </>
  );
};

export const AboutEditor: React.FC<EditorCommonProps> = ({
  draft,
  onChange,
  onPickMedia,
}) => {
  const addCorkItem = () => {
    const next: CmsCorkboardItem = {
      id: `cork-${Date.now()}`,
      kind: 'polaroid',
      title: 'NEW MEMORY',
      note: 'A short note on the polaroid.',
      x: 35,
      y: 35,
      rotate: -3,
      accent: '#e33529',
      bg: '#f3f3e9',
      imageUrl: '',
    };
    onChange((p) => ({
      ...p,
      about: { ...p.about, corkboardItems: [...p.about.corkboardItems, next] },
    }));
  };

  const addFilm = () => {
    const next: CmsFilmItem = {
      id: `film-${Date.now()}`,
      title: 'NEW FILM',
      year: '2026',
      director: 'Director Name',
      note: 'Why it dented me.',
      bg: '#1c1b1a',
      accent: '#e33529',
      posterUrl: '',
    };
    onChange((p) => ({
      ...p,
      about: { ...p.about, films: [...p.about.films, next] },
    }));
  };

  const addTimelinePoint = () => {
    const num = String(draft.about.timelinePoints.length + 1).padStart(2, '0');
    const next: CmsTimelinePoint = {
      id: `tl-${Date.now()}`,
      index: num,
      x: 50,
      y: 50,
      color: '#e33529',
      year: '2026',
      title: 'New Chapter',
      story: 'Describe this milestone or turning point.',
    };
    onChange((p) => ({
      ...p,
      about: { ...p.about, timelinePoints: [...p.about.timelinePoints, next] },
    }));
  };

  const addManifestoQuote = () => {
    const num = String(draft.about.manifestoQuotes.length + 1).padStart(3, '0');
    const next: CmsManifestoQuote = {
      index: num,
      text: 'New lesson learned along the way.',
    };
    onChange((p) => ({
      ...p,
      about: { ...p.about, manifestoQuotes: [...p.about.manifestoQuotes, next] },
    }));
  };

  return (
    <>
      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">About Video Hero & Constellation</h3>
            <p className="adm-card-sub">Edit split intro words, quote, video frame poster, and timeline quote.</p>
          </div>
        </div>

        <div className="adm-field">
          <label>Video Hero Words (5 words)</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {draft.about.videoHeroLines.map((word, idx) => (
              <input
                key={idx}
                className="adm-input"
                value={word}
                onChange={(e) => {
                  const next = [...draft.about.videoHeroLines] as [
                    string,
                    string,
                    string,
                    string,
                    string,
                  ];
                  next[idx] = e.target.value;
                  onChange((p) => ({ ...p, about: { ...p.about, videoHeroLines: next } }));
                }}
              />
            ))}
          </div>
        </div>

        <div className="adm-field">
          <label>Video Frame Left Quote</label>
          <input
            className="adm-input"
            value={draft.about.videoQuote}
            onChange={(e) =>
              onChange((p) => ({ ...p, about: { ...p.about, videoQuote: e.target.value } }))
            }
          />
        </div>

        <ImageField
          label="Video Frame Right Image / Poster (optional)"
          value={draft.about.videoPosterUrl}
          folder="about"
          onChange={(url) =>
            onChange((p) => ({ ...p, about: { ...p.about, videoPosterUrl: url } }))
          }
          onPickMedia={onPickMedia}
        />

        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Constellation Transition Line</label>
            <input
              className="adm-input"
              value={draft.about.constellationText}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  about: { ...p.about, constellationText: e.target.value },
                }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Mosaic Transition Line</label>
            <input
              className="adm-input"
              value={draft.about.mosaicText}
              onChange={(e) =>
                onChange((p) => ({ ...p, about: { ...p.about, mosaicText: e.target.value } }))
              }
            />
          </div>
        </div>

        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Timeline Quote</label>
            <textarea
              className="adm-textarea"
              value={draft.about.timelineQuote}
              onChange={(e) =>
                onChange((p) => ({ ...p, about: { ...p.about, timelineQuote: e.target.value } }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Timeline Attribution</label>
            <input
              className="adm-input"
              value={draft.about.timelineAuthor}
              onChange={(e) =>
                onChange((p) => ({ ...p, about: { ...p.about, timelineAuthor: e.target.value } }))
              }
            />
          </div>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Scrapbook Corkboard ({draft.about.corkboardItems.length})</h3>
            <p className="adm-card-sub">Customize polaroids, upload real photos, or edit notes.</p>
          </div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addCorkItem}>
            + Add Scrapbook Item
          </button>
        </div>

        <div className="adm-field">
          <label>Corkboard Heading</label>
          <input
            className="adm-input"
            value={draft.about.corkboardHeading}
            onChange={(e) =>
              onChange((p) => ({ ...p, about: { ...p.about, corkboardHeading: e.target.value } }))
            }
          />
        </div>

        {draft.about.corkboardItems.map((item, idx) => (
          <div key={item.id} className="adm-item-card">
            <div className="adm-item-row">
              <strong>
                {item.kind.toUpperCase()} · {item.title}
              </strong>
              <button
                type="button"
                className="adm-btn adm-btn-danger adm-btn-sm"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      corkboardItems: p.about.corkboardItems.filter((_, i) => i !== idx),
                    },
                  }))
                }
              >
                Delete
              </button>
            </div>
            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Title</label>
                <input
                  className="adm-input"
                  value={item.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        corkboardItems: p.about.corkboardItems.map((c, i) =>
                          i === idx ? { ...c, title: e.target.value } : c,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Caption / Note</label>
                <input
                  className="adm-input"
                  value={item.note}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        corkboardItems: p.about.corkboardItems.map((c, i) =>
                          i === idx ? { ...c, note: e.target.value } : c,
                        ),
                      },
                    }))
                  }
                />
              </div>
            </div>
            {(item.kind === 'polaroid' || item.kind === 'sticker') && (
              <ImageField
                label={item.kind === 'sticker' ? 'Sticker Image (optional)' : 'Polaroid Photo (optional)'}
                value={item.imageUrl || ''}
                folder="about"
                onChange={(url) =>
                  onChange((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      corkboardItems: p.about.corkboardItems.map((c, i) =>
                        i === idx ? { ...c, imageUrl: url } : c,
                      ),
                    },
                  }))
                }
                onPickMedia={onPickMedia}
              />
            )}
          </div>
        ))}
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Interactive Timeline Dots ({draft.about.timelinePoints.length})</h3>
            <p className="adm-card-sub">Edit milestone stories, years, and add or remove dots.</p>
          </div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addTimelinePoint}>
            + Add Milestone
          </button>
        </div>

        {draft.about.timelinePoints.map((pt, idx) => (
          <div key={pt.id} className="adm-item-card">
            <div className="adm-item-row">
              <strong>
                {pt.index} · {pt.title} ({pt.year})
              </strong>
              <button
                type="button"
                className="adm-btn adm-btn-danger adm-btn-sm"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      timelinePoints: p.about.timelinePoints.filter((_, i) => i !== idx),
                    },
                  }))
                }
              >
                Delete
              </button>
            </div>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Title</label>
                <input
                  className="adm-input"
                  value={pt.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        timelinePoints: p.about.timelinePoints.map((t, i) =>
                          i === idx ? { ...t, title: e.target.value } : t,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Year</label>
                <input
                  className="adm-input"
                  value={pt.year}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        timelinePoints: p.about.timelinePoints.map((t, i) =>
                          i === idx ? { ...t, year: e.target.value } : t,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Index</label>
                <input
                  className="adm-input"
                  value={pt.index}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        timelinePoints: p.about.timelinePoints.map((t, i) =>
                          i === idx ? { ...t, index: e.target.value } : t,
                        ),
                      },
                    }))
                  }
                />
              </div>
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label>Story Text</label>
              <textarea
                className="adm-textarea"
                value={pt.story}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      timelinePoints: p.about.timelinePoints.map((t, i) =>
                        i === idx ? { ...t, story: e.target.value } : t,
                      ),
                    },
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Cinema Museum ({draft.about.films.length})</h3>
            <p className="adm-card-sub">Edit film accordion titles and upload poster artwork.</p>
          </div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addFilm}>
            + Add Film
          </button>
        </div>

        <div className="adm-field">
          <label>Section Heading</label>
          <input
            className="adm-input"
            value={draft.about.filmsHeading}
            onChange={(e) =>
              onChange((p) => ({ ...p, about: { ...p.about, filmsHeading: e.target.value } }))
            }
          />
        </div>

        {draft.about.films.map((film, idx) => (
          <div key={film.id} className="adm-item-card">
            <div className="adm-item-row">
              <strong>{film.title}</strong>
              <button
                type="button"
                className="adm-btn adm-btn-danger adm-btn-sm"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      films: p.about.films.filter((_, i) => i !== idx),
                    },
                  }))
                }
              >
                Delete
              </button>
            </div>
            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Title</label>
                <input
                  className="adm-input"
                  value={film.title}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        films: p.about.films.map((f, i) =>
                          i === idx ? { ...f, title: e.target.value } : f,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Director</label>
                <input
                  className="adm-input"
                  value={film.director}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        films: p.about.films.map((f, i) =>
                          i === idx ? { ...f, director: e.target.value } : f,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <div className="adm-field">
                <label>Year</label>
                <input
                  className="adm-input"
                  value={film.year}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        films: p.about.films.map((f, i) =>
                          i === idx ? { ...f, year: e.target.value } : f,
                        ),
                      },
                    }))
                  }
                />
              </div>
            </div>
            <ImageField
              label="Poster Image (optional)"
              value={film.posterUrl || ''}
              folder="about"
              onChange={(url) =>
                onChange((p) => ({
                  ...p,
                  about: {
                    ...p.about,
                    films: p.about.films.map((f, i) =>
                      i === idx ? { ...f, posterUrl: url } : f,
                    ),
                  },
                }))
              }
              onPickMedia={onPickMedia}
            />
          </div>
        ))}
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Manifesto Lessons ({draft.about.manifestoQuotes.length})</h3>
          </div>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addManifestoQuote}>
            + Add Lesson
          </button>
        </div>
        <div className="adm-field">
          <label>Manifesto Heading</label>
          <input
            className="adm-input"
            value={draft.about.manifestoHeading}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                about: { ...p.about, manifestoHeading: e.target.value },
              }))
            }
          />
        </div>
        {draft.about.manifestoQuotes.map((q, idx) => (
          <div key={q.index + idx} style={{ display: 'flex', gap: 8, alignItems: 'end', marginBottom: 10 }}>
            <div className="adm-field" style={{ flex: 1, marginBottom: 0 }}>
              <label>{q.index}</label>
              <input
                className="adm-input"
                value={q.text}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    about: {
                      ...p.about,
                      manifestoQuotes: p.about.manifestoQuotes.map((mq, i) =>
                        i === idx ? { ...mq, text: e.target.value } : mq,
                      ),
                    },
                  }))
                }
              />
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-danger adm-btn-sm"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  about: {
                    ...p.about,
                    manifestoQuotes: p.about.manifestoQuotes.filter((_, i) => i !== idx),
                  },
                }))
              }
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </>
  );
};

export const GalleryPlaygroundEditor: React.FC<EditorCommonProps> = ({
  draft,
  onChange,
  onPickMedia,
}) => {
  const [brollSearch, setBrollSearch] = useState('');
  const [showAllBroll, setShowAllBroll] = useState(false);

  const addCustomBroll = () => {
    onPickMedia('b-roll', (url, asset) => {
      const next: CmsBRollCustomItem = {
        id: `broll-custom-${Date.now()}`,
        caption: asset?.original_name?.replace(/\.[^.]+$/, '') || 'New uploaded B-roll frame',
        imageUrl: url,
        w: asset?.width && asset.width > 0 ? asset.width : 400,
        h: asset?.height && asset.height > 0 ? asset.height : 500,
      };
      onChange((p) => ({
        ...p,
        broll: { ...p.broll, customItems: [next, ...(p.broll.customItems || [])] },
      }));
    });
  };

  const addScatterPhoto = () => {
    onPickMedia('playground', (url) => {
      const idx = draft.playground.scatterPhotos.length;
      const next: CmsPlaygroundScatterPhoto = {
        id: `sg-${Date.now()}`,
        label: `Portrait ${idx + 1}`,
        imageUrl: url,
        x: ((idx * 3.7) % 14) - 7,
        y: 8.5,
        r: ((idx % 3) - 1) * 0.9,
      };
      onChange((p) => ({
        ...p,
        playground: {
          ...p.playground,
          scatterPhotos: [...p.playground.scatterPhotos, next],
        },
      }));
    });
  };

  const addDeckCard = (deckIdx: number) => {
    onPickMedia('playground', (url, asset) => {
      const nextCard: CmsPlaygroundCard = {
        id: `card-${Date.now()}`,
        title: asset?.original_name?.replace(/\.[^.]+$/, '').toUpperCase() || 'NEW CARD',
        sub: 'Custom slide',
        imageUrl: url,
      };
      onChange((p) => ({
        ...p,
        playground: {
          ...p.playground,
          decks: p.playground.decks.map((d, di) =>
            di === deckIdx ? { ...d, cards: [...d.cards, nextCard] } : d,
          ),
        },
      }));
    });
  };

  const removedSet = new Set(draft.broll.removedDefaultIds || []);
  const brollQuery = brollSearch.trim().toLowerCase();
  const visibleBuiltinBroll = (
    brollQuery
      ? BROLL_ITEMS.filter(
          (item) =>
            item.caption.toLowerCase().includes(brollQuery) ||
            String(item.id).includes(brollQuery),
        )
      : showAllBroll
        ? BROLL_ITEMS
        : BROLL_ITEMS.slice(0, 12)
  );

  return (
    <>
      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">Playground — Films, Photography, Canva & Decks</h3>
            <p className="adm-card-sub">Edit YouTube videos, thumbnails, scatter photography, and decks.</p>
          </div>
        </div>

        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Short Film Caption</label>
            <input
              className="adm-input"
              value={draft.playground.shortFilmCaption}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, shortFilmCaption: e.target.value },
                }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Short Film YouTube Video ID</label>
            <input
              className="adm-input"
              value={draft.playground.shortFilmYoutubeId}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, shortFilmYoutubeId: e.target.value },
                }))
              }
            />
          </div>
        </div>

        <ImageField
          label="Short Film Thumbnail Image"
          value={draft.playground.shortFilmThumbUrl}
          folder="playground"
          onChange={(url) =>
            onChange((p) => ({
              ...p,
              playground: { ...p.playground, shortFilmThumbUrl: url },
            }))
          }
          onPickMedia={onPickMedia}
        />

        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Photography Section Note</label>
            <input
              className="adm-input"
              value={draft.playground.scatterNote}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, scatterNote: e.target.value },
                }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Photography Micro Label</label>
            <input
              className="adm-input"
              value={draft.playground.scatterShotLabel}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, scatterShotLabel: e.target.value },
                }))
              }
            />
          </div>
        </div>

        <div className="adm-grid-3">
          <div className="adm-field">
            <label>Canva Featured Note</label>
            <input
              className="adm-input"
              value={draft.playground.canvaNote}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, canvaNote: e.target.value },
                }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Canva Tag</label>
            <input
              className="adm-input"
              value={draft.playground.canvaTag}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, canvaTag: e.target.value },
                }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Canva Embed URL</label>
            <input
              className="adm-input"
              value={draft.playground.canvaEmbedUrl}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, canvaEmbedUrl: e.target.value },
                }))
              }
            />
          </div>
        </div>

        <ImageField
          label="Canva Portfolio Preview Cover (optional)"
          value={draft.playground.canvaCoverUrl}
          folder="playground"
          onChange={(url) =>
            onChange((p) => ({
              ...p,
              playground: { ...p.playground, canvaCoverUrl: url },
            }))
          }
          onPickMedia={onPickMedia}
        />

        <div className="adm-grid-2">
          <div className="adm-field">
            <label>Subtitles Section Heading</label>
            <input
              className="adm-input"
              value={draft.playground.subtitlesHeading}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, subtitlesHeading: e.target.value },
                }))
              }
            />
          </div>
          <div className="adm-field">
            <label>Amrak Documentary YouTube ID</label>
            <input
              className="adm-input"
              value={draft.playground.amrakYoutubeId}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  playground: { ...p.playground, amrakYoutubeId: e.target.value },
                }))
              }
            />
          </div>
        </div>

        <div className="adm-grid-2">
          <ImageField
            label="Amrak Documentary Thumbnail"
            value={draft.playground.amrakCreditsUrl}
            folder="playground"
            onChange={(url) =>
              onChange((p) => ({
                ...p,
                playground: { ...p.playground, amrakCreditsUrl: url },
              }))
            }
            onPickMedia={onPickMedia}
          />
          <ImageField
            label="Aegisub Workbench Screenshot"
            value={draft.playground.aegisubImageUrl}
            folder="playground"
            onChange={(url) =>
              onChange((p) => ({
                ...p,
                playground: { ...p.playground, aegisubImageUrl: url },
              }))
            }
            onPickMedia={onPickMedia}
          />
        </div>

        <div className="adm-item-row" style={{ margin: '14px 0 8px' }}>
          <h4 style={{ margin: 0, fontSize: 13.5 }}>
            Scatter Photography ({draft.playground.scatterPhotos.length})
          </h4>
          <button type="button" className="adm-btn adm-btn-sm" onClick={addScatterPhoto}>
            + Add Photo
          </button>
        </div>
        <div className="adm-grid-2">
          {draft.playground.scatterPhotos.map((sp, idx) => (
            <div key={sp.id} className="adm-item-card" style={{ marginBottom: 0 }}>
              <div className="adm-item-row">
                <strong>Photo #{idx + 1}</strong>
                <button
                  type="button"
                  className="adm-btn adm-btn-danger adm-btn-sm"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      playground: {
                        ...p.playground,
                        scatterPhotos: p.playground.scatterPhotos.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                >
                  Delete
                </button>
              </div>
              <div className="adm-field">
                <label>Label</label>
                <input
                  className="adm-input"
                  value={sp.label}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      playground: {
                        ...p.playground,
                        scatterPhotos: p.playground.scatterPhotos.map((it, i) =>
                          i === idx ? { ...it, label: e.target.value } : it,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <ImageField
                label="Replace Photo"
                value={sp.imageUrl}
                folder="playground"
                onChange={(url) =>
                  onChange((p) => ({
                    ...p,
                    playground: {
                      ...p.playground,
                      scatterPhotos: p.playground.scatterPhotos.map((it, i) =>
                        i === idx ? { ...it, imageUrl: url } : it,
                      ),
                    },
                  }))
                }
                onPickMedia={onPickMedia}
              />
            </div>
          ))}
        </div>

        <div style={{ marginTop: 18 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 13.5 }}>
            Album Decks & Carousels ({draft.playground.decks.length})
          </h4>
          {draft.playground.decks.map((deck, dIdx) => (
            <div key={deck.id} className="adm-item-card">
              <div className="adm-item-row">
                <strong>
                  Deck · {deck.title} ({deck.cards.length} cards)
                </strong>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  onClick={() => addDeckCard(dIdx)}
                >
                  + Add Card
                </button>
              </div>
              <div className="adm-field">
                <label>Deck Caption</label>
                <input
                  className="adm-input"
                  value={deck.caption}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      playground: {
                        ...p.playground,
                        decks: p.playground.decks.map((d, di) =>
                          di === dIdx ? { ...d, caption: e.target.value } : d,
                        ),
                      },
                    }))
                  }
                />
              </div>
              <div className="adm-grid-2">
                {deck.cards.map((card, cIdx) => (
                  <div key={card.id} className="adm-item-card" style={{ marginBottom: 0 }}>
                    <div className="adm-item-row">
                      <span style={{ fontSize: 12, fontWeight: 600 }}>
                        Card #{cIdx + 1} · {card.title}
                      </span>
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger adm-btn-sm"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            playground: {
                              ...p.playground,
                              decks: p.playground.decks.map((d, di) =>
                                di === dIdx
                                  ? { ...d, cards: d.cards.filter((_, ci) => ci !== cIdx) }
                                  : d,
                              ),
                            },
                          }))
                        }
                      >
                        Delete
                      </button>
                    </div>
                    <div className="adm-field">
                      <label>Card Title</label>
                      <input
                        className="adm-input"
                        value={card.title}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            playground: {
                              ...p.playground,
                              decks: p.playground.decks.map((d, di) =>
                                di === dIdx
                                  ? {
                                      ...d,
                                      cards: d.cards.map((c, ci) =>
                                        ci === cIdx ? { ...c, title: e.target.value } : c,
                                      ),
                                    }
                                  : d,
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <ImageField
                      label="Card Image"
                      value={card.imageUrl}
                      folder="playground"
                      onChange={(url) =>
                        onChange((p) => ({
                          ...p,
                          playground: {
                            ...p.playground,
                            decks: p.playground.decks.map((d, di) =>
                              di === dIdx
                                ? {
                                    ...d,
                                    cards: d.cards.map((c, ci) =>
                                      ci === cIdx ? { ...c, imageUrl: url } : c,
                                    ),
                                  }
                                : d,
                            ),
                          },
                        }))
                      }
                      onPickMedia={onPickMedia}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h3 className="adm-card-title">B-Roll Wall Gallery</h3>
            <p className="adm-card-sub">
              Upload new B-roll photos or override/hide built-in clips from the 114-frame reel.
            </p>
          </div>
          <button type="button" className="adm-btn adm-btn-primary adm-btn-sm" onClick={addCustomBroll}>
            + Upload & Add B-Roll Photo
          </button>
        </div>

        {(draft.broll.customItems || []).length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div className="adm-label" style={{ marginBottom: 8 }}>
              Custom Uploaded B-Roll Clips ({draft.broll.customItems.length})
            </div>
            {draft.broll.customItems.map((item, idx) => (
              <div key={item.id} className="adm-item-card">
                <div className="adm-item-row">
                  <strong>Custom Clip #{idx + 1}</strong>
                  <button
                    type="button"
                    className="adm-btn adm-btn-danger adm-btn-sm"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        broll: {
                          ...p.broll,
                          customItems: p.broll.customItems.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
                <div className="adm-field">
                  <label>Caption</label>
                  <input
                    className="adm-input"
                    value={item.caption}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        broll: {
                          ...p.broll,
                          customItems: p.broll.customItems.map((c, i) =>
                            i === idx ? { ...c, caption: e.target.value } : c,
                          ),
                        },
                      }))
                    }
                  />
                </div>
                <ImageField
                  label="Photo URL"
                  value={item.imageUrl}
                  folder="b-roll"
                  onChange={(url) =>
                    onChange((p) => ({
                      ...p,
                      broll: {
                        ...p.broll,
                        customItems: p.broll.customItems.map((c, i) =>
                          i === idx ? { ...c, imageUrl: url } : c,
                        ),
                      },
                    }))
                  }
                  onPickMedia={onPickMedia}
                />
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 10,
          }}
        >
          <div className="adm-label" style={{ marginBottom: 0 }}>
            Built-In B-Roll Frames ({visibleBuiltinBroll.length} of {BROLL_ITEMS.length})
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="search"
              className="adm-input"
              style={{ width: 210, padding: '5px 9px', fontSize: 12 }}
              placeholder="Filter frames by caption or #…"
              value={brollSearch}
              onChange={(e) => setBrollSearch(e.target.value)}
            />
            {!brollQuery && (
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={() => setShowAllBroll((v) => !v)}
              >
                {showAllBroll ? 'Show First 12' : 'Show All 114'}
              </button>
            )}
          </div>
        </div>
        <div className="adm-media-grid">
          {visibleBuiltinBroll.map((item) => {
            const ov = draft.broll.overrides?.[String(item.id)];
            const isHidden = removedSet.has(item.id);
            const src = ov?.imageUrl || getBrollSvgUri(item);
            return (
              <div key={item.id} className="adm-media-tile" style={{ opacity: isHidden ? 0.45 : 1 }}>
                <div className="adm-media-thumb">
                  <img src={src} alt={item.caption} />
                </div>
                <div className="adm-media-body">
                  <input
                    className="adm-input"
                    style={{ fontSize: 11.5, padding: '5px 8px' }}
                    value={ov?.caption || item.caption}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        broll: {
                          ...p.broll,
                          overrides: {
                            ...p.broll.overrides,
                            [String(item.id)]: { ...ov, caption: e.target.value },
                          },
                        },
                      }))
                    }
                  />
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button
                      type="button"
                      className="adm-btn adm-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() =>
                        onPickMedia('b-roll', (url) =>
                          onChange((p) => ({
                            ...p,
                            broll: {
                              ...p.broll,
                              overrides: {
                                ...p.broll.overrides,
                                [String(item.id)]: { ...ov, imageUrl: url },
                              },
                            },
                          })),
                        )
                      }
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-sm"
                      onClick={() =>
                        onChange((p) => {
                          const cur = new Set(p.broll.removedDefaultIds || []);
                          if (cur.has(item.id)) cur.delete(item.id);
                          else cur.add(item.id);
                          return {
                            ...p,
                            broll: { ...p.broll, removedDefaultIds: Array.from(cur) },
                          };
                        })
                      }
                    >
                      {isHidden ? 'Restore' : 'Hide'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export const SectionsLayoutEditor: React.FC<EditorCommonProps> = ({ draft, onChange }) => {
  const labels: Record<HomeSectionId, string> = {
    hero: '1. Hero Portrait & Typewriter Intro',
    quote: '2. Ex-Boss Quote & Scribbles',
    person: '3. Capabilities Split Scroll',
    work: '4. Work Collage Showcase',
    faqs: '5. Before You Ask (FAQs)',
    hire: '6. Hire Your Unfair Advantage CTA',
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.homeSectionOrder.length) return;
    onChange((p) => {
      const next = [...p.homeSectionOrder];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...p, homeSectionOrder: next };
    });
  };

  const toggleVisible = (id: HomeSectionId) => {
    onChange((p) => {
      const hidden = new Set(p.hiddenHomeSections);
      if (hidden.has(id)) hidden.delete(id);
      else hidden.add(id);
      return { ...p, hiddenHomeSections: Array.from(hidden) };
    });
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <div>
          <h3 className="adm-card-title">Homepage Section Reorder & Visibility</h3>
          <p className="adm-card-sub">
            Reorder homepage sections or temporarily hide any block without deleting its content.
          </p>
        </div>
      </div>

      {draft.homeSectionOrder.map((id, idx) => {
        const isHidden = draft.hiddenHomeSections.includes(id);
        return (
          <div key={id} className="adm-item-card" style={{ opacity: isHidden ? 0.6 : 1 }}>
            <div className="adm-item-row" style={{ marginBottom: 0 }}>
              <div>
                <strong>{labels[id] || id}</strong>
                <div style={{ fontSize: 12, color: 'var(--adm-text-muted)' }}>
                  {isHidden ? 'Hidden from public homepage' : 'Visible on live homepage'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                >
                  Move Up
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm"
                  disabled={idx === draft.homeSectionOrder.length - 1}
                  onClick={() => move(idx, 1)}
                >
                  Move Down
                </button>
                <button
                  type="button"
                  className={`adm-btn adm-btn-sm${isHidden ? ' adm-btn-primary' : ''}`}
                  onClick={() => toggleVisible(id)}
                >
                  {isHidden ? 'Show Section' : 'Hide Section'}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const NavigationFooterEditor: React.FC<EditorCommonProps> = ({ draft, onChange }) => (
  <>
    <div className="adm-card">
      <div className="adm-card-head">
        <div>
          <h3 className="adm-card-title">Branding & Badge Settings</h3>
        </div>
      </div>
      <div className="adm-grid-2">
        <div className="adm-field">
          <label>Brand Logo Word</label>
          <input
            className="adm-input"
            value={draft.branding.logoName}
            onChange={(e) =>
              onChange((p) => ({ ...p, branding: { ...p.branding, logoName: e.target.value } }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Copyright Notice</label>
          <input
            className="adm-input"
            value={draft.branding.copyright}
            onChange={(e) =>
              onChange((p) => ({ ...p, branding: { ...p.branding, copyright: e.target.value } }))
            }
          />
        </div>
      </div>
      <div className="adm-grid-2">
        <div className="adm-field">
          <label>Handmade Credit Label</label>
          <input
            className="adm-input"
            value={draft.branding.handmadeLabel}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                branding: { ...p.branding, handmadeLabel: e.target.value },
              }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Awwwards Link URL</label>
          <input
            className="adm-input"
            value={draft.branding.awwwardsUrl}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                branding: { ...p.branding, awwwardsUrl: e.target.value },
              }))
            }
          />
        </div>
      </div>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <input
          type="checkbox"
          checked={draft.branding.showAwwwardsBadge}
          onChange={(e) =>
            onChange((p) => ({
              ...p,
              branding: { ...p.branding, showAwwwardsBadge: e.target.checked },
            }))
          }
        />
        Display floating Awwwards Nominee ribbon
      </label>
    </div>

    <div className="adm-card">
      <div className="adm-card-head">
        <div>
          <h3 className="adm-card-title">Navigation Menu Links</h3>
        </div>
        <button
          type="button"
          className="adm-btn adm-btn-sm"
          onClick={() =>
            onChange((p) => ({
              ...p,
              navigation: {
                ...p.navigation,
                links: [
                  ...p.navigation.links,
                  { id: `nav-${Date.now()}`, label: 'new page', to: '/work', visible: true },
                ],
              },
            }))
          }
        >
          + Add Menu Item
        </button>
      </div>
      {draft.navigation.links.map((item, idx) => (
        <div key={item.id || idx} className="adm-item-card">
          <div className="adm-grid-3" style={{ alignItems: 'end' }}>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label>Label</label>
              <input
                className="adm-input"
                value={item.label}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    navigation: {
                      ...p.navigation,
                      links: p.navigation.links.map((l, i) =>
                        i === idx ? { ...l, label: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
            </div>
            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label>Route / Path</label>
              <input
                className="adm-input"
                value={item.to}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    navigation: {
                      ...p.navigation,
                      links: p.navigation.links.map((l, i) =>
                        i === idx ? { ...l, to: e.target.value } : l,
                      ),
                    },
                  }))
                }
              />
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label style={{ fontSize: 12.5 }}>
                <input
                  type="checkbox"
                  checked={item.visible}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      navigation: {
                        ...p.navigation,
                        links: p.navigation.links.map((l, i) =>
                          i === idx ? { ...l, visible: e.target.checked } : l,
                        ),
                      },
                    }))
                  }
                />{' '}
                Visible
              </label>
              <button
                type="button"
                className="adm-btn adm-btn-danger adm-btn-sm"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    navigation: {
                      ...p.navigation,
                      links: p.navigation.links.filter((_, i) => i !== idx),
                    },
                  }))
                }
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="adm-card">
      <div className="adm-card-head">
        <div>
          <h3 className="adm-card-title">Contact Info, Footer & Social Links</h3>
        </div>
        <button
          type="button"
          className="adm-btn adm-btn-sm"
          onClick={() =>
            onChange((p) => ({
              ...p,
              navigation: {
                ...p.navigation,
                socials: [...p.navigation.socials, { label: 'SOCIAL', href: 'https://' }],
              },
            }))
          }
        >
          + Add Social
        </button>
      </div>

      <div className="adm-grid-2">
        <div className="adm-field">
          <label>Contact Email (Footer & Envelope)</label>
          <input
            className="adm-input"
            value={draft.footer.contactEmail}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                footer: { ...p.footer, contactEmail: e.target.value },
              }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Conversation Lead Copy</label>
          <input
            className="adm-input"
            value={draft.footer.conversationLead}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                footer: { ...p.footer, conversationLead: e.target.value },
              }))
            }
          />
        </div>
      </div>

      <div className="adm-grid-2">
        <div className="adm-field">
          <label>Subpage Footer Tagline</label>
          <input
            className="adm-input"
            value={draft.footer.tagline}
            onChange={(e) =>
              onChange((p) => ({ ...p, footer: { ...p.footer, tagline: e.target.value } }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Back To Top Label</label>
          <input
            className="adm-input"
            value={draft.footer.backToTopLabel}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                footer: { ...p.footer, backToTopLabel: e.target.value },
              }))
            }
          />
        </div>
      </div>

      {draft.navigation.socials.map((soc, idx) => (
        <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <input
            className="adm-input"
            style={{ width: 160 }}
            value={soc.label}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                navigation: {
                  ...p.navigation,
                  socials: p.navigation.socials.map((s, i) =>
                    i === idx ? { ...s, label: e.target.value } : s,
                  ),
                },
              }))
            }
          />
          <input
            className="adm-input"
            value={soc.href}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                navigation: {
                  ...p.navigation,
                  socials: p.navigation.socials.map((s, i) =>
                    i === idx ? { ...s, href: e.target.value } : s,
                  ),
                },
              }))
            }
          />
          <button
            type="button"
            className="adm-btn adm-btn-danger adm-btn-sm"
            onClick={() =>
              onChange((p) => ({
                ...p,
                navigation: {
                  ...p.navigation,
                  socials: p.navigation.socials.filter((_, i) => i !== idx),
                },
              }))
            }
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  </>
);
