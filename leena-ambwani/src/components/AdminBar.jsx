import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

/**
 * Sticky top admin bar — conditionally rendered ONLY when authenticated.
 * Public visitors never see or receive this DOM tree.
 */
export default function AdminBar() {
  const { user, editMode, toggleEditMode, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const onDashboard = pathname.startsWith('/admin');

  const handleLogout = async () => {
    await logout();
    navigate('/laa-login', { replace: true });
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

          <button type="button" className="admin-bar__btn admin-bar__btn--ghost" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
