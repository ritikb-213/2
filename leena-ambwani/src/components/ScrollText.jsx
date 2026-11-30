import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <span className="scroll-text__word">
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </span>
  );
}

/** Large statement whose words light up one by one as it scrolls through the viewport. */
export default function ScrollText({ text, as: Tag = 'p', className = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 50%'] });
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={`scroll-text ${className}`} aria-label={text}>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w}
          </Word>
        ))}
      </span>
    </Tag>
  );
}
