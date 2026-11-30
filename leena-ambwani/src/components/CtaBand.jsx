import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faPhone } from '@fortawesome/free-solid-svg-icons';
import { Reveal } from './Reveal';
import { site } from '../data/site';

export default function CtaBand({
  title = 'Need help with corporate compliance?',
  text = 'Talk to our practicing Company Secretaries about registrations, annual filings, FEMA, SEBI or any corporate law matter.',
}) {
  return (
    <section className="cta-band-wrap">
      <div className="container">
        <Reveal className="cta-band" from="zoom">
          <div className="cta-band__rings" aria-hidden="true">
            <span /><span /><span />
          </div>
          <div className="cta-band__text">
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-band__actions">
            <Link to="/contact-us" className="btn btn--light">
              Contact Us <FontAwesomeIcon icon={faArrowRight} />
            </Link>
            <a href={site.phones[0].href} className="btn btn--ghost">
              <FontAwesomeIcon icon={faPhone} /> {site.phones[0].label}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
