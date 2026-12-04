import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useContent } from '../context/useContent';

/**
 * Sticky top admin bar — conditionally rendered ONLY when authenticated.
 * Public visitors never see or receive this DOM tree.
 */
export default function AdminBar() {
  const { user, editMode, toggleEditMode, logout } = useAuth();
  const { clearSiteCache } = useContent();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheNotice, setCacheNotice] = useState(null);
  const [cacheNoticeLeaving, setCacheNoticeLeaving] = useState(false);

  useEffect(() => {
    if (!cacheNotice) return undefined;
    setCacheNoticeLeaving(false);
    const fadeTimeout = window.setTimeout(() => setCacheNoticeLeaving(true), 4600);
    const removeTimeout = window.setTimeout(() => setCacheNotice(null), 5000);
    return () => {
      window.clearTimeout(fadeTimeout);
      window.clearTimeout(removeTimeout);
    };
  }, [cacheNotice]);

  if (!user) return null;

  const onDashboard = pathname.startsWith('/admin');

  const handleLogout = async () => {
    await logout();
    navigate('/laa-login', { replace: true });
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    setCacheNotice(null);
    try {
      if (!(await clearSiteCache())) {
        throw new Error('CMS refresh failed. Check the backend connection.');
      }
      setCacheNotice({ text: 'Cache cleared.' });
    } catch (err) {
      setCacheNotice({ text: 'Cache clear failed.', error: err.message });
    } finally {
      setClearingCache(false);
    }
  };

  return (
    <div className="admin-bar" role="region" aria-label="Admin toolbar">
      <div className="container admin-bar__inner">
        <div className="admin-bar__status">
          <span className="admin-bar__dot" aria-hidden="true" />
          <strong>Admin</strong>
          <span className="admin-bar__user">{user.name}</span>
        </div>

        <div className="admin-bar__actions">
          {!onDashboard && (
            <button
              type="button"
              className={`admin-bar__btn ${editMode ? 'is-active' : ''}`}
              aria-pressed={editMode}
              onClick={toggleEditMode}
            >
              {editMode ? 'Edit Mode: ON' : 'Edit Mode'}
            </button>
          )}

          {onDashboard ? (
            <Link to="/" className="admin-bar__btn admin-bar__btn--primary">
              View Live Site
            </Link>
          ) : (
            <Link to="/admin" className="admin-bar__btn admin-bar__btn--primary">
              Dashboard
            </Link>
          )}

          <button type="button" className="admin-bar__btn" onClick={handleClearCache} disabled={clearingCache}>
            {clearingCache ? 'Clearing…' : 'Clear cache'}
          </button>
          {cacheNotice && (
            <span
              className={`admin-bar__cache-status ${cacheNotice.error ? 'is-error' : ''} ${cacheNoticeLeaving ? 'is-leaving' : ''}`}
              role="status"
              title={cacheNotice.error || cacheNotice.text}
            >
              {cacheNotice.text}
            </span>
          )}

          <button type="button" className="admin-bar__btn admin-bar__btn--ghost" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
