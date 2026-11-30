import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Ico } from './icons';
import { faArrowRight } from './icons';

/** Circular link with text running around a slowly rotating ring. */
export default function RotatingBadge({ to, label, ring = 'BOOK A CONSULTATION • COMPANY SECRETARIES • ' }) {
  const id = useId().replace(/:/g, '');
  return (
    <Link to={to} className="rbadge" aria-label={label}>
      <svg className="rbadge__ring" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <path id={id} d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text><textPath href={`#${id}`} textLength="289">{ring}</textPath></text>
      </svg>
      <span className="rbadge__core"><Ico icon={faArrowRight} /></span>
    </Link>
  );
}
