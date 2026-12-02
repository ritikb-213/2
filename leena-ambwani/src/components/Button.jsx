import { Link } from 'react-router-dom';

function updateCursor(e) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--y', `${e.clientY - rect.top}px`);
}

/**
 * Shared button/link CTA with a mouse-following radial gradient hover effect
 * driven by `--x` and `--y` CSS custom properties updated on mouseenter and mousemove.
 */
export default function Button({
  to,
  href,
  variant = 'default',
  size = 'md',
  className = '',
  type = 'button',
  onMouseEnter,
  onMouseMove,
  children,
  ...rest
}) {
  const classes = [
    'btn',
    variant !== 'default' && `btn--${variant}`,
    size !== 'md' && `btn--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleMouseEnter = (e) => {
    updateCursor(e);
    onMouseEnter?.(e);
  };

  const handleMouseMove = (e) => {
    updateCursor(e);
    onMouseMove?.(e);
  };

  const shared = {
    className: classes,
    onMouseEnter: handleMouseEnter,
    onMouseMove: handleMouseMove,
  };

  if (to) {
    return (
      <Link to={to} {...shared} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} {...shared} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} {...shared} {...rest}>
      {children}
    </button>
  );
}
