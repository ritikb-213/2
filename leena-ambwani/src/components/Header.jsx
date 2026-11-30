import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPhone, faBars, faXmark, faArrowRight, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import { faFacebookF, faLinkedinIn } from '@fortawesome/free-brands-svg-icons';
import logo from '../assets/images/logo.png';
import { nav, site } from '../data/site';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__social">
            <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <FontAwesomeIcon icon={faFacebookF} />
            </a>
            <a href={site.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <FontAwesomeIcon icon={faLinkedinIn} />
            </a>
            <span className="topbar__tag">{site.tagline}</span>
          </div>
          <div className="topbar__contact">
            <a href={`mailto:${site.email}`}>
              <FontAwesomeIcon icon={faEnvelope} /> {site.email}
            </a>
            <a href={site.phones[0].href}>
              <FontAwesomeIcon icon={faPhone} /> {site.phones[0].label}
            </a>
          </div>
        </div>
      </div>

      <div className="navbar">
        <div className="container navbar__inner">
          <Link to="/" className="brand" aria-label={`${site.name} — Home`}>
            <img src={logo} alt={site.name} width="291" height="69" />
          </Link>

          <nav className="nav" aria-label="Primary">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav__link">
                {({ isActive }) => (
                  <>
                    {n.label}
                    {isActive && <motion.span layoutId="nav-underline" className="nav__underline" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <Link to="/contact-us" className="btn btn--sm navbar__cta">
            Get Consultation <FontAwesomeIcon icon={faArrowRight} />
          </Link>

          <button
            className={`burger ${open ? 'is-open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              id="mobile-menu"
              className="mobile-menu"
              aria-label="Mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mobile-menu__head">
                <span>Menu</span>
                <button onClick={() => setOpen(false)} aria-label="Close menu" autoFocus>
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </div>
              <ul>
                {nav.map((n, i) => (
                  <motion.li
                    key={n.to}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                  >
                    <NavLink to={n.to} end={n.to === '/'}>
                      {n.label}
                      <FontAwesomeIcon icon={faArrowRight} />
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="mobile-menu__contact">
                <a href={site.phones[0].href}><FontAwesomeIcon icon={faPhone} /> {site.phones[0].label}</a>
                <a href={`mailto:${site.email}`}><FontAwesomeIcon icon={faEnvelope} /> {site.email}</a>
                <span><FontAwesomeIcon icon={faLocationDot} /> Bopal, Ahmedabad</span>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
