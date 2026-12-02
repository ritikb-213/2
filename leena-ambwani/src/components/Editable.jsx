import { useAuth } from '../context/AuthContext';

/**
 * Wraps a frontend section/component so authenticated admins in Edit Mode can
 * click to edit its text, links, and images inline. When unauthenticated or when
 * Edit Mode is off, renders children directly with zero extra DOM wrappers.
 */
export default function Editable({ componentKey, label, children }) {
  const auth = useAuth();

  if (!auth?.user || !auth.editMode) {
    return children;
  }

  return (
    <div className="cms-editable">
      <button
        type="button"
        className="cms-editable__trigger"
        onClick={() => auth.setEditingKey(componentKey)}
        aria-label={`Edit ${label}`}
      >
        Edit {label}
      </button>
      {children}
    </div>
  );
}
