import { useState } from 'react';

export function isImageField(key, val) {
  if (typeof val !== 'string') return false;
  const k = key.toLowerCase();
  return (
    k === 'image' ||
    k === 'src' ||
    k === 'sm' ||
    k === 'thumb' ||
    k === 'hover' ||
    k === 'imageslot' ||
    k.endsWith('image') ||
    val.startsWith('/uploads/') ||
    val.includes('images.unsplash.com')
  );
}

export function formatFieldLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function ImageFieldControl({ value, onChange, onPickMedia, onUploadFile }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await onUploadFile(file);
      if (uploaded?.url) onChange(uploaded.url);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="admin-img-field">
      {value && <img src={value} alt="" className="admin-img-field__preview" />}
      <div className="admin-img-field__controls">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /uploads/..."
        />
        <div className="admin-img-field__actions">
          <label className="admin-mini-btn">
            {uploading ? 'Uploading…' : 'Upload image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              hidden
              onChange={handleFile}
              disabled={uploading}
            />
          </label>
          {onPickMedia && (
            <button type="button" className="admin-mini-btn" onClick={() => onPickMedia(onChange)}>
              Choose from library
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function StructuredEditor({ value, onChange, onPickMedia, onUploadFile, path = '' }) {
  if (value === null || value === undefined) return null;

  if (typeof value === 'string') {
    const imgField = isImageField(path.split('.').pop() || '', value);
    if (imgField) {
      return (
        <ImageFieldControl
          value={value}
          onChange={onChange}
          onPickMedia={onPickMedia}
          onUploadFile={onUploadFile}
        />
      );
    }
    const long = value.length > 90 || value.includes('\n');
    return long ? (
      <textarea
        rows={Math.min(6, Math.max(3, Math.ceil(value.length / 80)))}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />
    );
  }

  if (typeof value === 'number') {
    return <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />;
  }

  if (typeof value === 'boolean') {
    return (
      <label className="admin-check">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span>{value ? 'Enabled' : 'Disabled'}</span>
      </label>
    );
  }

  if (Array.isArray(value)) {
    const addEmpty = () => {
      if (value.length === 0 || typeof value[0] === 'string') return onChange([...value, '']);
      if (typeof value[0] === 'object') {
        const template = Object.fromEntries(
          Object.keys(value[0]).map((k) => [k, typeof value[0][k] === 'number' ? 0 : '']),
        );
        return onChange([...value, template]);
      }
      return undefined;
    };

    return (
      <div className="admin-array">
        {value.map((item, idx) => (
          <div key={idx} className="admin-array__item">
            <div className="admin-array__head">
              <span>Item #{idx + 1}</span>
              <button
                type="button"
                className="admin-mini-btn admin-mini-btn--danger"
                onClick={() => onChange(value.filter((_, i) => i !== idx))}
              >
                Remove
              </button>
            </div>
            <StructuredEditor
              value={item}
              path={`${path}[${idx}]`}
              onPickMedia={onPickMedia}
              onUploadFile={onUploadFile}
              onChange={(nextItem) => {
                const copy = [...value];
                copy[idx] = nextItem;
                onChange(copy);
              }}
            />
          </div>
        ))}
        <button type="button" className="admin-mini-btn" onClick={addEmpty}>
          + Add item
        </button>
      </div>
    );
  }

  if (typeof value === 'object') {
    return (
      <div className="admin-group">
        {Object.entries(value).map(([k, v]) => (
          <div key={k} className="admin-field">
            <label>{formatFieldLabel(k)}</label>
            <StructuredEditor
              value={v}
              path={path ? `${path}.${k}` : k}
              onPickMedia={onPickMedia}
              onUploadFile={onUploadFile}
              onChange={(nextVal) => onChange({ ...value, [k]: nextVal })}
            />
          </div>
        ))}
      </div>
    );
  }

  return null;
}
