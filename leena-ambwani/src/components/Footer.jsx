import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ico } from './icons';
import { faArrowRight } from './icons';
import { faFacebookF, faLinkedinIn } from './icons';
import logo from '../assets/images/logo.png';
import kudosLogo from '../assets/images/kudos-intech.png';
import Button from './Button';
import { useContent } from '../context/useContent';
import Editable from './Editable';

function useIstTime() {
  const fmt = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Footer() {
  const year = new Date().getFullYear();
  const time = useIstTime();
  const { components, services } = useContent();
  const site = components.siteSettings;
  const nav = components.navigation.links;
  const footer = components.footer;
  return (
    <Editable componentKey="footer" label="Footer">
      <footer className="site-footer ag-footer">
        <div className="ag-hero__glow" aria-hidden="true" />
        <div className="container">
          <div className="ag-footer__top">
            <div className="ag-footer__brand">
              <Link to="/" className="footer-logo" aria-label={site.name}>
                <img src={logo} alt={site.name} width="291" height="69" loading="lazy" />
              </Link>
              <p>
                <b>{site.name}</b> {footer.description}
              </p>
              <Button to={footer.ctaTo} variant="grad">
                {footer.ctaLabel} <span className="btn__chip"><Ico icon={faArrowRight} /></span>
              </Button>
            </div>

            <div className="ag-footer__col">
              <h4>Firm</h4>
              <ul>
                {nav.map((n, i) => <li key={`${n.to}-${i}`}><Link to={n.to}>{n.label}</Link></li>)}
              </ul>
            </div>

            <div className="ag-footer__col">
              <h4>Key services</h4>
              <ul>
                {services.slice(0, 6).map((s) => (
                  <li key={s.slug}><Link to={`/services/${s.slug}`}>{s.title.replace(/Services (Pertaining to|Under) /i, '')}</Link></li>
                ))}
              </ul>
            </div>

            <div className="ag-footer__col">
              <h4>Follow</h4>
              <ul>
                <li><a href={site.social.linkedin} target="_blank" rel="noreferrer"><Ico icon={faLinkedinIn} fixedWidth /> LinkedIn</a></li>
                <li><a href={site.social.facebook} target="_blank" rel="noreferrer"><Ico icon={faFacebookF} fixedWidth /> Facebook</a></li>
              </ul>
            </div>
          </div>

          <div className="ag-footer__office">
            <div>
              <h3>Ahmedabad</h3>
              <p className="ag-footer__time"><i /> <b>{time}</b> local time</p>
            </div>
            <p>{site.address.join(' ')}</p>
            <div className="ag-footer__lines">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              {site.phones.map((p, i) => <a key={`${p.href}-${i}`} href={p.href}>{p.label}</a>)}
            </div>
          </div>

          <div className="footer-wordmark hatch hatch--light" aria-hidden="true">{footer.wordmark}</div>

          <div className="footer-bottom">
            <span>© {year} {site.name}. All Rights Reserved.</span>
            <span>
              Registered with the Institute of Company Secretaries of India (ICSI)
            </span>
            <div className="footer-credit">
              <span>Designed &amp; Developed By</span>
              <img src={kudosLogo} alt="Kudos Intech" width="96" height="32" loading="lazy" />
            </div>
          </div>
        </div>
      </footer>
    </Editable>
  );
}
