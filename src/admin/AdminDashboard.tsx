import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  ContactMessage,
  MediaAsset,
  RevisionItem,
  SiteContent,
} from '../types/cms';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { mergeSiteContent } from '../context/CmsContext';
import { AdminUser, StatsPayload, adminApi } from '../lib/adminApi';
import { MediaLibraryView } from './components/MediaLibraryView';
import { MediaPickerModal } from './components/MediaPickerModal';
import { LivePreviewEditor } from './components/LivePreviewEditor';
import {
  AboutEditor,
  GalleryPlaygroundEditor,
  HeroQuoteEditor,
  ImageField,
  NavigationFooterEditor,
  ProjectsWorkEditor,
  SectionsLayoutEditor,
  ServicesFaqsHireEditor,
} from './components/SectionEditors';

type AdminTab =
  | 'overview'
  | 'visual'
  | 'media'
  | 'hero'
  | 'about'
  | 'projects'
  | 'gallery'
  | 'services'
  | 'sections'
  | 'navigation'
  | 'inbox'
  | 'seo';

const TAB_TITLES: Record<AdminTab, string> = {
  overview: 'Overview Dashboard',
  visual: 'Live Website Content Editor',
  media: 'Media & Image Library',
  hero: 'Hero & Quote Editor',
  about: 'About Page Editor',
  projects: 'Projects & Work Portfolio',
  gallery: 'B-Roll & Playground Gallery',
  services: 'Services, FAQs & Hire CTA',
  sections: 'Homepage Sections Layout',
  navigation: 'Navigation, Footer & Social Links',
  inbox: 'Visitor Contact Inbox',
  seo: 'SEO Settings, Revisions & Security',
};

function formatBytes(bytes: number): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return (localStorage.getItem('cms-admin-theme') as 'dark' | 'light') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [draft, setDraft] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const draftRef = useRef<SiteContent>(DEFAULT_SITE_CONTENT);
  draftRef.current = draft;
  const [hasServerDraftDiff, setHasServerDraftDiff] = useState(false);
  const [localDirty, setLocalDirty] = useState(false);
  const [version, setVersion] = useState(1);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [pickerState, setPickerState] = useState<{
    open: boolean;
    folder: string;
    cb: ((url: string, asset?: MediaAsset) => void) | null;
  }>({ open: false, folder: 'general', cb: null });

  const [toast, setToast] = useState<{ msg: string; tone: 'info' | 'success' | 'error' } | null>(
    null,
  );

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  const notify = useCallback((msg: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ msg, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const loadWorkspaceData = useCallback(async () => {
    try {
      const [draftRes, statsRes, revRes, msgRes] = await Promise.all([
        adminApi.getDraftState(),
        adminApi.getStats(),
        adminApi.listRevisions(),
        adminApi.listMessages(),
      ]);
      setDraft(mergeSiteContent(DEFAULT_SITE_CONTENT, draftRes.draft));
      setHasServerDraftDiff(draftRes.hasUnpublishedChanges);
      setLocalDirty(false);
      setVersion(draftRes.version);
      setStats(statsRes);
      setRevisions(revRes.revisions);
      setMessages(msgRes.messages);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to fetch CMS state', 'error');
    }
  }, [notify]);

  // Verify admin session on mount
  useEffect(() => {
    document.title = 'Admin Dashboard · Prince CMS';
    adminApi
      .getSession()
      .then(async (res) => {
        if (!res.authenticated || !res.admin) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAdminUser(res.admin);
        setAuthChecked(true);
        await loadWorkspaceData();
      })
      .catch(() => {
        navigate('/admin/login', { replace: true });
      });
  }, [navigate, loadWorkspaceData]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('cms-admin-theme', next);
    } catch {
      // ignore
    }
  };

  const updateDraft = useCallback((updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => {
      const next = updater(prev);
      draftRef.current = next;
      return next;
    });
    setLocalDirty(true);
  }, []);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (localDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [localDirty]);

  const openMediaPicker = useCallback(
    (folder: string, cb: (url: string, asset?: MediaAsset) => void) => {
      setPickerState({ open: true, folder, cb });
    },
    [],
  );

  const handleSaveDraft = async () => {
    if (saving || publishing) return;
    setSaving(true);
    try {
      const res = await adminApi.saveDraft(
        draftRef.current,
        `Saved draft from ${TAB_TITLES[activeTab]}`,
      );
      setHasServerDraftDiff(res.hasUnpublishedChanges);
      setLocalDirty(false);
      await loadWorkspaceData();
      notify('Draft changes saved safely.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save draft', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (publishing || saving) return;
    setPublishing(true);
    try {
      const res = await adminApi.publish(
        draftRef.current,
        `Published live updates from ${TAB_TITLES[activeTab]}`,
      );
      setVersion(res.version);
      setHasServerDraftDiff(false);
      setLocalDirty(false);
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('workprince-cms');
        ch.postMessage({ type: 'CMS_PUBLISHED', version: res.version });
        ch.close();
      }
      await loadWorkspaceData();
      notify(`Published v${res.version} — your live website is now updated!`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Publish failed', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleDiscard = async () => {
    if (!window.confirm('Discard all unpublished draft changes and revert to live content?')) {
      return;
    }
    try {
      const res = await adminApi.discardDraft();
      setDraft(mergeSiteContent(DEFAULT_SITE_CONTENT, res.draft));
      setHasServerDraftDiff(false);
      setLocalDirty(false);
      await loadWorkspaceData();
      notify('Draft reverted to live published content.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Discard failed', 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };

  const handleRestoreRevision = async (id: number) => {
    if (!window.confirm(`Restore revision #${id} into your draft? You can review before publishing.`)) {
      return;
    }
    try {
      const res = await adminApi.restoreRevision(id);
      setDraft(mergeSiteContent(DEFAULT_SITE_CONTENT, res.draft));
      setHasServerDraftDiff(true);
      setLocalDirty(false);
      await loadWorkspaceData();
      notify(`Revision #${id} restored into Draft.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Restore failed', 'error');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwLoading(true);
    try {
      await adminApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      notify('Admin password updated successfully.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Password update failed', 'error');
    } finally {
      setPwLoading(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="admin-login-wrap" data-theme={theme}>
        <div style={{ color: 'var(--adm-text-muted)', fontSize: 14 }}>Verifying admin session…</div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.is_read).length;
  const hasPendingChanges = localDirty || hasServerDraftDiff;

  const navGroups: Array<{
    caption: string;
    items: Array<{ id: AdminTab; label: string; badge?: number; alert?: boolean }>;
  }> = [
    {
      caption: 'Workspace',
      items: [
        { id: 'overview', label: 'Overview' },
        { id: 'visual', label: 'Live Visual Editor' },
        { id: 'media', label: 'Media Library', badge: stats?.counts.media },
      ],
    },
    {
      caption: 'Pages & Content',
      items: [
        { id: 'hero', label: 'Hero & Quote' },
        { id: 'about', label: 'About Page' },
        { id: 'projects', label: 'Projects & Work', badge: draft.projects.length },
        { id: 'gallery', label: 'B-Roll & Playground' },
        { id: 'services', label: 'Services, FAQs & Hire' },
      ],
    },
    {
      caption: 'Site & Settings',
      items: [
        { id: 'sections', label: 'Sections & Order' },
        { id: 'navigation', label: 'Nav, Footer & Social' },
        { id: 'inbox', label: 'Contact Inbox', badge: unreadCount || undefined, alert: unreadCount > 0 },
        { id: 'seo', label: 'SEO & Security' },
      ],
    },
  ];

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    if (tab === 'inbox') {
      void adminApi.listMessages().then((res) => setMessages(res.messages)).catch(() => {});
    } else if (tab === 'overview' || tab === 'seo') {
      void Promise.all([adminApi.getStats(), adminApi.listRevisions(), adminApi.listMessages()])
        .then(([s, r, m]) => {
          setStats(s);
          setRevisions(r.revisions);
          setMessages(m.messages);
        })
        .catch(() => {});
    }
  };

  return (
    <div className="admin-shell" data-theme={theme}>
      {sidebarOpen && (
        <div
          className="adm-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside className={`admin-sidebar${sidebarOpen ? ' is-open' : ''}`} aria-label="Admin sidebar">
        <div className="admin-sidebar-head">
          <div className="admin-logo-title">
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 99,
                background: '#e33529',
                display: 'inline-block',
              }}
            />
            <span>PRINCE CMS</span>
          </div>
          <span className="admin-badge">v{version}</span>
        </div>

        <div style={{ flex: 1 }}>
          {navGroups.map((group) => (
            <div key={group.caption} className="admin-nav-group">
              <div className="admin-nav-caption">{group.caption}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-btn${activeTab === item.id ? ' is-active' : ''}`}
                  onClick={() => selectTab(item.id)}
                >
                  <span className="admin-nav-btn-left">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={`admin-badge${item.alert ? ' is-alert' : ''}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div
          style={{
            borderTop: '1px solid var(--adm-border)',
            paddingTop: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--adm-text-muted)', padding: '0 6px' }}>
            Signed in as <strong style={{ color: 'var(--adm-text)' }}>{adminUser?.email}</strong>
          </div>
          <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="adm-btn adm-btn-sm admin-mobile-toggle"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle navigation drawer"
            >
              ☰ Menu
            </button>
            <h1 className="admin-page-title">{TAB_TITLES[activeTab]}</h1>
            <span className={`admin-status-pill ${hasPendingChanges ? 'is-draft' : 'is-live'}`}>
              {hasPendingChanges ? '● Unpublished Draft' : `● Live v${version}`}
            </span>
          </div>

          <div className="admin-topbar-actions">
            <button type="button" className="adm-btn adm-btn-sm" onClick={toggleTheme}>
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>

            <a
              href={import.meta.env.BASE_URL}
              target="_blank"
              rel="noreferrer"
              className="adm-btn adm-btn-sm"
            >
              View Live Site ↗
            </a>

            {hasPendingChanges && (
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={() => void handleDiscard()}
              >
                Discard Draft
              </button>
            )}

            <button
              type="button"
              className="adm-btn adm-btn-sm"
              disabled={saving}
              onClick={() => void handleSaveDraft()}
            >
              {saving ? 'Saving…' : 'Save Draft'}
            </button>

            <button
              type="button"
              className="adm-btn adm-btn-success adm-btn-sm"
              disabled={publishing}
              onClick={() => void handlePublish()}
            >
              {publishing ? 'Publishing…' : 'Publish Live'}
            </button>
          </div>
        </header>

        <main className="admin-content">
          {activeTab === 'overview' && (
            <>
              <div className="adm-stats-grid">
                <div className="adm-stat-card">
                  <div className="adm-stat-label">Publishing Status</div>
                  <div className="adm-stat-val">v{version}</div>
                  <div className="adm-stat-meta">
                    {hasPendingChanges ? 'Draft edits pending publish' : 'Live website synced'}
                  </div>
                </div>
                <div className="adm-stat-card">
                  <div className="adm-stat-label">Portfolio Projects</div>
                  <div className="adm-stat-val">{draft.projects.length}</div>
                  <div className="adm-stat-meta">{draft.services.skills.length} capabilities</div>
                </div>
                <div className="adm-stat-card">
                  <div className="adm-stat-label">Media Library</div>
                  <div className="adm-stat-val">{stats?.counts.media ?? 0}</div>
                  <div className="adm-stat-meta">
                    {formatBytes(stats?.counts.mediaBytes ?? 0)} stored
                  </div>
                </div>
                <div className="adm-stat-card">
                  <div className="adm-stat-label">Contact Inbox</div>
                  <div className="adm-stat-val">{messages.length}</div>
                  <div className="adm-stat-meta">{unreadCount} unread notes</div>
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2 className="adm-card-title">Quick Actions</h2>
                    <p className="adm-card-sub">Jump directly to common studio workflows.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="adm-btn adm-btn-primary"
                    onClick={() => selectTab('visual')}
                  >
                    Open Visual Live Editor
                  </button>
                  <button type="button" className="adm-btn" onClick={() => selectTab('hero')}>
                    Edit Hero & Portrait
                  </button>
                  <button type="button" className="adm-btn" onClick={() => selectTab('projects')}>
                    Manage Projects
                  </button>
                  <button type="button" className="adm-btn" onClick={() => selectTab('media')}>
                    Upload Images
                  </button>
                  <button type="button" className="adm-btn" onClick={() => selectTab('inbox')}>
                    Check Messages ({unreadCount})
                  </button>
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2 className="adm-card-title">Recent CMS Activity</h2>
                    <p className="adm-card-sub">Every draft save, upload, publish, and sign-in.</p>
                  </div>
                </div>
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Summary</th>
                      <th>Timestamp (UTC)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(stats?.recentRevisions || []).map((rev) => (
                      <tr key={rev.id}>
                        <td>
                          <span className="admin-badge">{rev.action}</span>
                        </td>
                        <td>{rev.summary}</td>
                        <td style={{ color: 'var(--adm-text-muted)', fontFamily: 'var(--adm-mono)', fontSize: 12 }}>
                          {rev.created_at}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'visual' && (
            <LivePreviewEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'media' && <MediaLibraryView onNotify={notify} />}

          {activeTab === 'hero' && (
            <HeroQuoteEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'about' && (
            <AboutEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsWorkEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryPlaygroundEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'services' && (
            <ServicesFaqsHireEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'sections' && (
            <SectionsLayoutEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'navigation' && (
            <NavigationFooterEditor
              draft={draft}
              onChange={updateDraft}
              onPickMedia={openMediaPicker}
            />
          )}

          {activeTab === 'inbox' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2 className="adm-card-title">Visitor Messages ({messages.length})</h2>
                  <p className="adm-card-sub">
                    Notes submitted via the live website’s 3D Floating Envelope dialog.
                  </p>
                </div>
              </div>

              {messages.length === 0 ? (
                <p style={{ color: 'var(--adm-text-muted)' }}>
                  No messages received yet. Visitors can submit notes using the floating envelope on any page.
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="adm-item-card"
                    style={{
                      borderLeft: msg.is_read ? undefined : '3px solid var(--adm-accent)',
                    }}
                  >
                    <div className="adm-item-row">
                      <div>
                        <strong>{msg.name}</strong>{' '}
                        <span style={{ color: 'var(--adm-text-muted)' }}>({msg.email})</span>
                        {!msg.is_read && (
                          <span className="admin-badge is-alert" style={{ marginLeft: 8 }}>
                            NEW
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <a
                          href={`mailto:${msg.email}`}
                          className="adm-btn adm-btn-sm"
                        >
                          Reply
                        </a>
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm"
                          onClick={async () => {
                            await adminApi.markMessageRead(msg.id, !msg.is_read);
                            await loadWorkspaceData();
                          }}
                        >
                          Mark {msg.is_read ? 'Unread' : 'Read'}
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-danger adm-btn-sm"
                          onClick={async () => {
                            await adminApi.deleteMessage(msg.id);
                            await loadWorkspaceData();
                            notify('Message deleted', 'info');
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p style={{ margin: '6px 0 6px', whiteSpace: 'pre-wrap' }}>{msg.message}</p>
                    <div style={{ fontSize: 11.5, color: 'var(--adm-text-muted)', fontFamily: 'var(--adm-mono)' }}>
                      Received {msg.created_at} UTC
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'seo' && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2 className="adm-card-title">SEO & Open Graph Settings</h2>
                    <p className="adm-card-sub">
                      Updates your browser tab title, meta description, and sharing preview.
                    </p>
                  </div>
                </div>
                <div className="adm-field">
                  <label>Site Title Tag</label>
                  <input
                    className="adm-input"
                    value={draft.seo.siteTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        seo: { ...p.seo, siteTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="adm-field">
                  <label>Meta Description</label>
                  <textarea
                    className="adm-textarea"
                    value={draft.seo.metaDescription}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        seo: { ...p.seo, metaDescription: e.target.value },
                      }))
                    }
                  />
                </div>
                <ImageField
                  label="Open Graph Preview Image"
                  value={draft.seo.ogImageUrl}
                  folder="general"
                  onChange={(url) =>
                    updateDraft((p) => ({ ...p, seo: { ...p.seo, ogImageUrl: url } }))
                  }
                  onPickMedia={openMediaPicker}
                />
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2 className="adm-card-title">Revision History & Snapshot Restore</h2>
                    <p className="adm-card-sub">Restore any prior saved or published snapshot into Draft.</p>
                  </div>
                </div>
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Action</th>
                      <th>Summary</th>
                      <th>Timestamp</th>
                      <th>Restore</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revisions.map((r) => (
                      <tr key={r.id}>
                        <td style={{ fontFamily: 'var(--adm-mono)' }}>#{r.id}</td>
                        <td>
                          <span className="admin-badge">{r.action}</span>
                        </td>
                        <td>{r.summary}</td>
                        <td style={{ fontFamily: 'var(--adm-mono)', fontSize: 12, color: 'var(--adm-text-muted)' }}>
                          {r.created_at}
                        </td>
                        <td>
                          {r.has_snapshot ? (
                            <button
                              type="button"
                              className="adm-btn adm-btn-sm"
                              onClick={() => void handleRestoreRevision(r.id)}
                            >
                              Restore to Draft
                            </button>
                          ) : (
                            <span style={{ color: 'var(--adm-text-muted)', fontSize: 12 }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2 className="adm-card-title">Admin Security — Change Password</h2>
                    <p className="adm-card-sub">Update your administrator login password securely.</p>
                  </div>
                </div>
                <form onSubmit={handlePasswordChange} style={{ maxWidth: 420 }}>
                  <div className="adm-field">
                    <label htmlFor="sec-cur-pw">Current Password</label>
                    <input
                      id="sec-cur-pw"
                      type="password"
                      required
                      className="adm-input"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>
                  <div className="adm-field">
                    <label htmlFor="sec-new-pw">New Password (min 8 chars)</label>
                    <input
                      id="sec-new-pw"
                      type="password"
                      required
                      minLength={8}
                      className="adm-input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="adm-btn adm-btn-primary" disabled={pwLoading}>
                    {pwLoading ? 'Updating…' : 'Update Password'}
                  </button>
                </form>
              </div>
            </>
          )}
        </main>
      </div>

      <MediaPickerModal
        open={pickerState.open}
        defaultFolder={pickerState.folder}
        onClose={() => setPickerState({ open: false, folder: 'general', cb: null })}
        onSelect={(asset) => {
          pickerState.cb?.(asset.url, asset);
          notify(`Selected ${asset.original_name}`, 'success');
        }}
        onNotify={notify}
      />

      {toast && (
        <div className={`adm-toast is-${toast.tone}`} role="status" aria-live="polite">
          {toast.msg}
        </div>
      )}
    </div>
  );
};
