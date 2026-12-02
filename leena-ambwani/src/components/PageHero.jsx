import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Ico } from './icons';
import { faChevronRight } from './icons';
import { ParallaxImg } from './Ag';
import { introDelay } from './Preloader';
import Editable from './Editable';

const ease = [0.16, 1, 0.3, 1];

function Line({ children, delay = 0, className = '' }) {
  delay += introDelay();
  return (
    <span className={`mega-line ${className}`}>
      <motion.span initial={{ y: '108%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, ease, delay }}>
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Dark inner-page banner: breadcrumbs, a huge two-line title (the "*accent*" part drops to an
 * indented second line in serif italic) and a label + intro on the right. `icon` shows beside the label.
 */
export default function PageHero({ title, text, crumbs = [], label, icon, media, mediaAlt = '' }) {
  const [first, accent] = title.split('*');
  const plain = title.replace(/\*/g, '');
  const size = plain.length > 34 ? 'is-xlong' : plain.length > 18 ? 'is-long' : '';
  const pageLabel = label || crumbs[crumbs.length - 1]?.label;

  return (
    <Editable componentKey="pageHeroes" label="Page Hero">
      <section className={`ag-page-hero ${media ? 'has-media' : ''}`}>
      <div className="ag-hero__glow" aria-hidden="true" />
      <div className="ag-hero__orbits ag-hero__orbits--sm" aria-hidden="true"><span /><span /></div>
      <div className="container">
        <motion.nav
          className="ag-crumbs"
          aria-label="Breadcrumb"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <Link to="/">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label}>
              <Ico icon={faChevronRight} />
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </motion.nav>

        <div className="ag-page-hero__grid">
          <h1 className={`mega ag-page-hero__title ${size}`} aria-label={plain}>
            <span aria-hidden="true">
              {first.trim() && <Line delay={0.05}>{first.trim()}</Line>}
              {accent && (first.trim()
                ? <Line delay={0.18} className="mega-line--indent"><em className="key">{accent}</em></Line>
                : <Line delay={0.05}><em className="key">{accent}</em></Line>)}
            </span>
          </h1>
          {(text || pageLabel) && (
            <motion.div
              className="ag-page-hero__aside"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.35 }}
            >
              {pageLabel && (
                <span className="ag-label ag-label--light">
                  {icon && <span className="ag-page-hero__icon">{icon}</span>}
                  {pageLabel}
                </span>
              )}
              {text && <p>{text}</p>}
            </motion.div>
          )}
        </div>
      </div>
      {media && (
        <motion.div
          className="ag-page-hero__media"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        >
          <ParallaxImg src={media} alt={mediaAlt} />
        </motion.div>
      )}
    </section>
    </Editable>
  );
}
