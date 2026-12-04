import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Ico } from './icons';
import {
  faEnvelope, faPhone, faBars, faXmark, faArrowRight, faLocationDot, faChevronDown, faMagnifyingGlass,
} from './icons';
import logo from '../assets/images/logo.png';
import Icon from './Icon';
import Button from './Button';
import SiteSearch from './SiteSearch';
import { introDelay } from './Preloader';
import { useContent } from '../context/useContent';
import { img } from '../data/images';

export default function Header() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { components, services } = useContent();
  const site = components.siteSettings;
  const navigation = components.navigation;
  const nav = navigation.links;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus after navigating (the pointer may still be over the mega-menu).
  const [megaOff, setMegaOff] = useState(false);
  const prevPath = useRef(pathname);
  useEffect(() => {
    setOpen(false);
    setMobileServicesOpen(false);
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    setMegaOff(true);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, [pathname]);

  useEffect(() => {
    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.classList.toggle('nav-open', open);
    if (open) {
      body.style.overflow = 'hidden';
      if (window.__lenis) window.__lenis.stop();
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      body.classList.remove('nav-open');
      body.style.overflow = previousOverflow;
      if (open && window.__lenis) window.__lenis.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(false);
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="navbar">
        <motion.div
          className="container navbar__inner"
          initial={{ opacity: 0, y: -28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: introDelay() + 0.15 }}
        >
          <Link to="/" className="brand" aria-label={`${site.name} — Home`}>
            <img src={logo} alt={site.name} width="291" height="69" />
          </Link>

          <nav className="nav" aria-label="Primary">
            {nav.map((n) =>
              n.to === '/services' ? (
                <div key={n.to} className={`nav-mega ${megaOff ? 'is-off' : ''}`} onMouseLeave={() => setMegaOff(false)}>
                  <NavLink to={n.to} className="nav__link">
                    {n.label} <Ico icon={faChevronDown} className="nav-mega__chev" />
                  </NavLink>
                  <div className="mega-panel" role="menu" aria-label="Services">
                    <div className="mega-panel__grid">
                      {services.map((s) => (
                        <Link key={s.slug} to={`/services/${s.slug}`} className="mega-item" role="menuitem">
                          <span className="mega-item__icon"><Icon name={s.icon} /></span>
                          <span className="mega-item__text">{s.title}</span>
                          <Ico icon={faArrowRight} className="mega-item__go" />
                        </Link>
                      ))}
                    </div>
                    <Link to={navigation.megaFeature.to} className="mega-feature" style={{ '--mega-img': `url(${navigation.megaFeature.image || img.justiceAlt.sm})` }}>
                      <span className="mega-feature__tag">{navigation.megaFeature.tag}</span>
                      <strong>{navigation.megaFeature.title}</strong>
                      <span>{navigation.megaFeature.description}</span>
                      <span className="mega-feature__go">{navigation.megaFeature.ctaLabel} <Ico icon={faArrowRight} /></span>
                    </Link>
                  </div>
                </div>
              ) : (
                <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav__link">
                  {n.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              className="navbar__search"
              aria-label="Search site"
              title="Search (Ctrl+K)"
              onClick={() => setSearchOpen(true)}
            >
              <Ico icon={faMagnifyingGlass} />
            </button>

            <Button to={navigation.ctaTo} size="sm" className="navbar__cta">
              {navigation.ctaLabel} <span className="btn__chip"><Ico icon={faArrowRight} /></span>
            </Button>

            <button
              className={`burger ${open ? 'is-open' : ''}`}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <Ico icon={open ? faXmark : faBars} />
            </button>
          </div>
        </motion.div>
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
              data-lenis-prevent
              className="mobile-menu"
              aria-label="Mobile"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mobile-menu__head">
                <Link to="/" className="brand mobile-menu__brand" aria-label={`${site.name} — Home`} onClick={() => setOpen(false)}>
                  <img src={logo} alt={site.name} width="291" height="69" />
                </Link>
                <button onClick={() => setOpen(false)} aria-label="Close menu" autoFocus>
                  <Ico icon={faXmark} />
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
                    {n.to === '/services' ? (
                      <>
                        <div className="mobile-menu__services-row">
                          <NavLink to={n.to}>
                            {n.label}
                          </NavLink>
                          <button
                            type="button"
                            className={`mobile-menu__services-toggle ${mobileServicesOpen ? 'is-open' : ''}`}
                            aria-label={`${mobileServicesOpen ? 'Hide' : 'Show'} service links`}
                            aria-expanded={mobileServicesOpen}
                            aria-controls="mobile-service-links"
                            onClick={() => setMobileServicesOpen((expanded) => !expanded)}
                          >
                            <Ico icon={faChevronDown} />
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {mobileServicesOpen && (
                            <motion.ul
                              id="mobile-service-links"
                              className="mobile-menu__submenu"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                            >
                              {services.map((service) => (
                                <li key={service.slug}>
                                  <NavLink to={`/services/${service.slug}`}>
                                    {service.title}
                                  </NavLink>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <NavLink to={n.to} end={n.to === '/'}>
                        {n.label}
                        <Ico icon={faArrowRight} />
                      </NavLink>
                    )}
                  </motion.li>
                ))}
              </ul>
              <div className="mobile-menu__contact">
                <a href={site.phones[0].href}><Ico icon={faPhone} /> {site.phones[0].label}</a>
                <a href={`mailto:${site.email}`}><Ico icon={faEnvelope} /> {site.email}</a>
                <span><Ico icon={faLocationDot} /> Bopal, Ahmedabad</span>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
    <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
