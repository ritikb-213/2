import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

const offsets = {
  up: { y: 36 },
  down: { y: -36 },
  left: { x: 48 },
  right: { x: -48 },
  zoom: { scale: 0.92 },
  none: {},
};

/** Fades + slides children in when scrolled into view. */
export function Reveal({ as = 'div', from = 'up', delay = 0, duration = 0.8, amount = 0.2, className, children, ...rest }) {
  const M = motion[as] || motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, ...offsets[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease }}
      {...rest}
    >
      {children}
    </M>
  );
}

/** Parent that staggers its <StaggerItem> children. */
export function Stagger({ as = 'div', className, children, stagger = 0.08, amount = 0.15, ...rest }) {
  const M = motion[as] || motion.div;
  return (
    <M
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
      {...rest}
    >
      {children}
    </M>
  );
}

export function StaggerItem({ as = 'div', className, children, ...rest }) {
  const M = motion[as] || motion.div;
  return (
    <M
      className={className}
      variants={{
        hidden: { opacity: 0, y: 30 },
        show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
      }}
      {...rest}
    >
      {children}
    </M>
  );
}
