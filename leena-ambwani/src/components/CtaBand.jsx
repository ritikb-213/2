import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Ico } from './icons';
import { faArrowRight, faPhone } from './icons';
import { Reveal } from './Reveal';
import RotatingBadge from './RotatingBadge';
import { site } from '../data/site';

const ease = [0.22, 1, 0.36, 1];

export default function CtaBand({
  title = 'Contact Us',
  text = site.address.join(' '),
}) {
  return (
    <section className="cta-band-wrap">
      <div className="container">
        <Reveal className="cta-band" from="zoom">
          <div className="cta-band__rings" aria-hidden="true">
            <span /><span /><span />
          </div>
          <div className="cta-band__display" aria-label="Let’s talk.">
            <motion.span className="mask-line" initial="hidden" whileInView="show" viewport={{ once: true }}>
              <motion.span variants={{ hidden: { y: '105%' }, show: { y: 0, transition: { duration: 0.9, ease } } }}>
                Let’s
              </motion.span>
            </motion.span>
            <span className="cta-band__talk">
              <RotatingBadge to="/compliance-tools#book" label="Book a consultation" />
              <motion.span className="mask-line" initial="hidden" whileInView="show" viewport={{ once: true }}>
                <motion.span className="hatch hatch--light" variants={{ hidden: { y: '105%' }, show: { y: 0, transition: { duration: 0.9, ease, delay: 0.12 } } }}>
                  talk.
                </motion.span>
              </motion.span>
            </span>
          </div>
          <div className="cta-band__text">
            <h2>{title}</h2>
            <p>{text}</p>
            <div className="cta-band__actions">
              <Link to="/contact-us" className="btn btn--light">
                Contact Us <Ico icon={faArrowRight} />
              </Link>
              <a href={site.phones[0].href} className="btn btn--ghost">
                <Ico icon={faPhone} /> {site.phones[0].label}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
