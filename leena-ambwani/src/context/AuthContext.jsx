import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cmsApi } from '../lib/cmsApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingKey, setEditingKey] = useState(null);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await cmsApi.getSession();
      setUser(res?.authenticated ? res.user : null);
    } catch {
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    const active = Boolean(user);
    document.body.classList.toggle('has-admin-bar', active);
    document.body.classList.toggle('is-edit-mode', active && editMode);
    if (!active) {
      setEditMode(false);
      setEditingKey(null);
    }
  }, [user, editMode]);

  const login = useCallback(async (email, password) => {
    const res = await cmsApi.login(email, password);
    setUser(res.user);
    setAuthChecked(true);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await cmsApi.logout().catch(() => {});
    setUser(null);
    setEditMode(false);
    setEditingKey(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      authChecked,
      editMode,
      setEditMode,
      toggleEditMode: () => setEditMode((v) => !v),
      editingKey,
      setEditingKey,
      login,
      logout,
      refreshAuth,
    }),
    [user, authChecked, editMode, editingKey, login, logout, refreshAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
