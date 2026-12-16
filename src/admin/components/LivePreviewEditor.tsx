import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { MediaAsset, SiteContent } from '../../types/cms';
import {
  AboutEditor,
  GalleryPlaygroundEditor,
  HeroQuoteEditor,
  NavigationFooterEditor,
  ProjectsWorkEditor,
  SectionsLayoutEditor,
  ServicesFaqsHireEditor,
} from './SectionEditors';

interface LivePreviewEditorProps {
  draft: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
  onPickMedia: (folder: string, cb: (url: string, asset?: MediaAsset) => void) => void;
}

type InspectorGroup =
  | 'hero'
  | 'services'
  | 'projects'
  | 'about'
  | 'gallery'
  | 'sections'
  | 'navigation';

const PREVIEW_ROUTES: Array<{ route: string; label: string; defaultGroup: InspectorGroup }> = [
  { route: '/', label: 'Home (/)', defaultGroup: 'hero' },
  { route: '/work', label: 'Work (/work)', defaultGroup: 'projects' },
  { route: '/about', label: 'About (/about)', defaultGroup: 'about' },
  { route: '/playground', label: 'Playground (/playground)', defaultGroup: 'gallery' },
  { route: '/b-roll', label: 'B-Roll (/b-roll)', defaultGroup: 'gallery' },
];

function mapCmsPathToGroup(path: string): InspectorGroup {
  if (path.startsWith('hero') || path.startsWith('quote')) return 'hero';
  if (path.startsWith('projects') || path.startsWith('workPage')) return 'projects';
  if (path.startsWith('services') || path.startsWith('faqs') || path.startsWith('hire')) {
    return 'services';
  }
  if (path.startsWith('about')) return 'about';
  if (path.startsWith('playground') || path.startsWith('broll')) return 'gallery';
  if (path.startsWith('footer') || path.startsWith('navigation') || path.startsWith('branding')) {
    return 'navigation';
  }
  return 'hero';
}

export const LivePreviewEditor: React.FC<LivePreviewEditorProps> = ({
  draft,
  onChange,
  onPickMedia,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [route, setRoute] = useState('/');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [inspectMode, setInspectMode] = useState(true);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [inspectorGroup, setInspectorGroup] = useState<InspectorGroup>('hero');
  const [previewReady, setPreviewReady] = useState(false);

  const iframeSrc = useMemo(() => {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
    return `${base}${route}?preview=draft`;
  }, [route]);

  // Listen for iframe readiness and clicked elements in Click-to-Edit mode
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data?.type === 'CMS_PREVIEW_READY') {
        setPreviewReady(true);
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: 'CMS_PREVIEW_STATE',
            content: draft,
            inspectMode,
            selectedPath,
          },
          window.location.origin,
        );
      } else if (ev.data?.type === 'CMS_ELEMENT_CLICK') {
        const cmsPath = String(ev.data.path || '');
        setSelectedPath(cmsPath);
        setInspectorGroup(mapCmsPathToGroup(cmsPath));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [draft, inspectMode, selectedPath]);

  // Push every live draft edit straight into the iframe preview
  useEffect(() => {
    if (!previewReady) return;
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: 'CMS_PREVIEW_STATE',
        content: draft,
        inspectMode,
        selectedPath,
      },
      window.location.origin,
    );
  }, [draft, inspectMode, selectedPath, previewReady]);

  const frameWidth =
    viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '768px' : '390px';

  return (
    <div className="adm-visual-wrap">
      {/* Left: Live Embedded Website Preview */}
      <div className="adm-preview-pane">
        <div className="adm-preview-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <label htmlFor="preview-route-select" style={{ fontSize: 12, fontWeight: 600 }}>
              Page:
            </label>
            <select
              id="preview-route-select"
              className="adm-select"
              style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
              value={route}
              onChange={(e) => {
                const next = e.target.value;
                setPreviewReady(false);
                setRoute(next);
                const found = PREVIEW_ROUTES.find((r) => r.route === next);
                if (found) setInspectorGroup(found.defaultGroup);
              }}
            >
              {PREVIEW_ROUTES.map((r) => (
                <option key={r.route} value={r.route}>
                  {r.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`adm-btn adm-btn-sm${inspectMode ? ' adm-btn-primary' : ''}`}
              onClick={() => setInspectMode((v) => !v)}
              title="When enabled, clicking any headline, image, or card in the preview opens its editor."
            >
              {inspectMode ? 'Click-to-Edit: ON' : 'Click-to-Edit: OFF'}
            </button>
          </div>

          <div className="adm-viewport-group" role="group" aria-label="Preview viewport size">
            <button
              type="button"
              className={`adm-vp-btn${viewport === 'desktop' ? ' is-active' : ''}`}
              onClick={() => setViewport('desktop')}
            >
              Desktop
            </button>
            <button
              type="button"
              className={`adm-vp-btn${viewport === 'tablet' ? ' is-active' : ''}`}
              onClick={() => setViewport('tablet')}
            >
              Tablet (768px)
            </button>
            <button
              type="button"
              className={`adm-vp-btn${viewport === 'mobile' ? ' is-active' : ''}`}
              onClick={() => setViewport('mobile')}
            >
              Mobile (390px)
            </button>
          </div>
        </div>

        <div className="adm-preview-stage">
          <div className="adm-iframe-frame" style={{ width: frameWidth, maxWidth: '100%' }}>
            <iframe
              ref={iframeRef}
              key={iframeSrc}
              src={iframeSrc}
              title="Live Website Content Preview"
            />
          </div>
        </div>
      </div>

      {/* Right: Contextual Inspector Panel */}
      <div className="adm-inspector-pane">
        <div
          style={{
            padding: '12px 14px',
            borderBottom: '1px solid var(--adm-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 13.5 }}>Inspector</strong>
            {selectedPath && (
              <span className="admin-badge" title={selectedPath}>
                {selectedPath}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(
              [
                ['hero', 'Hero & Quote'],
                ['services', 'Services & FAQs'],
                ['projects', 'Projects'],
                ['about', 'About'],
                ['gallery', 'Gallery'],
                ['sections', 'Layout'],
                ['navigation', 'Nav & Footer'],
              ] as Array<[InspectorGroup, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`adm-btn adm-btn-sm${inspectorGroup === key ? ' adm-btn-primary' : ''}`}
                onClick={() => setInspectorGroup(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="adm-inspector-scroll">
          {inspectorGroup === 'hero' && (
            <HeroQuoteEditor draft={draft} onChange={onChange} onPickMedia={onPickMedia} />
          )}
          {inspectorGroup === 'services' && (
            <ServicesFaqsHireEditor draft={draft} onChange={onChange} onPickMedia={onPickMedia} />
          )}
          {inspectorGroup === 'projects' && (
            <ProjectsWorkEditor draft={draft} onChange={onChange} onPickMedia={onPickMedia} />
          )}
          {inspectorGroup === 'about' && (
            <AboutEditor draft={draft} onChange={onChange} onPickMedia={onPickMedia} />
          )}
          {inspectorGroup === 'gallery' && (
            <GalleryPlaygroundEditor draft={draft} onChange={onChange} onPickMedia={onPickMedia} />
          )}
          {inspectorGroup === 'sections' && (
            <SectionsLayoutEditor draft={draft} onChange={onChange} onPickMedia={onPickMedia} />
          )}
          {inspectorGroup === 'navigation' && (
            <NavigationFooterEditor draft={draft} onChange={onChange} onPickMedia={onPickMedia} />
          )}
        </div>
      </div>
    </div>
  );
};
