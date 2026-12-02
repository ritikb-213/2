import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { cmsApi } from '../lib/cmsApi';
import { StructuredEditor } from './CmsEditors';
import Button from './Button';
import { Ico } from './icons';
import { faCheck, faTriangleExclamation, faXmark } from './icons';

export default function InlineEditModal() {
  const { user, editingKey, setEditingKey } = useAuth();
  const { components, refreshContent } = useContent();
  const [draft, setDraft] = useState(null);
  const [media, setMedia] = useState([]);
  const [pickerCb, setPickerCb] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !editingKey) return;
    setError('');
    setDraft(components[editingKey] ? structuredClone(components[editingKey]) : {});
    cmsApi.getMedia().then(setMedia).catch(() => {});
  }, [user, editingKey, components]);

  if (!user || !editingKey || !draft) return null;

  const handleUpload = async (file) => {
    try {
      const uploaded = await cmsApi.uploadImage(file, { componentKey: editingKey });
      setMedia((m) => [uploaded, ...m]);
      return uploaded;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await cmsApi.updateComponent(editingKey, draft);
      await refreshContent();
      setEditingKey(null);
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" onClick={() => setEditingKey(null)}>
      <div className="admin-modal admin-card" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSave}>
          <div className="admin-main__head">
            <div>
              <span className="admin-badge">{editingKey}</span>
              <h3>Inline Edit: {editingKey}</h3>
            </div>
            <div className="admin-row-actions">
              <button type="button" className="admin-mini-btn" onClick={() => setEditingKey(null)}>
                <Ico icon={faXmark} /> Cancel
              </button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? 'Saving…' : 'Save & Apply'}
              </Button>
            </div>
          </div>

          {error && (
            <div className="admin-alert admin-alert--err" role="alert">
              <Ico icon={faTriangleExclamation} /> {error}
            </div>
          )}

          <StructuredEditor
            value={draft}
            onChange={setDraft}
            onUploadFile={handleUpload}
            onPickMedia={(cb) => setPickerCb(() => cb)}
          />
        </form>

        {pickerCb && (
          <div className="admin-modal-backdrop" onClick={() => setPickerCb(null)}>
            <div className="admin-modal admin-card" onClick={(e) => e.stopPropagation()}>
              <div className="admin-main__head">
                <h3>Choose uploaded image</h3>
                <button type="button" className="admin-mini-btn" onClick={() => setPickerCb(null)}>
                  <Ico icon={faXmark} /> Close
                </button>
              </div>
              {media.length === 0 ? (
                <p className="admin-empty">No uploaded images yet. Use &ldquo;Upload image&rdquo; directly.</p>
              ) : (
                <div className="admin-media-grid">
                  {media.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="admin-media-pick"
                      onClick={() => {
                        pickerCb(m.url);
                        setPickerCb(null);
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
    </div>
  );
}
