import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPhone, faLocationDot, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { faFacebookF, faLinkedinIn } from '@fortawesome/free-brands-svg-icons';
import logo from '../assets/images/logo.png';
import { nav, site } from '../data/site';
import { services } from '../data/services';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="site-footer__glow" aria-hidden="true" />
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col footer-col--brand">
            <Link to="/" className="footer-logo">
              <img src={logo} alt={site.name} width="291" height="69" loading="lazy" />
            </Link>
            <p>
              Practicing Company Secretaries in Ahmedabad, registered with the Institute of Company Secretaries of
              India (ICSI), helping businesses from inception to dissolution.
            </p>
            <div className="footer-social">
              <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                <FontAwesomeIcon icon={faFacebookF} />
              </a>
              <a href={site.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <FontAwesomeIcon icon={faLinkedinIn} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              {nav.map((n) => (
                <li key={n.to}>
                  <Link to={n.to}><FontAwesomeIcon icon={faChevronRight} /> {n.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Key Services</h4>
            <ul>
              {services.slice(0, 6).map((s) => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`}><FontAwesomeIcon icon={faChevronRight} /> {s.title.replace(/Services Pertaining to /i, '')}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact Us</h4>
            <ul className="footer-contact">
              <li>
                <FontAwesomeIcon icon={faLocationDot} />
                <span>{site.address.join(' ')}</span>
              </li>
              <li>
                <FontAwesomeIcon icon={faPhone} />
                <span>
                  {site.phones.map((p) => (
                    <a key={p.href} href={p.href}>{p.label}</a>
                  ))}
                </span>
              </li>
              <li>
                <FontAwesomeIcon icon={faEnvelope} />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} {site.name}. All rights reserved.</span>
          <span>Registered with the Institute of Company Secretaries of India (ICSI)</span>
        </div>
      </div>
    </footer>
  );
}
