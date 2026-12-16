import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { SiteContent } from '../types/cms';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { adminApi } from '../lib/adminApi';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { resolveAssetUrl } from '../lib/assetUrl';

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

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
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
  const lastSerializedRef = useRef<string>(JSON.stringify(DEFAULT_SITE_CONTENT));
  const lastFetchTsRef = useRef<number>(0);

  const applyMergedContent = useCallback((incoming: unknown) => {
    const merged = mergeSiteContent(DEFAULT_SITE_CONTENT, incoming);
    const serialized = JSON.stringify(merged);
    if (serialized !== lastSerializedRef.current) {
      lastSerializedRef.current = serialized;
      setContent(merged);
    }
  }, []);

  const loadContent = useCallback(async (force = false) => {
    if (!isSupabaseConfigured) {
      setLoaded(true);
      return;
    }
    const now = Date.now();
    if (!force && now - lastFetchTsRef.current < 15000) {
      return;
    }
    lastFetchTsRef.current = now;
    try {
      if (isPreview) {
        const res = await adminApi.getDraftState();
        if (res.draft) {
          applyMergedContent(res.draft);
        }
      } else {
        const res = await adminApi.getPublishedContent();
        if (res.content) {
          applyMergedContent(res.content);
        }
      }
    } catch {
      // Fall back to default content if table isn't seeded or network is offline
    } finally {
      setLoaded(true);
    }
  }, [isPreview, applyMergedContent]);

  useEffect(() => {
    void loadContent(true);
  }, [loadContent]);

  // Listen for published broadcasts, tab visibility, and Supabase Realtime updates
  useEffect(() => {
    if (isPreview) return;

    const ch =
      typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel('workprince-cms')
        : null;
    if (ch) {
      ch.onmessage = (ev) => {
        if (ev.data?.type === 'CMS_PUBLISHED') {
          void loadContent(true);
        }
      };
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void loadContent(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const pollId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadContent(false);
      }
    }, 120000);

    const rtChannel = supabase
      ? supabase
          .channel('site_published_live_sync')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'site_published',
              filter: 'id=eq.1',
            },
            (payload) => {
              const row = payload.new as { content_json?: unknown } | undefined;
              if (row?.content_json) {
                applyMergedContent(row.content_json);
              } else {
                void loadContent(true);
              }
            },
          )
          .subscribe()
      : null;

    return () => {
      ch?.close();
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(pollId);
      if (rtChannel && supabase) {
        void supabase.removeChannel(rtChannel);
      }
    };
  }, [isPreview, loadContent, applyMergedContent]);

  // Live preview postMessage bridge when embedded inside Admin Visual Builder
  useEffect(() => {
    if (!isPreview) return;
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const data = ev.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'CMS_PREVIEW_STATE') {
        if (data.content) {
          applyMergedContent(data.content);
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

  // Sync dynamic SEO title, meta description & Open Graph tags on public pages
  useEffect(() => {
    if (window.location.pathname.includes('/admin')) return;
    if (content.seo.siteTitle) {
      document.title = content.seo.siteTitle;
      upsertMetaTag('property', 'og:title', content.seo.siteTitle);
    }
    if (content.seo.metaDescription) {
      upsertMetaTag('name', 'description', content.seo.metaDescription);
      upsertMetaTag('property', 'og:description', content.seo.metaDescription);
    }
    if (content.seo.ogImageUrl) {
      upsertMetaTag(
        'property',
        'og:image',
        new URL(resolveAssetUrl(content.seo.ogImageUrl), window.location.origin).toString(),
      );
    }
  }, [content.seo.siteTitle, content.seo.metaDescription, content.seo.ogImageUrl]);

  const value = useMemo<CmsContextValue>(
    () => ({
      content,
      isPreview,
      inspectMode,
      selectedEditPath,
      loaded,
      refreshPublished: () => loadContent(true),
    }),
    [content, isPreview, inspectMode, selectedEditPath, loaded, loadContent],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
};

export function useCms(): CmsContextValue {
  return useContext(CmsContext);
}
