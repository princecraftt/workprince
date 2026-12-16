import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { SiteContent } from '../types/cms';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mergeSiteContent(
  defaults: SiteContent,
  incoming: unknown,
): SiteContent {
  if (!isPlainObject(incoming)) return defaults;

  function mergeNode(base: unknown, patch: unknown): unknown {
    if (patch === undefined || patch === null) return base;
    if (Array.isArray(base)) {
      return Array.isArray(patch) ? patch : base;
    }
    if (isPlainObject(base) && isPlainObject(patch)) {
      const out: Record<string, unknown> = { ...base };
      for (const [k, v] of Object.entries(patch)) {
        out[k] = k in base ? mergeNode(base[k], v) : v;
      }
      return out;
    }
    return patch;
  }

  return mergeNode(defaults, incoming) as SiteContent;
}

interface CmsContextValue {
  content: SiteContent;
  isPreview: boolean;
  inspectMode: boolean;
  selectedEditPath: string | null;
  loaded: boolean;
  refreshPublished: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue>({
  content: DEFAULT_SITE_CONTENT,
  isPreview: false,
  inspectMode: false,
  selectedEditPath: null,
  loaded: false,
  refreshPublished: async () => {},
});

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const isPreview = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('preview') === 'draft';
  }, []);

  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loaded, setLoaded] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
  const [selectedEditPath, setSelectedEditPath] = useState<string | null>(null);

  const isStaticHost =
    import.meta.env.VITE_STATIC_MODE === 'true' ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'));

  const loadContent = useCallback(async () => {
    if (isStaticHost && !isPreview) {
      setLoaded(true);
      return;
    }
    try {
      const endpoint = isPreview ? '/api/content/draft' : '/api/content/published';
      const res = await fetch(endpoint, { credentials: 'include' });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) return;
      const data = await res.json();
      const raw = isPreview ? data.draft : data.content;
      if (raw) {
        setContent(mergeSiteContent(DEFAULT_SITE_CONTENT, raw));
      }
    } catch {
      // Fall back to default content if API is unreachable during static hosting
    } finally {
      setLoaded(true);
    }
  }, [isPreview, isStaticHost]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  // Listen for published broadcasts from Admin Panel in other tabs/windows
  useEffect(() => {
    if (isPreview || typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('workprince-cms');
    ch.onmessage = (ev) => {
      if (ev.data?.type === 'CMS_PUBLISHED') {
        void loadContent();
      }
    };
    return () => ch.close();
  }, [isPreview, loadContent]);

  // Live preview postMessage bridge when embedded inside Admin Visual Builder
  useEffect(() => {
    if (!isPreview) return;
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const data = ev.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'CMS_PREVIEW_STATE') {
        if (data.content) {
          setContent(mergeSiteContent(DEFAULT_SITE_CONTENT, data.content));
        }
        if (typeof data.inspectMode === 'boolean') {
          setInspectMode(data.inspectMode);
        }
        if ('selectedPath' in data) {
          setSelectedEditPath(data.selectedPath || null);
        }
      } else if (data.type === 'CMS_INSPECT_MODE') {
        setInspectMode(Boolean(data.enabled));
      }
    };
    window.addEventListener('message', onMessage);
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'CMS_PREVIEW_READY' }, window.location.origin);
    }
    return () => window.removeEventListener('message', onMessage);
  }, [isPreview]);

  // Click-to-edit visual inspector overlay inside preview iframe
  useEffect(() => {
    if (!isPreview || !inspectMode) return;

    let hoveredEl: HTMLElement | null = null;
    const clearHover = () => {
      if (hoveredEl) {
        hoveredEl.style.outline = hoveredEl.dataset.prevOutline || '';
        hoveredEl.style.outlineOffset = hoveredEl.dataset.prevOutlineOffset || '';
        delete hoveredEl.dataset.prevOutline;
        delete hoveredEl.dataset.prevOutlineOffset;
        hoveredEl = null;
      }
    };

    const findEditable = (target: EventTarget | null): HTMLElement | null => {
      if (!(target instanceof Element)) return null;
      return target.closest('[data-cms-path]') as HTMLElement | null;
    };

    const onMouseOver = (e: MouseEvent) => {
      const el = findEditable(e.target);
      if (el === hoveredEl) return;
      clearHover();
      if (el) {
        el.dataset.prevOutline = el.style.outline;
        el.dataset.prevOutlineOffset = el.style.outlineOffset;
        el.style.outline = '2px dashed #4a6cf7';
        el.style.outlineOffset = '4px';
        hoveredEl = el;
      }
    };

    const onClick = (e: MouseEvent) => {
      const el = findEditable(e.target);
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      const cmsPath = el.getAttribute('data-cms-path');
      if (cmsPath && window.parent !== window) {
        setSelectedEditPath(cmsPath);
        window.parent.postMessage(
          { type: 'CMS_ELEMENT_CLICK', path: cmsPath },
          window.location.origin,
        );
      }
    };

    document.addEventListener('mouseover', onMouseOver, true);
    document.addEventListener('click', onClick, true);
    return () => {
      clearHover();
      document.removeEventListener('mouseover', onMouseOver, true);
      document.removeEventListener('click', onClick, true);
    };
  }, [isPreview, inspectMode]);

  // Sync dynamic SEO title and meta description on public pages
  useEffect(() => {
    if (window.location.pathname.startsWith('/admin')) return;
    if (content.seo.siteTitle) {
      document.title = content.seo.siteTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && content.seo.metaDescription) {
      metaDesc.setAttribute('content', content.seo.metaDescription);
    }
  }, [content.seo.siteTitle, content.seo.metaDescription]);

  const value = useMemo<CmsContextValue>(
    () => ({
      content,
      isPreview,
      inspectMode,
      selectedEditPath,
      loaded,
      refreshPublished: loadContent,
    }),
    [content, isPreview, inspectMode, selectedEditPath, loaded, loadContent],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
};

export function useCms(): CmsContextValue {
  return useContext(CmsContext);
}
