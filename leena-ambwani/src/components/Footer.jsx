import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ico } from './icons';
import { faArrowRight } from './icons';
import { faFacebookF, faLinkedinIn } from './icons';
import logo from '../assets/images/logo.png';
import { nav, site } from '../data/site';
import { services } from '../data/services';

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
  return (
    <footer className="site-footer ag-footer">
      <div className="ag-hero__glow" aria-hidden="true" />
      <div className="container">
        <div className="ag-footer__top">
          <div className="ag-footer__brand">
            <Link to="/" className="footer-logo" aria-label={site.name}>
              <img src={logo} alt={site.name} width="291" height="69" loading="lazy" />
            </Link>
            <p>
              <b>{site.name}</b> provides a diverse assortment of services to businesses from inception to dissolution.
            </p>
            <Link to="/compliance-tools#book" className="btn btn--grad">
              Book a consultation <span className="btn__chip"><Ico icon={faArrowRight} /></span>
            </Link>
          </div>

          <div className="ag-footer__col">
            <h4>Firm</h4>
            <ul>
              {nav.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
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
            {site.phones.map((p) => <a key={p.href} href={p.href}>{p.label}</a>)}
          </div>
        </div>

        <div className="footer-wordmark hatch hatch--light" aria-hidden="true">Leena Ambwani</div>

        <div className="footer-bottom">
          <span>© {year} {site.name}. All Rights Reserved.</span>
          <span>
            Registered with the Institute of Company Secretaries of India (ICSI) · Photography via{' '}
            <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
