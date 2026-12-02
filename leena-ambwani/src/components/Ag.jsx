import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Ico } from './icons';
import { faArrowUpRightFromSquare } from './icons';
import Counter from './Counter';
import { Stagger, StaggerItem } from './Reveal';

export const ease = [0.16, 1, 0.3, 1];

/** "✦ Label" kicker used above centred statements. */
export function Kicker({ children, light }) {
  return <span className={`ag-kick ${light ? 'ag-kick--light' : ''}`}><i aria-hidden="true">✦</i>{children}</span>;
}

/** Arrow link: a short rule that stretches and an arrow that appears on hover. */
export function ArrowLink({ to, href, children, light, ...rest }) {
  const cls = `ag-arrow ${light ? 'ag-arrow--light' : ''}`;
  const inner = <><span className="ag-arrow__line" aria-hidden="true" />{children}</>;
  return to ? <Link to={to} className={cls} {...rest}>{inner}</Link> : <a href={href} className={cls} {...rest}>{inner}</a>;
}

/** Section head: "(NN) Label" on the left, intro + link on the right. */
export function AgHead({ num, label, children, link, light }) {
  return (
    <motion.div
      className={`ag-head ${light ? 'ag-head--light' : ''}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.9, ease }}
    >
      <span className={`ag-label ${light ? 'ag-label--light' : ''}`}>{num && <i>({num})</i>} {label}</span>
      {(children || link) && (
        <div className="ag-head__aside">
          {children && <p>{children}</p>}
          {link && <ArrowLink to={link.to} light={light}>{link.label}</ArrowLink>}
        </div>
      )}
    </motion.div>
  );
}

/** Masked rising line (reveals when its wrapper scrolls into view). */
export function RiseLine({ children, delay = 0, className = '' }) {
  return (
    <motion.span className={`mega-line ${className}`} initial="h" whileInView="s" viewport={{ once: true, amount: 0.2 }}>
      <motion.span variants={{ h: { y: '108%' }, s: { y: '0%', transition: { duration: 1.05, ease, delay } } }}>
        {children}
      </motion.span>
    </motion.span>
  );
}

/** Two-line giant title: "Four" / indented "*promises*", with a small meta tag. */
export function SplitTitle({ first, accent, meta, light, as: Tag = 'h2', className = '' }) {
  return (
    <div className={`ag-split ${light ? 'ag-split--light' : ''} ${className}`}>
      <Tag className="ag-split__title">
        <RiseLine>{first}</RiseLine>
        <RiseLine delay={0.12} className="mega-line--indent"><em className="key">{accent}</em></RiseLine>
      </Tag>
      {meta && <span className="ag-split__meta">{meta}</span>}
    </div>
  );
}

/** Image that unmasks from an inset rounded window and settles from a slight zoom. */
export function RevealImage({ src, alt = '', className = '', ratio }) {
  return (
    <motion.div
      className={`ag-img ${className}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
      initial={{ clipPath: 'inset(14% 10% 14% 10% round 40px)' }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 40px)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.3, ease }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        initial={{ scale: 1.18 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 1.6, ease }}
      />
    </motion.div>
  );
}

/** Striped gradient statistics row. */
export function StatsRow({ items, kicker }) {
  return (
    <div className="ag-stats-wrap">
      {kicker && <div className="ag-center"><Kicker>{kicker}</Kicker></div>}
      <Stagger className="ag-stats">
        {items.map((s, i) => (
          <StaggerItem key={`${s.label}-${i}`} className="ag-stat">
            <strong className="hatch-grad">
              {typeof s.value === 'number' ? <Counter to={s.value} suffix={s.suffix} /> : s.value}
              {s.unit && <small>{s.unit}</small>}
            </strong>
            <p><b>{s.label}{s.rest ? ',' : ''}</b> {s.rest}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}

/**
 * Circular photo that follows the pointer while a row is hovered — the reference site's
 * "cursor image": a circle (27vw, 240–400px) sits just below-right of the pointer, glides after it,
 * springs from scale .4 to 1, and crossfades between photos as the hovered row changes.
 */
export function CursorImage({ images, active }) {
  const ref = useRef(null);
  const pos = useRef({ x: -999, y: -999, tx: -999, ty: -999, seen: false });

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined;
    let raf;
    const tick = () => {
      const q = pos.current;
      q.x += (q.tx - q.x) * 0.2;
      q.y += (q.ty - q.y) * 0.2;
      if (ref.current) ref.current.style.transform = `translate3d(${q.x}px, ${q.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      const q = pos.current;
      q.tx = e.clientX + 16;
      q.ty = e.clientY + 20;
      if (!q.seen) { q.x = q.tx; q.y = q.ty; q.seen = true; } // first move: appear at the pointer
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Re-anchor to the pointer each time the circle appears, so it never flies in from far away.
  useEffect(() => {
    if (active === null) pos.current.seen = false;
  }, [active]);

  return createPortal(
    <div className={`cursor-image ${active !== null ? 'is-on' : ''}`} ref={ref} aria-hidden="true">
      <div className="cursor-image__disc">
        {images.map((im, i) => (
          <img key={`${im.hover || 'img'}-${i}`} src={im.hover} alt="" className={i === active ? 'is-active' : ''} loading="lazy" />
        ))}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Numbered big-type rows. Hover wipes a striped gradient across the title, dims the other
 * rows to 40% and shows a cursor-following photo (items[i].photo), as on the reference site.
 */
export function Rows({ items, variant = 'svc' }) {
  const [active, setActive] = useState(null);
  const images = items.map((it) => it.photo).filter(Boolean);
  const imgIndex = (i) => images.indexOf(items[i]?.photo);

  return (
    <div className={`ag-rows ag-rows--${variant} ${active !== null ? 'is-hovering' : ''}`} onMouseLeave={() => setActive(null)}>
      <ol>
        {items.map((it, i) => {
          const RowTag = it.to ? Link : 'div';
          return (
            <motion.li
              key={`${it.to || 'row'}-${it.title || i}-${i}`}
              initial={{ opacity: 0.12 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8 }}
            >
              <RowTag
                {...(it.to ? { to: it.to } : {})}
                className={`ag-row ${it.to ? '' : 'ag-row--static'}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <span className="ag-row__num">{it.num || String(i + 1).padStart(2, '0')}</span>
                <span className="ag-row__name">
                  <span className="ag-row__word">{it.title}</span>
                  <span className="ag-row__fill" aria-hidden="true">{it.title}</span>
                </span>
                {it.text && <span className="ag-row__text">{it.text}</span>}
                {it.meta && (
                  <span className="ag-row__meta">
                    {it.meta.map((m, mi) => <span key={`${m}-${mi}`}>{m}</span>)}
                  </span>
                )}
                {it.photo && <img className="ag-row__thumb" src={it.photo.thumb} alt={it.photo.alt} loading="lazy" />}
                {variant === 'journal' && <span className="ag-row__go"><Ico icon={faArrowUpRightFromSquare} /></span>}
              </RowTag>
            </motion.li>
          );
        })}
      </ol>
      {images.length > 0 && <CursorImage images={images} active={active === null ? null : imgIndex(active)} />}
    </div>
  );
}

/** Numbered list of fields of law: a round photo per row, and the cursor-following photo on hover. */
export function FieldList({ items }) {
  const [active, setActive] = useState(null);
  return (
    <div className={`ag-fields ${active !== null ? 'is-hovering' : ''}`} onMouseLeave={() => setActive(null)}>
      <Stagger as="ol" className="ag-fields__list" stagger={0.06}>
        {items.map((it, i) => (
          <StaggerItem as="li" key={`${it.label}-${i}`}>
            <div className="ag-fields__row" tabIndex={0} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>
              <span className="ag-fields__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="ag-fields__thumb"><img src={it.photo.thumb} alt={it.photo.alt} loading="lazy" /></span>
              <strong>{it.label}</strong>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
      <CursorImage images={items.map((it) => it.photo)} active={active} />
    </div>
  );
}

/** Full-bleed image that drifts against the scroll for a gentle parallax. */
export function ParallaxImg({ src, alt = '', className = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  return (
    <span ref={ref} className={`ag-parallax ${className}`}>
      <motion.img src={src} alt={alt} loading="lazy" style={{ y, scale: 1.18 }} />
    </span>
  );
}

/**
 * Scroll-linked "unfold" frame, matching the reference site's showreel. Not pinned: as the frame
 * scrolls up through the viewport its clip-path opens from a small capsule —
 * inset(24% 31% round 384px) — to the full rounded frame — inset(0 round 48px) — linearly,
 * from 25% of the way in to 50% of the way through (the demo's "entry 25% → cover 50%" range).
 * Phones use the demo's narrower start inset (12% / 30%). Clip-path never affects layout.
 */
export function UnfoldFrame({ children, className = '' }) {
  const ref = useRef(null);
  const geo = useRef({ a: 0.12, x: 31, y: 24 });
  const reduced = useRef(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const measure = () => {
      const h = ref.current?.offsetHeight || 1;
      const H = window.innerHeight;
      const small = window.innerWidth < 768;
      geo.current = { a: (0.25 * h) / (H + h), x: small ? 12 : 31, y: small ? 30 : 24 };
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const clipPath = useTransform(scrollYProgress, (v) => {
    const { a, x, y } = geo.current;
    const p = reduced.current ? 1 : Math.min(1, Math.max(0, (v - a) / (0.5 - a)));
    return `inset(${(y * (1 - p)).toFixed(3)}% ${(x * (1 - p)).toFixed(3)}% round ${(384 - 336 * p).toFixed(2)}px)`;
  });

  return (
    <motion.div ref={ref} className={className} style={{ clipPath, WebkitClipPath: clipPath }}>
      {children}
    </motion.div>
  );
}
