import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../lib/adminApi';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return (localStorage.getItem('cms-admin-theme') as 'dark' | 'light') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isStaticHost =
    import.meta.env.VITE_STATIC_MODE === 'true' ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'));

  useEffect(() => {
    document.title = 'Admin Login · Prince CMS';
    if (isStaticHost) return;
    adminApi
      .getSession()
      .then((res) => {
        if (res.authenticated) navigate('/admin', { replace: true });
      })
      .catch(() => {});
  }, [navigate, isStaticHost]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('cms-admin-theme', next);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminApi.login(username, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-wrap" data-theme={theme}>
      <div className="admin-login-glow" aria-hidden="true" />

      <div className="admin-login-card">
        <div className="admin-login-brand">
          <span className="admin-brand-pill">PRINCE STUDIO CMS</span>
          <button
            type="button"
            className="adm-btn adm-btn-sm"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? '☀ Light' : '☾ Dark'}
          </button>
        </div>

        <h1 className="admin-login-title">Sign in to Admin</h1>
        <p className="admin-login-sub">
          Manage your portfolio copy, media uploads, projects, and live publishing.
        </p>

        {isStaticHost && (
          <div className="adm-error" role="status" style={{ borderColor: 'var(--adm-accent)', background: 'var(--adm-accent-soft)', color: 'var(--adm-text)' }}>
            Hosted on static GitHub Pages. Run <code>npm run server</code> + <code>npm run dev</code> locally to edit content and publish changes.
          </div>
        )}

        {error && (
          <div className="adm-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="adm-field">
            <label htmlFor="cms-login-username">Username</label>
            <input
              id="cms-login-username"
              className="adm-input"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
            />
          </div>

          <div className="adm-field">
            <label htmlFor="cms-login-password">Password</label>
            <input
              id="cms-login-password"
              className="adm-input"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn-primary adm-btn-full"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? 'Signing in…' : 'Sign in to Dashboard →'}
          </button>
        </form>

        <div
          style={{
            marginTop: 20,
            paddingTop: 14,
            borderTop: '1px solid var(--adm-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
            color: 'var(--adm-text-muted)',
          }}
        >
          <a
            href={import.meta.env.BASE_URL}
            style={{ color: 'var(--adm-accent)', textDecoration: 'none', fontWeight: 600 }}
          >
            ← Back to Website
          </a>
          <span>Session protected</span>
        </div>
      </div>
    </div>
  );
};
