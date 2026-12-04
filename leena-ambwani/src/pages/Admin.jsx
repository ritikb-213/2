import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cmsApi } from '../lib/cmsApi';
import { useAuth } from '../context/useAuth';
import { useContent } from '../context/useContent';
import { ImageFieldControl, StructuredEditor } from '../components/CmsEditors';
import NotFound from './NotFound';
import Button from '../components/Button';
import { Ico } from '../components/icons';
import {
  faCheck, faCircleCheck, faTriangleExclamation, faXmark, faLink,
} from '../components/icons';

export default function Admin() {
  const { user, authChecked, logout } = useAuth();
  const { services, posts, refreshContent, clearSiteCache } = useContent();
  const navigate = useNavigate();

  const [tab, setTab] = useState('components');
  const [components, setComponents] = useState([]);
  const [selectedKey, setSelectedKey] = useState('hero');
  const [draft, setDraft] = useState(null);
  const [jsonMode, setJsonMode] = useState(false);
  const [rawJson, setRawJson] = useState('');
  const [media, setMedia] = useState([]);

  const [selectedServiceSlug, setSelectedServiceSlug] = useState('');
  const [serviceDraft, setServiceDraft] = useState(null);

  const [selectedPostSlug, setSelectedPostSlug] = useState('');
  const [postDraft, setPostDraft] = useState(null);

  const [pickerCallback, setPickerCallback] = useState(null);
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [showPwModal, setShowPwModal] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/laa-login', { replace: true });
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    try {
      if (!(await clearSiteCache())) {
        throw new Error('Could not refresh content from the CMS. Check the backend connection and try again.');
      }
      notify('ok', 'Site cache cleared and latest content loaded.');
    } catch (err) {
      notify('err', err.message || 'Failed to clear site cache.');
    } finally {
      setClearingCache(false);
    }
  };

  const notify = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice((cur) => (cur?.text === text ? null : cur)), 4000);
  };

  const loadAdminData = useCallback(async () => {
    const [compList, mediaList] = await Promise.all([cmsApi.getComponents(), cmsApi.getMedia()]);
    setComponents(compList);
    setMedia(mediaList);
    const active = compList.find((c) => c.key === selectedKey) || compList[0];
    if (active) {
      setSelectedKey(active.key);
      setDraft(active.data);
      setRawJson(JSON.stringify(active.data, null, 2));
    }
  }, [selectedKey]);

  useEffect(() => {
    if (!user) return;
    document.title = 'Dashboard | Leena Ambwani & Associates';
    loadAdminData().catch(() => {});
  }, [user, loadAdminData]);

  useEffect(() => {
    if (!selectedServiceSlug && services.length) {
      setSelectedServiceSlug(services[0].slug);
      setServiceDraft({
        ...services[0],
        keywordsText: (services[0].keywords || []).join(', '),
        itemsText: (services[0].items || []).join('\n'),
      });
    }
  }, [services, selectedServiceSlug]);

  useEffect(() => {
    if (!selectedPostSlug && posts.length) {
      setSelectedPostSlug(posts[0].slug);
      setPostDraft({ ...posts[0], bodyJson: JSON.stringify(posts[0].body || [], null, 2) });
    }
  }, [posts, selectedPostSlug]);

  if (!authChecked) {
    return (
      <section className="ag-section admin-page">
        <div className="container"><p className="admin-loading">Loading…</p></div>
      </section>
    );
  }

  // Stealth protection: unauthenticated requests to /admin render the standard 404 page.
  if (!user) {
    return <NotFound />;
  }

  const selectComponent = (c) => {
    setSelectedKey(c.key);
    setDraft(c.data);
    setRawJson(JSON.stringify(c.data, null, 2));
    setJsonMode(false);
  };

  const handleSaveComponent = async () => {
    setSaving(true);
    try {
      const payload = jsonMode ? JSON.parse(rawJson) : draft;
      const updated = await cmsApi.updateComponent(selectedKey, payload);
      setComponents((list) => list.map((c) => (c.key === selectedKey ? updated : c)));
      setDraft(updated.data);
      setRawJson(JSON.stringify(updated.data, null, 2));
      await refreshContent();
      notify('ok', `Saved "${updated.label}" successfully.`);
    } catch (err) {
      notify('err', err.message || 'Failed to save component.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetComponent = async () => {
    setSaving(true);
    try {
      const reset = await cmsApi.resetComponent(selectedKey);
      setComponents((list) => list.map((c) => (c.key === selectedKey ? reset : c)));
      setDraft(reset.data);
      setRawJson(JSON.stringify(reset.data, null, 2));
      await refreshContent();
      notify('ok', `Reset "${reset.label}" to defaults.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFile = async (file, meta = {}) => {
    try {
      const uploaded = await cmsApi.uploadImage(file, meta);
      setMedia((m) => [uploaded, ...m]);
      notify('ok', `Uploaded ${uploaded.originalName}`);
      return uploaded;
    } catch (err) {
      notify('err', err.message);
      return null;
    }
  };

  const handleReplaceMedia = async (id, file) => {
    try {
      const updated = await cmsApi.replaceMedia(id, file);
      setMedia((m) => m.map((x) => (x.id === id ? updated : x)));
      await refreshContent();
      notify('ok', 'Image replaced.');
    } catch (err) {
      notify('err', err.message);
    }
  };

  const handleDeleteMedia = async (id) => {
    try {
      await cmsApi.deleteMedia(id);
      setMedia((m) => m.filter((x) => x.id !== id));
      notify('ok', 'Image deleted.');
    } catch (err) {
      notify('err', err.message);
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!serviceDraft) return;
    setSaving(true);
    try {
      const body = {
        slug: serviceDraft.slug,
        title: serviceDraft.title,
        icon: serviceDraft.icon || 'faBriefcase',
        intro: serviceDraft.intro || '',
        note: serviceDraft.note || '',
        imageSlot: serviceDraft.imageSlot || '',
        keywords: serviceDraft.keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
        items: serviceDraft.itemsText.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      if (serviceDraft.isNew) {
        await cmsApi.createService(body);
        notify('ok', 'Created new service.');
      } else {
        await cmsApi.updateService(serviceDraft.slug, body);
        notify('ok', 'Service updated.');
      }
      await refreshContent();
    } catch (err) {
      notify('err', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (slug) => {
    setSaving(true);
    try {
      await cmsApi.deleteService(slug);
      await refreshContent();
      setSelectedServiceSlug('');
      notify('ok', 'Service deleted.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!postDraft) return;
    setSaving(true);
    try {
      const body = {
        slug: postDraft.slug,
        title: postDraft.title,
        category: postDraft.category,
        date: postDraft.date,
        imageSlot: postDraft.imageSlot || '',
        body: JSON.parse(postDraft.bodyJson),
      };
      if (postDraft.isNew) {
        await cmsApi.createPost(body);
        notify('ok', 'Created new blog post.');
      } else {
        await cmsApi.updatePost(postDraft.slug, body);
        notify('ok', 'Blog post updated.');
      }
      await refreshContent();
    } catch (err) {
      notify('err', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (slug) => {
    setSaving(true);
    try {
      await cmsApi.deletePost(slug);
      await refreshContent();
      setSelectedPostSlug('');
      notify('ok', 'Blog post deleted.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await cmsApi.changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '' });
      setShowPwModal(false);
      notify('ok', 'Password updated.');
    } catch (err) {
      notify('err', err.message);
    }
  };

  const activeComponent = components.find((c) => c.key === selectedKey);

  return (
    <section className="ag-section admin-page">
      <div className="container">
        <header className="admin-topbar">
          <div>
            <span className="ag-label"><i>CMS</i> Content &amp; Media Manager</span>
            <h1 className="admin-title">Website Admin Dashboard</h1>
          </div>
          <div className="admin-topbar__actions">
            <span className="admin-user">{user.name} ({user.email})</span>
            <button type="button" className="admin-mini-btn" onClick={() => setShowPwModal((v) => !v)}>
              Change password
            </button>
            <Link to="/" className="admin-mini-btn">View site</Link>
            <button type="button" className="admin-mini-btn" onClick={handleClearCache} disabled={clearingCache}>
              {clearingCache ? 'Clearing…' : 'Clear site cache'}
            </button>
            <Button variant="outline" size="sm" onClick={handleLogout}>Sign out</Button>
          </div>
        </header>

        {notice && (
          <div className={`admin-alert ${notice.type === 'ok' ? 'admin-alert--ok' : 'admin-alert--err'}`} role="status">
            <Ico icon={notice.type === 'ok' ? faCircleCheck : faTriangleExclamation} />
            <span>{notice.text}</span>
          </div>
        )}

        {showPwModal && (
          <form onSubmit={handlePasswordChange} className="admin-card admin-pw-box">
            <h3>Update Admin Password</h3>
            <div className="admin-pw-grid">
              <div className="admin-field">
                <label>Current password</label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>New password (10+ chars, upper/lower/number)</label>
                <input
                  type="password"
                  required
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-row-actions">
              <Button type="submit" size="sm">Update password</Button>
              <button type="button" className="admin-mini-btn" onClick={() => setShowPwModal(false)}>Cancel</button>
            </div>
          </form>
        )}

        <div className="filter-bar filter-bar--left admin-tabs">
          {[
            ['components', `Components (${components.length})`],
            ['services', `Services (${services.length})`],
            ['posts', `Blog Posts (${posts.length})`],
            ['media', `Media Library (${media.length})`],
          ].map(([k, label]) => (
            <button key={k} type="button" className={tab === k ? 'is-active' : ''} onClick={() => setTab(k)}>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {tab === 'components' && (
          <div className="admin-split">
            <aside className="admin-sidebar admin-card">
              {components.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={`admin-nav-btn ${c.key === selectedKey ? 'is-active' : ''}`}
                  onClick={() => selectComponent(c)}
                >
                  <small>{c.category}</small>
                  <strong>{c.label}</strong>
                </button>
              ))}
            </aside>

            <div className="admin-main admin-card">
              {activeComponent && draft && (
                <>
                  <div className="admin-main__head">
                    <div>
                      <span className="admin-badge">{activeComponent.key}</span>
                      <h2>{activeComponent.label}</h2>
                      <p>{activeComponent.description}</p>
                    </div>
                    <div className="admin-row-actions">
                      <button type="button" className="admin-mini-btn" onClick={() => setJsonMode((m) => !m)}>
                        {jsonMode ? 'Visual editor' : 'JSON editor'}
                      </button>
                      <button type="button" className="admin-mini-btn" onClick={handleResetComponent} disabled={saving}>
                        Reset defaults
                      </button>
                      <Button size="sm" onClick={handleSaveComponent} disabled={saving}>
                        {saving ? 'Saving…' : 'Save changes'}
                      </Button>
                    </div>
                  </div>

                  {jsonMode ? (
                    <textarea
                      className="admin-json"
                      rows={24}
                      value={rawJson}
                      onChange={(e) => setRawJson(e.target.value)}
                    />
                  ) : (
                    <StructuredEditor
                      value={draft}
                      onChange={(next) => {
                        setDraft(next);
                        setRawJson(JSON.stringify(next, null, 2));
                      }}
                      onPickMedia={(cb) => setPickerCallback(() => cb)}
                      onUploadFile={(file) => handleUploadFile(file, { componentKey: selectedKey })}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'services' && (
          <div className="admin-split">
            <aside className="admin-sidebar admin-card">
              <button
                type="button"
                className="admin-nav-btn admin-nav-btn--new"
                onClick={() => {
                  setSelectedServiceSlug('__new__');
                  setServiceDraft({
                    isNew: true,
                    slug: '',
                    title: '',
                    icon: 'faBriefcase',
                    intro: '',
                    note: '',
                    imageSlot: '',
                    keywordsText: '',
                    itemsText: '',
                  });
                }}
              >
                + Add new service
              </button>
              {services.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className={`admin-nav-btn ${s.slug === selectedServiceSlug ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedServiceSlug(s.slug);
                    setServiceDraft({
                      ...s,
                      keywordsText: (s.keywords || []).join(', '),
                      itemsText: (s.items || []).join('\n'),
                    });
                  }}
                >
                  <small>{s.slug}</small>
                  <strong>{s.title}</strong>
                </button>
              ))}
            </aside>

            <form className="admin-main admin-card" onSubmit={handleSaveService}>
              {serviceDraft && (
                <>
                  <div className="admin-main__head">
                    <h2>{serviceDraft.isNew ? 'Create Service' : serviceDraft.title}</h2>
                    <div className="admin-row-actions">
                      {!serviceDraft.isNew && (
                        <button
                          type="button"
                          className="admin-mini-btn admin-mini-btn--danger"
                          onClick={() => handleDeleteService(serviceDraft.slug)}
                        >
                          Delete
                        </button>
                      )}
                      <Button type="submit" size="sm" disabled={saving}>
                        {saving ? 'Saving…' : 'Save service'}
                      </Button>
                    </div>
                  </div>
                  <div className="admin-group">
                    <div className="admin-field">
                      <label>Slug (URL identifier)</label>
                      <input
                        type="text"
                        required
                        disabled={!serviceDraft.isNew}
                        value={serviceDraft.slug}
                        onChange={(e) => setServiceDraft({ ...serviceDraft, slug: e.target.value })}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Title</label>
                      <input
                        type="text"
                        required
                        value={serviceDraft.title}
                        onChange={(e) => setServiceDraft({ ...serviceDraft, title: e.target.value })}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Hover / Banner Image</label>
                      <ImageFieldControl
                        value={serviceDraft.imageSlot}
                        onChange={(val) => setServiceDraft({ ...serviceDraft, imageSlot: val })}
                        onPickMedia={(cb) => setPickerCallback(() => cb)}
                        onUploadFile={(file) => handleUploadFile(file, { componentKey: 'services', slotKey: serviceDraft.slug })}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Intro (optional)</label>
                      <textarea rows={2} value={serviceDraft.intro || ''} onChange={(e) => setServiceDraft({ ...serviceDraft, intro: e.target.value })} />
                    </div>
                    <div className="admin-field">
                      <label>Scope items (one per line)</label>
                      <textarea rows={8} required value={serviceDraft.itemsText} onChange={(e) => setServiceDraft({ ...serviceDraft, itemsText: e.target.value })} />
                    </div>
                    <div className="admin-field">
                      <label>Search keywords (comma-separated)</label>
                      <input type="text" value={serviceDraft.keywordsText} onChange={(e) => setServiceDraft({ ...serviceDraft, keywordsText: e.target.value })} />
                    </div>
                    <div className="admin-field">
                      <label>Footnote (optional)</label>
                      <textarea rows={2} value={serviceDraft.note || ''} onChange={(e) => setServiceDraft({ ...serviceDraft, note: e.target.value })} />
                    </div>
                  </div>
                </>
              )}
            </form>
          </div>
        )}

        {tab === 'posts' && (
          <div className="admin-split">
            <aside className="admin-sidebar admin-card">
              <button
                type="button"
                className="admin-nav-btn admin-nav-btn--new"
                onClick={() => {
                  setSelectedPostSlug('__new__');
                  setPostDraft({
                    isNew: true,
                    slug: '',
                    title: '',
                    category: 'Companies Act,2013',
                    date: new Date().toISOString().slice(0, 10),
                    imageSlot: '',
                    bodyJson: '[\n  "Write your article paragraph here."\n]',
                  });
                }}
              >
                + Add new post
              </button>
              {posts.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  className={`admin-nav-btn ${p.slug === selectedPostSlug ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedPostSlug(p.slug);
                    setPostDraft({ ...p, bodyJson: JSON.stringify(p.body || [], null, 2) });
                  }}
                >
                  <small>{p.category} · {p.date}</small>
                  <strong>{p.title}</strong>
                </button>
              ))}
            </aside>

            <form className="admin-main admin-card" onSubmit={handleSavePost}>
              {postDraft && (
                <>
                  <div className="admin-main__head">
                    <h2>{postDraft.isNew ? 'Create Blog Post' : postDraft.title}</h2>
                    <div className="admin-row-actions">
                      {!postDraft.isNew && (
                        <button
                          type="button"
                          className="admin-mini-btn admin-mini-btn--danger"
                          onClick={() => handleDeletePost(postDraft.slug)}
                        >
                          Delete
                        </button>
                      )}
                      <Button type="submit" size="sm" disabled={saving}>
                        {saving ? 'Saving…' : 'Save post'}
                      </Button>
                    </div>
                  </div>
                  <div className="admin-group">
                    <div className="admin-field">
                      <label>Slug</label>
                      <input type="text" required disabled={!postDraft.isNew} value={postDraft.slug} onChange={(e) => setPostDraft({ ...postDraft, slug: e.target.value })} />
                    </div>
                    <div className="admin-field">
                      <label>Title</label>
                      <input type="text" required value={postDraft.title} onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })} />
                    </div>
                    <div className="admin-pw-grid">
                      <div className="admin-field">
                        <label>Category</label>
                        <input type="text" required value={postDraft.category} onChange={(e) => setPostDraft({ ...postDraft, category: e.target.value })} />
                      </div>
                      <div className="admin-field">
                        <label>Date (YYYY-MM-DD)</label>
                        <input type="date" required value={postDraft.date} onChange={(e) => setPostDraft({ ...postDraft, date: e.target.value })} />
                      </div>
                    </div>
                    <div className="admin-field">
                      <label>Banner Image (optional)</label>
                      <ImageFieldControl
                        value={postDraft.imageSlot}
                        onChange={(val) => setPostDraft({ ...postDraft, imageSlot: val })}
                        onPickMedia={(cb) => setPickerCallback(() => cb)}
                        onUploadFile={(file) => handleUploadFile(file, { componentKey: 'posts', slotKey: postDraft.slug })}
                      />
                    </div>
                    <div className="admin-field">
                      <label>Body Blocks (JSON array)</label>
                      <textarea className="admin-json" rows={14} value={postDraft.bodyJson} onChange={(e) => setPostDraft({ ...postDraft, bodyJson: e.target.value })} />
                    </div>
                  </div>
                </>
              )}
            </form>
          </div>
        )}

        {tab === 'media' && (
          <div className="admin-card">
            <div className="admin-main__head">
              <div>
                <h2>Uploaded Images</h2>
                <p>Upload JPEG, PNG, WebP, GIF, or AVIF images (up to 5 MB) and copy or replace URLs anytime.</p>
              </div>
              <label className="btn btn--sm btn--grad">
                + Upload new image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadFile(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {media.length === 0 ? (
              <p className="admin-empty">No images uploaded yet. Click &ldquo;Upload new image&rdquo; to add one.</p>
            ) : (
              <div className="admin-media-grid">
                {media.map((m) => (
                  <div key={m.id} className="admin-media-card">
                    <img src={m.url} alt={m.alt || m.originalName} />
                    <div className="admin-media-card__body">
                      <strong title={m.originalName}>{m.originalName}</strong>
                      <small>{Math.round(m.sizeBytes / 1024)} KB · {m.mimeType.replace('image/', '').toUpperCase()}</small>
                      <code>{m.url}</code>
                      <div className="admin-media-card__actions">
                        <button
                          type="button"
                          className="admin-mini-btn"
                          onClick={() => {
                            navigator.clipboard?.writeText(m.url);
                            notify('ok', `Copied ${m.url}`);
                          }}
                        >
                          <Ico icon={faLink} /> Copy URL
                        </button>
                        <label className="admin-mini-btn">
                          Replace
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                            hidden
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleReplaceMedia(m.id, f);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          className="admin-mini-btn admin-mini-btn--danger"
                          onClick={() => handleDeleteMedia(m.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {pickerCallback && (
          <div className="admin-modal-backdrop" onClick={() => setPickerCallback(null)}>
            <div className="admin-modal admin-card" onClick={(e) => e.stopPropagation()}>
              <div className="admin-main__head">
                <h3>Pick an uploaded image</h3>
                <button type="button" className="admin-mini-btn" onClick={() => setPickerCallback(null)}>
                  <Ico icon={faXmark} /> Close
                </button>
              </div>
              {media.length === 0 ? (
                <p className="admin-empty">No uploaded images yet. Use &ldquo;Upload image&rdquo; directly on the field.</p>
              ) : (
                <div className="admin-media-grid">
                  {media.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="admin-media-pick"
                      onClick={() => {
                        pickerCallback(m.url);
                        setPickerCallback(null);
                      }}
                    >
                      <img src={m.url} alt={m.alt || m.originalName} />
                      <span><Ico icon={faCheck} /> {m.originalName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
