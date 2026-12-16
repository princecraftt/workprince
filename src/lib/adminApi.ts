import type {
  ContactMessage,
  MediaAsset,
  RevisionItem,
  SiteContent,
} from '../types/cms';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { isSupabaseConfigured, requireSupabase } from './supabase';

export interface AdminUser {
  id: string;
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

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

function sanitizeFolder(folder: string): string {
  const clean = String(folder || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '');
  return clean || 'general';
}

function sanitizeFilename(name: string): string {
  return String(name || 'upload')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-');
}

function normalizeAdminEmail(usernameOrEmail: string): string {
  const clean = usernameOrEmail.trim().toLowerCase();
  if (!clean) return '';
  return clean.includes('@') ? clean : `${clean}@workprince.com`;
}

function dataUrlToUint8Array(dataUrlOrBase64: string): Uint8Array {
  const base64 = dataUrlOrBase64.replace(/^data:[^;]+;base64,/, '');
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function verifyAdminAllowlist(userId: string) {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('admin_users')
    .select('user_id, email, display_name')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) {
    await sb.auth.signOut();
    throw new Error('This account is not authorized as an administrator.');
  }
  return {
    id: data.user_id as string,
    email: data.email as string,
    name: (data.display_name as string) || 'Prince',
  };
}

async function ensureInitialRows() {
  const sb = requireSupabase();
  const [{ data: pub }, { data: dr }] = await Promise.all([
    sb.from('site_published').select('id').eq('id', 1).maybeSingle(),
    sb.from('site_draft').select('id').eq('id', 1).maybeSingle(),
  ]);

  if (!pub) {
    const { error } = await sb.from('site_published').upsert({
      id: 1,
      content_json: DEFAULT_SITE_CONTENT,
      version: 1,
    });
    if (error) throw new Error(error.message);
  }
  if (!dr) {
    const { error } = await sb.from('site_draft').upsert({
      id: 1,
      content_json: DEFAULT_SITE_CONTENT,
    });
    if (error) throw new Error(error.message);
  }
}

export const adminApi = {
  isConfigured: () => isSupabaseConfigured,

  getPublishedContent: async (): Promise<{
    content: SiteContent | null;
    publishedAt: string | null;
    version: number;
  }> => {
    if (!isSupabaseConfigured) {
      return { content: null, publishedAt: null, version: 1 };
    }
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('site_published')
      .select('content_json, published_at, version')
      .eq('id', 1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return { content: null, publishedAt: null, version: 1 };
    return {
      content: data.content_json as SiteContent,
      publishedAt: data.published_at as string | null,
      version: Number(data.version || 1),
    };
  },

  getSession: async (): Promise<{ authenticated: boolean; admin?: AdminUser }> => {
    if (!isSupabaseConfigured) return { authenticated: false };
    const sb = requireSupabase();
    const { data, error } = await sb.auth.getSession();
    if (error || !data.session?.user) {
      return { authenticated: false };
    }
    try {
      const admin = await verifyAdminAllowlist(data.session.user.id);
      return { authenticated: true, admin };
    } catch {
      return { authenticated: false };
    }
  },

  login: async (username: string, password: string): Promise<{ admin: AdminUser }> => {
    const sb = requireSupabase();
    const email = normalizeAdminEmail(username);
    if (!email || !password) {
      throw new Error('Username and password are required.');
    }

    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error('Invalid username or password.');
    }

    const admin = await verifyAdminAllowlist(data.user.id);
    await ensureInitialRows();
    await sb.from('revisions').insert({
      action: 'login',
      summary: `Admin signed in (${admin.email})`,
    });
    return { admin };
  },

  logout: async (): Promise<{ ok: boolean }> => {
    if (!isSupabaseConfigured) return { ok: true };
    const sb = requireSupabase();
    await sb.auth.signOut();
    return { ok: true };
  },

  changePassword: async (
    currentPassword: string,
    newPassword: string,
  ): Promise<{ ok: boolean }> => {
    if (newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters.');
    }
    const sb = requireSupabase();
    const { data: sess } = await sb.auth.getSession();
    const email = sess.session?.user?.email;
    if (!email) throw new Error('Not signed in.');

    const { error: verifyErr } = await sb.auth.signInWithPassword({
      email,
      password: currentPassword,
    });
    if (verifyErr) throw new Error('Current password is incorrect.');

    const { error: updErr } = await sb.auth.updateUser({ password: newPassword });
    if (updErr) throw new Error(updErr.message);

    await sb.from('revisions').insert({
      action: 'security',
      summary: 'Updated admin password',
    });
    return { ok: true };
  },

  getDraftState: async (): Promise<DraftPayload> => {
    const sb = requireSupabase();
    await ensureInitialRows();

    const [{ data: dr, error: drErr }, { data: pub, error: pubErr }] = await Promise.all([
      sb.from('site_draft').select('content_json, updated_at').eq('id', 1).single(),
      sb
        .from('site_published')
        .select('content_json, published_at, version')
        .eq('id', 1)
        .single(),
    ]);

    if (drErr) throw new Error(drErr.message);
    if (pubErr) throw new Error(pubErr.message);

    const draft = dr.content_json as SiteContent;
    const published = pub.content_json as SiteContent;

    return {
      draft,
      published,
      hasUnpublishedChanges: JSON.stringify(draft) !== JSON.stringify(published),
      updatedAt: dr.updated_at as string,
      publishedAt: pub.published_at as string | null,
      version: Number(pub.version || 1),
    };
  },

  saveDraft: async (
    content: SiteContent,
    summary: string,
  ): Promise<{
    ok: boolean;
    updatedAt: string;
    version: number;
    hasUnpublishedChanges: boolean;
  }> => {
    const sb = requireSupabase();
    const now = new Date().toISOString();
    const { error } = await sb
      .from('site_draft')
      .upsert({ id: 1, content_json: content, updated_at: now });
    if (error) throw new Error(error.message);

    await sb.from('revisions').insert({
      action: 'save_draft',
      summary: summary.slice(0, 140),
      snapshot_json: content,
    });

    const { data: pub } = await sb
      .from('site_published')
      .select('content_json, version')
      .eq('id', 1)
      .single();

    return {
      ok: true,
      updatedAt: now,
      version: Number(pub?.version || 1),
      hasUnpublishedChanges:
        JSON.stringify(content) !== JSON.stringify(pub?.content_json || {}),
    };
  },

  publish: async (
    content: SiteContent,
    summary?: string,
  ): Promise<{
    ok: boolean;
    publishedAt: string;
    version: number;
    hasUnpublishedChanges: boolean;
  }> => {
    const sb = requireSupabase();
    const now = new Date().toISOString();

    const { data: curPub } = await sb
      .from('site_published')
      .select('version')
      .eq('id', 1)
      .maybeSingle();

    const nextVersion = Number(curPub?.version || 0) + 1;

    const [{ error: dErr }, { error: pErr }] = await Promise.all([
      sb.from('site_draft').upsert({ id: 1, content_json: content, updated_at: now }),
      sb.from('site_published').upsert({
        id: 1,
        content_json: content,
        published_at: now,
        version: nextVersion,
      }),
    ]);

    if (dErr) throw new Error(dErr.message);
    if (pErr) throw new Error(pErr.message);

    await sb.from('revisions').insert({
      action: 'publish',
      summary: (summary || `Published version v${nextVersion}`).slice(0, 140),
      snapshot_json: content,
    });

    return {
      ok: true,
      publishedAt: now,
      version: nextVersion,
      hasUnpublishedChanges: false,
    };
  },

  discardDraft: async (): Promise<{
    ok: boolean;
    draft: SiteContent;
    version: number;
    hasUnpublishedChanges: boolean;
  }> => {
    const sb = requireSupabase();
    const { data: pub, error: pubErr } = await sb
      .from('site_published')
      .select('content_json, version')
      .eq('id', 1)
      .single();
    if (pubErr) throw new Error(pubErr.message);

    const now = new Date().toISOString();
    const { error: drErr } = await sb
      .from('site_draft')
      .upsert({ id: 1, content_json: pub.content_json, updated_at: now });
    if (drErr) throw new Error(drErr.message);

    await sb.from('revisions').insert({
      action: 'discard_draft',
      summary: 'Discarded unpublished draft changes',
    });

    return {
      ok: true,
      draft: pub.content_json as SiteContent,
      version: Number(pub.version || 1),
      hasUnpublishedChanges: false,
    };
  },

  listMedia: async (
    folder?: string,
  ): Promise<{
    items: MediaAsset[];
    folders: Array<{ folder: string; count: number }>;
  }> => {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('media_assets')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);

    const all = (data || []) as MediaAsset[];
    const countMap = new Map<string, number>();
    for (const item of all) {
      countMap.set(item.folder, (countMap.get(item.folder) || 0) + 1);
    }
    const folders = Array.from(countMap.entries())
      .map(([name, count]) => ({ folder: name, count }))
      .sort((a, b) => a.folder.localeCompare(b.folder));

    const items = folder && folder !== 'all' ? all.filter((i) => i.folder === folder) : all;
    return { items, folders };
  },

  uploadMedia: async (payload: {
    filename: string;
    mimeType: string;
    dataBase64: string;
    folder: string;
    width: number;
    height: number;
  }): Promise<{ asset: MediaAsset }> => {
    const sb = requireSupabase();
    const ext = MIME_TO_EXT[payload.mimeType.toLowerCase()];
    if (!ext) {
      throw new Error('Unsupported file type. Allowed: JPG, PNG, WEBP, SVG.');
    }

    const folder = sanitizeFolder(payload.folder);
    const bytes = dataUrlToUint8Array(payload.dataBase64);
    const id = crypto.randomUUID();
    const dotIdx = payload.filename.lastIndexOf('.');
    const baseName = dotIdx > 0 ? payload.filename.slice(0, dotIdx) : payload.filename;
    const safeName = sanitizeFilename(baseName);
    const storedFilename = `${id.slice(0, 8)}-${safeName}${ext}`;
    const storagePath = `${folder}/${storedFilename}`;

    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: payload.mimeType });
    const { error: upErr } = await sb.storage
      .from('cms-media')
      .upload(storagePath, blob, {
        contentType: payload.mimeType,
        upsert: false,
      });
    if (upErr) throw new Error(upErr.message);

    const { data: pubUrlData } = sb.storage.from('cms-media').getPublicUrl(storagePath);
    const url = pubUrlData.publicUrl;

    const { data: inserted, error: dbErr } = await sb
      .from('media_assets')
      .insert({
        id,
        folder,
        filename: storedFilename,
        original_name: payload.filename,
        mime_type: payload.mimeType,
        size_bytes: bytes.byteLength,
        width: payload.width,
        height: payload.height,
        storage_path: storagePath,
        url,
      })
      .select()
      .single();

    if (dbErr) throw new Error(dbErr.message);

    await sb.from('revisions').insert({
      action: 'upload_media',
      summary: `Uploaded ${payload.filename} to /${folder}`,
    });

    return { asset: inserted as MediaAsset };
  },

  moveMedia: async (id: string, folder: string): Promise<{ asset: MediaAsset }> => {
    const sb = requireSupabase();
    const nextFolder = sanitizeFolder(folder);
    const { data: item, error: fetchErr } = await sb
      .from('media_assets')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !item) throw new Error('Media asset not found.');

    let nextStoragePath = (item.storage_path as string) || '';
    let nextUrl = item.url as string;

    if (nextStoragePath && item.folder !== nextFolder) {
      const targetPath = `${nextFolder}/${item.filename}`;
      const { error: moveErr } = await sb.storage
        .from('cms-media')
        .move(nextStoragePath, targetPath);
      if (moveErr) throw new Error(moveErr.message);
      nextStoragePath = targetPath;
      nextUrl = sb.storage.from('cms-media').getPublicUrl(targetPath).data.publicUrl;
    }

    const { data: updated, error: updErr } = await sb
      .from('media_assets')
      .update({ folder: nextFolder, storage_path: nextStoragePath, url: nextUrl })
      .eq('id', id)
      .select()
      .single();
    if (updErr) throw new Error(updErr.message);

    return { asset: updated as MediaAsset };
  },

  deleteMedia: async (id: string): Promise<{ ok: boolean }> => {
    const sb = requireSupabase();
    const { data: item, error: fetchErr } = await sb
      .from('media_assets')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !item) throw new Error('Media asset not found.');

    if (item.storage_path) {
      const { error: rmErr } = await sb.storage
        .from('cms-media')
        .remove([item.storage_path as string]);
      if (rmErr) throw new Error(rmErr.message);
    }

    const { error: delErr } = await sb.from('media_assets').delete().eq('id', id);
    if (delErr) throw new Error(delErr.message);

    await sb.from('revisions').insert({
      action: 'delete_media',
      summary: `Deleted ${item.original_name}`,
    });

    return { ok: true };
  },

  listRevisions: async (): Promise<{ revisions: RevisionItem[] }> => {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('revisions')
      .select('id, action, summary, created_at, snapshot_json')
      .order('id', { ascending: false })
      .limit(30);
    if (error) throw new Error(error.message);

    return {
      revisions: (data || []).map((r) => ({
        id: Number(r.id),
        action: String(r.action),
        summary: String(r.summary),
        created_at: String(r.created_at),
        has_snapshot: Boolean(r.snapshot_json),
      })),
    };
  },

  restoreRevision: async (
    id: number,
  ): Promise<{ ok: boolean; draft: SiteContent }> => {
    const sb = requireSupabase();
    const { data: rev, error } = await sb
      .from('revisions')
      .select('snapshot_json')
      .eq('id', id)
      .single();
    if (error || !rev?.snapshot_json) {
      throw new Error('Restorable snapshot not found.');
    }

    const snapshot = rev.snapshot_json as SiteContent;
    const { error: upErr } = await sb.from('site_draft').upsert({
      id: 1,
      content_json: snapshot,
      updated_at: new Date().toISOString(),
    });
    if (upErr) throw new Error(upErr.message);

    await sb.from('revisions').insert({
      action: 'save_draft',
      summary: `Restored snapshot #${id} to draft`,
      snapshot_json: snapshot,
    });

    return { ok: true, draft: snapshot };
  },

  listMessages: async (): Promise<{ messages: ContactMessage[] }> => {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('contact_messages')
      .select('*')
      .order('id', { ascending: false });
    if (error) throw new Error(error.message);
    return { messages: (data || []) as ContactMessage[] };
  },

  markMessageRead: async (
    id: number,
    is_read: boolean,
  ): Promise<{ ok: boolean }> => {
    const sb = requireSupabase();
    const { error } = await sb
      .from('contact_messages')
      .update({ is_read })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return { ok: true };
  },

  deleteMessage: async (id: number): Promise<{ ok: boolean }> => {
    const sb = requireSupabase();
    const { error } = await sb.from('contact_messages').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { ok: true };
  },

  submitContact: async (payload: {
    name: string;
    email: string;
    message: string;
  }): Promise<{ ok: boolean }> => {
    const sb = requireSupabase();
    const name = payload.name.trim().slice(0, 120);
    const email = payload.email.trim().slice(0, 180);
    const message = payload.message.trim().slice(0, 2000);
    if (!name || !email || !message) {
      throw new Error('Name, email, and message are required.');
    }

    const { error } = await sb
      .from('contact_messages')
      .insert({ name, email, message, is_read: false });
    if (error) throw new Error(error.message);
    return { ok: true };
  },

  getStats: async (): Promise<StatsPayload> => {
    const sb = requireSupabase();
    const [draftState, mediaRes, unreadRes, revRes] = await Promise.all([
      adminApi.getDraftState(),
      sb.from('media_assets').select('size_bytes'),
      sb
        .from('contact_messages')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false),
      sb
        .from('revisions')
        .select('id, action, summary, created_at')
        .order('id', { ascending: false })
        .limit(8),
    ]);

    const mediaRows = mediaRes.data || [];
    const mediaBytes = mediaRows.reduce(
      (sum, row) => sum + Number(row.size_bytes || 0),
      0,
    );
    const draft = draftState.draft;

    return {
      version: draftState.version,
      updatedAt: draftState.updatedAt,
      publishedAt: draftState.publishedAt,
      hasUnpublishedChanges: draftState.hasUnpublishedChanges,
      counts: {
        projects: draft.projects?.length || 0,
        broll:
          114 -
          (draft.broll?.removedDefaultIds?.length || 0) +
          (draft.broll?.customItems?.length || 0),
        skills: draft.services?.skills?.length || 0,
        faqs: draft.faqs?.items?.length || 0,
        films: draft.about?.films?.length || 0,
        media: mediaRows.length,
        mediaBytes,
        unreadMessages: unreadRes.count || 0,
      },
      recentRevisions: (revRes.data || []).map((r) => ({
        id: Number(r.id),
        action: String(r.action),
        summary: String(r.summary),
        created_at: String(r.created_at),
      })),
    };
  },
};
