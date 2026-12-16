import type {
  ContactMessage,
  MediaAsset,
  RevisionItem,
  SiteContent,
} from '../types/cms';

export interface AdminUser {
  id: number;
  email: string;
  name: string;
}

export interface DraftPayload {
  draft: SiteContent;
  published: SiteContent;
  hasUnpublishedChanges: boolean;
  updatedAt: string;
  publishedAt: string | null;
  version: number;
}

export interface StatsPayload {
  version: number;
  updatedAt: string;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
  counts: {
    projects: number;
    broll: number;
    skills: number;
    faqs: number;
    films: number;
    media: number;
    mediaBytes: number;
    unreadMessages: number;
  };
  recentRevisions: Array<{
    id: number;
    action: string;
    summary: string;
    created_at: string;
  }>;
}

async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    ...init,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const adminApi = {
  getSession: () =>
    apiFetch<{ authenticated: boolean; admin: AdminUser }>('/api/auth/me'),

  login: (username: string, password: string) =>
    apiFetch<{ admin: AdminUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  logout: () =>
    apiFetch<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch<{ ok: boolean }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  getDraftState: () => apiFetch<DraftPayload>('/api/content/draft'),

  saveDraft: (content: SiteContent, summary: string) =>
    apiFetch<{
      ok: boolean;
      updatedAt: string;
      version: number;
      hasUnpublishedChanges: boolean;
    }>('/api/content/draft', {
      method: 'PUT',
      body: JSON.stringify({ content, summary }),
    }),

  publish: (content: SiteContent, summary?: string) =>
    apiFetch<{
      ok: boolean;
      publishedAt: string;
      version: number;
      hasUnpublishedChanges: boolean;
    }>('/api/content/publish', {
      method: 'POST',
      body: JSON.stringify({ content, summary }),
    }),

  discardDraft: () =>
    apiFetch<{
      ok: boolean;
      draft: SiteContent;
      version: number;
      hasUnpublishedChanges: boolean;
    }>('/api/content/discard', {
      method: 'POST',
    }),

  listMedia: (folder?: string) =>
    apiFetch<{
      items: MediaAsset[];
      folders: Array<{ folder: string; count: number }>;
    }>(
      folder && folder !== 'all'
        ? `/api/media?folder=${encodeURIComponent(folder)}`
        : '/api/media',
    ),

  uploadMedia: (payload: {
    filename: string;
    mimeType: string;
    dataBase64: string;
    folder: string;
    width: number;
    height: number;
  }) =>
    apiFetch<{ asset: MediaAsset }>('/api/media/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  moveMedia: (id: string, folder: string) =>
    apiFetch<{ asset: MediaAsset }>(`/api/media/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ folder }),
    }),

  deleteMedia: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listRevisions: () =>
    apiFetch<{ revisions: RevisionItem[] }>('/api/revisions'),

  restoreRevision: (id: number) =>
    apiFetch<{ ok: boolean; draft: SiteContent }>(
      `/api/revisions/${id}/restore`,
      { method: 'POST' },
    ),

  listMessages: () =>
    apiFetch<{ messages: ContactMessage[] }>('/api/contact'),

  markMessageRead: (id: number, is_read: boolean) =>
    apiFetch<{ ok: boolean }>(`/api/contact/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_read }),
    }),

  deleteMessage: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/contact/${id}`, {
      method: 'DELETE',
    }),

  submitContact: (payload: { name: string; email: string; message: string }) =>
    apiFetch<{ ok: boolean }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getStats: () => apiFetch<StatsPayload>('/api/stats'),
};
