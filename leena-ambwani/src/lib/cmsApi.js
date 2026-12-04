const API_BASE = (import.meta.env.VITE_CMS_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.ok) {
    const proxyDown = res.status === 502 || res.status === 503 || res.status === 504;
    const staticHostMissingApi = res.status === 405 && !payload;
    const message = proxyDown
      ? 'CMS backend is unreachable on port 5000. Start it with: npm run dev'
      : staticHostMissingApi
        ? 'No CMS backend is connected to this host (405). Set VITE_CMS_API_URL in your deployment settings, or test locally at http://localhost:5173/laa-login.'
        : payload?.error?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.code = payload?.error?.code || 'API_ERROR';
    err.details = payload?.error?.details;
    throw err;
  }

  return payload.data;
}

export const cmsApi = {
  getPublicContent: () => request('/api/content', { cache: 'no-store' }),
  login: (email, password, rememberMe = false) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password, rememberMe }) }),
  createAdminAccount: (account) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(account) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  getSession: () => request('/api/auth/session'),
  getMe: () => request('/api/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  forgotPassword: (email) =>
    request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  resetPassword: (token, newPassword) =>
    request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    }),
  askAssistant: (message, history = []) =>
    request('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    }),

  getComponents: () => request('/api/components'),
  updateComponent: (key, data) =>
    request(`/api/components/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify({ data }),
    }),
  patchComponent: (key, data) =>
    request(`/api/components/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify({ data }),
    }),
  resetComponent: (key) =>
    request(`/api/components/${encodeURIComponent(key)}/reset`, { method: 'POST' }),

  createService: (service) =>
    request('/api/services', { method: 'POST', body: JSON.stringify(service) }),
  updateService: (slug, service) =>
    request(`/api/services/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(service),
    }),
  deleteService: (slug) =>
    request(`/api/services/${encodeURIComponent(slug)}`, { method: 'DELETE' }),

  createPost: (post) =>
    request('/api/posts', { method: 'POST', body: JSON.stringify(post) }),
  updatePost: (slug, post) =>
    request(`/api/posts/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    }),
  deletePost: (slug) =>
    request(`/api/posts/${encodeURIComponent(slug)}`, { method: 'DELETE' }),

  getMedia: () => request('/api/media'),
  uploadImage: (file, meta = {}) => {
    const fd = new FormData();
    fd.append('image', file);
    if (meta.alt) fd.append('alt', meta.alt);
    if (meta.componentKey) fd.append('componentKey', meta.componentKey);
    if (meta.slotKey) fd.append('slotKey', meta.slotKey);
    return request('/api/media/upload', { method: 'POST', body: fd });
  },
  replaceMedia: (id, file, meta = {}) => {
    const fd = new FormData();
    if (file) fd.append('image', file);
    if (meta.alt !== undefined) fd.append('alt', meta.alt);
    if (meta.componentKey !== undefined) fd.append('componentKey', meta.componentKey);
    if (meta.slotKey !== undefined) fd.append('slotKey', meta.slotKey);
    return request(`/api/media/${id}`, { method: 'PUT', body: fd });
  },
  deleteMedia: (id) => request(`/api/media/${id}`, { method: 'DELETE' }),
};
