import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useContent } from '../context/useContent';
import { cmsApi } from '../lib/cmsApi';
import Button from '../components/Button';
import { Ico } from '../components/icons';
import { faArrowRight, faCircleCheck, faTriangleExclamation } from '../components/icons';

/**
 * Stealth admin login route (`/laa-login`) with Forgot & Reset Password flow.
 * Not linked anywhere on the public site.
 */
export default function AdminLogin() {
  const { user, authChecked, login } = useAuth();
  const { refreshContent } = useContent();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlToken = searchParams.get('resetToken') || '';

  const [mode, setMode] = useState(urlToken ? 'reset' : 'login'); // login | create | forgot | reset
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [confirmAccountPassword, setConfirmAccountPassword] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState(urlToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign In | Leena Ambwani & Associates';
  }, []);

  useEffect(() => {
    if (urlToken) {
      setResetToken(urlToken);
      setMode('reset');
    }
  }, [urlToken]);

  if (authChecked && user) {
    return <Navigate to="/admin" replace />;
  }

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setInfo('');
    if (next !== 'reset' && urlToken) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await login(email, password, rememberMe);
      await refreshContent();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Verify your credentials and backend server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfo('');
    if (accountPassword !== confirmAccountPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await cmsApi.createAdminAccount({
        adminEmail,
        adminPassword,
        name: accountName,
        email: accountEmail,
        password: accountPassword,
        confirmPassword: confirmAccountPassword,
      });
      setEmail(res.user.email);
      setPassword('');
      setAdminEmail('');
      setAdminPassword('');
      setAccountName('');
      setAccountEmail('');
      setAccountPassword('');
      setConfirmAccountPassword('');
      setMode('login');
      setInfo('Account created. Sign in with the new account credentials.');
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const res = await cmsApi.forgotPassword(forgotEmail);
      setInfo(res.message);
    } catch (err) {
      setError(err.message || 'Unable to process password reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfo('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await cmsApi.resetPassword(resetToken, newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setResetToken('');
      setSearchParams({}, { replace: true });
      setMode('login');
      setInfo('Password reset successfully. You can now sign in with your new password.');
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ag-dark admin-login-wrap">
      <div className="ag-hero__glow" aria-hidden="true" />
      <div className="container admin-login-box">
        <div className="admin-login-card">
          <span className="ag-kicker"><i /> Authorized Access</span>
          <h1>
            {mode === 'login' && 'CMS Sign In'}
            {mode === 'create' && 'Create Admin Account'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Reset Password'}
          </h1>
          {mode !== 'login' && (
            <p className="admin-login-sub">
              {mode === 'forgot' && 'Enter your admin email to receive a password reset link (valid for 15 minutes).'}
              {mode === 'reset' && 'Enter your reset token and choose a new password (10+ chars with upper, lower, and a number).'}
              {mode === 'create' && 'Verify your existing admin credentials to authorize a new account.'}
            </p>
          )}

          {info && (
            <div className="admin-alert admin-alert--ok" role="status">
              <Ico icon={faCircleCheck} />
              <span>{info}</span>
            </div>
          )}

          {error && (
            <div className="admin-alert admin-alert--err" role="alert">
              <Ico icon={faTriangleExclamation} />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="admin-login-form">
              <div className="admin-field">
                <label htmlFor="laa-email">Email</label>
                <input
                  id="laa-email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@leenaambwani.com"
                />
              </div>

              <div className="admin-field">
                <div className="admin-field__head">
                  <label htmlFor="laa-password">Password</label>
                  <button type="button" className="admin-link-btn" onClick={() => switchMode('forgot')}>
                    Forgot password?
                  </button>
                </div>
                <input
                  id="laa-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                />
              </div>

              <label className="admin-remember" htmlFor="laa-remember-me">
                <input
                  id="laa-remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me for 30 days</span>
              </label>

              <Button type="submit" variant="grad" disabled={submitting} aria-busy={submitting}>
                {submitting ? 'Signing in…' : <>Sign In <span className="btn__chip"><Ico icon={faArrowRight} /></span></>}
              </Button>
            </form>
          )}

          {mode === 'create' && (
            <form onSubmit={handleCreateAccount} className="admin-login-form">
              <div className="admin-field">
                <label htmlFor="laa-create-admin-email">Existing admin email</label>
                <input
                  id="laa-create-admin-email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="username"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@leenaambwani.com"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="laa-create-admin-password">Existing admin password</label>
                <input
                  id="laa-create-admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="laa-create-name">New admin name</label>
                <input
                  id="laa-create-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="laa-create-email">New admin email</label>
                <input
                  id="laa-create-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={accountEmail}
                  onChange={(e) => setAccountEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="laa-create-password">New admin password</label>
                <input
                  id="laa-create-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  placeholder="10+ chars, upper, lower & number"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="laa-confirm-account-password">Confirm new password</label>
                <input
                  id="laa-confirm-account-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmAccountPassword}
                  onChange={(e) => setConfirmAccountPassword(e.target.value)}
                />
              </div>

              <Button type="submit" variant="grad" disabled={submitting} aria-busy={submitting}>
                {submitting ? 'Creating account…' : <>Create Account <span className="btn__chip"><Ico icon={faArrowRight} /></span></>}
              </Button>

              <div className="admin-login-links">
                <button type="button" className="admin-link-btn" onClick={() => switchMode('login')}>
                  Back to sign in
                </button>
              </div>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="admin-login-form">
              <div className="admin-field">
                <label htmlFor="laa-forgot-email">Admin Email</label>
                <input
                  id="laa-forgot-email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="admin@leenaambwani.com"
                />
              </div>

              <Button type="submit" variant="grad" disabled={submitting} aria-busy={submitting}>
                {submitting ? 'Sending…' : <>Send Reset Link <span className="btn__chip"><Ico icon={faArrowRight} /></span></>}
              </Button>

              <div className="admin-login-links">
                <button type="button" className="admin-link-btn" onClick={() => switchMode('reset')}>
                  Have a reset token?
                </button>
                <button type="button" className="admin-link-btn" onClick={() => switchMode('login')}>
                  Back to sign in
                </button>
              </div>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleReset} className="admin-login-form">
              <div className="admin-field">
                <label htmlFor="laa-reset-token">Reset Token</label>
                <input
                  id="laa-reset-token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste reset token"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="laa-new-password">New Password</label>
                <input
                  id="laa-new-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="10+ chars, upper, lower & number"
                />
              </div>

              <div className="admin-field">
                <label htmlFor="laa-confirm-password">Confirm Password</label>
                <input
                  id="laa-confirm-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                />
              </div>

              <Button type="submit" variant="grad" disabled={submitting} aria-busy={submitting}>
                {submitting ? 'Resetting…' : <>Reset Password <span className="btn__chip"><Ico icon={faArrowRight} /></span></>}
              </Button>

              <div className="admin-login-links">
                <button type="button" className="admin-link-btn" onClick={() => switchMode('login')}>
                  Back to sign in
                </button>
              </div>
            </form>
          )}

          <div className="admin-login-footer">
            <Link to="/" className="admin-back-link">← Return to website</Link>
            {mode === 'login' && (
              <button type="button" className="admin-link-btn" onClick={() => switchMode('create')}>
                Create account
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
