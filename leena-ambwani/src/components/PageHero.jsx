import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faHouse } from '@fortawesome/free-solid-svg-icons';

const ease = [0.22, 1, 0.36, 1];

/** Inner-page banner with breadcrumbs. crumbs: [{ to?, label }] */
export default function PageHero({ title, text, crumbs = [], icon }) {
  return (
    <section className="page-hero">
      <div className="page-hero__bg" aria-hidden="true">
        <span className="orb orb--1" />
        <span className="orb orb--2" />
      </div>
      <div className="container page-hero__inner">
        <motion.nav
          className="breadcrumbs"
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          <Link to="/"><FontAwesomeIcon icon={faHouse} /> Home</Link>
          {crumbs.map((c) => (
            <span key={c.label}>
              <FontAwesomeIcon icon={faChevronRight} className="breadcrumbs__sep" />
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </motion.nav>
        {icon && (
          <motion.div
            className="page-hero__icon"
            initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.05 }}
          >
            {icon}
          </motion.div>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
        >
          {title}
        </motion.h1>
        {text && (
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.2 }}
          >
            {text}
          </motion.p>
        )}
      </div>
    </section>
  );
}
