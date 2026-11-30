import { motion } from 'framer-motion';
import { Reveal } from './Reveal';

const ease = [0.22, 1, 0.36, 1];

/** Renders "*word*" segments of a title as an accent (serif italic gradient). */
export function Accent({ text }) {
  return text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

/** Heading that rises out of a mask when it scrolls into view. */
export function MaskHeading({ as: Tag = 'h2', text, className, style }) {
  return (
    <Tag className={className} style={style}>
      {/* The wrapper is observed (the clipped inner text never intersects on its own). */}
      <motion.span className="mask-line" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
        <motion.span
          variants={{ hidden: { y: '105%' }, show: { y: '0%', transition: { duration: 0.9, ease } } }}
        >
          <Accent text={text} />
        </motion.span>
      </motion.span>
    </Tag>
  );
}

/**
 * Section heading. `num` adds a numbered eyebrow (● — 01 LABEL); `split` puts the
 * heading on the left and the intro text plus any children on the right.
 */
export default function SectionTitle({ eyebrow, num, title, text, center, light, split, children, className = '' }) {
  const eyebrowEl = eyebrow && (
    <span className={`eyebrow ${light ? 'eyebrow--light' : ''}`}>
      {num && <b className="eyebrow__num">{num}</b>}
      {eyebrow}
    </span>
  );
  const heading = <MaskHeading text={title} style={light ? { color: '#fff' } : undefined} />;
  const para = text && <p style={light ? { color: 'rgba(255,255,255,.75)' } : undefined}>{text}</p>;

  if (split) {
    return (
      <Reveal className={`section-title section-title--split ${light ? 'is-light' : ''} ${className}`}>
        <div className="section-title__main">
          {eyebrowEl}
          {heading}
        </div>
        <div className="section-title__aside">
          {para}
          {children}
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal className={`section-title ${center ? 'section-title--center' : ''} ${className}`}>
      <div className="section-title__text">
        {eyebrowEl}
        {heading}
        {para}
      </div>
      {children}
    </Reveal>
  );
}
