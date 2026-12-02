import { motion } from 'framer-motion';
import { Ico } from './icons';
import { faArrowRight, faPhone } from './icons';
import { Reveal } from './Reveal';
import RotatingBadge from './RotatingBadge';
import Button from './Button';
import { useContent } from '../context/ContentContext';
import Editable from './Editable';

const ease = [0.22, 1, 0.36, 1];

export default function CtaBand({ title, text }) {
  const { components } = useContent();
  const site = components.siteSettings;
  const cta = components.ctaBand;
  const heading = title ?? cta.title;
  const copy = text ?? cta.text ?? site.address.join(' ');

  return (
    <Editable componentKey="ctaBand" label="CTA Band">
      <section className="cta-band-wrap">
        <div className="container">
          <Reveal className="cta-band" from="zoom">
            <div className="cta-band__rings" aria-hidden="true">
              <span /><span /><span />
            </div>
            <div className="cta-band__display" aria-label={`${cta.displayTop} ${cta.displayBottom}`}>
              <motion.span className="mask-line" initial="hidden" whileInView="show" viewport={{ once: true }}>
                <motion.span variants={{ hidden: { y: '105%' }, show: { y: 0, transition: { duration: 0.9, ease } } }}>
                  {cta.displayTop}
                </motion.span>
              </motion.span>
              <span className="cta-band__talk">
                <RotatingBadge to={cta.badgeTo} label={cta.badgeLabel} />
                <motion.span className="mask-line" initial="hidden" whileInView="show" viewport={{ once: true }}>
                  <motion.span className="hatch hatch--light" variants={{ hidden: { y: '105%' }, show: { y: 0, transition: { duration: 0.9, ease, delay: 0.12 } } }}>
                    {cta.displayBottom}
                  </motion.span>
                </motion.span>
              </span>
            </div>
            <div className="cta-band__text">
              <h2>{heading}</h2>
              <p>{copy}</p>
              <div className="cta-band__actions">
                <Button to={cta.primaryTo} variant="light">
                  {cta.primaryLabel} <Ico icon={faArrowRight} />
                </Button>
                <Button href={site.phones[0].href} variant="ghost">
                  <Ico icon={faPhone} /> {site.phones[0].label}
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </Editable>
  );
}
