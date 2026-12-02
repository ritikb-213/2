import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Ico } from '../components/icons';
import {
  faArrowRight, faArrowUpRightFromSquare, faCalendarDays, faCalculator, faCalendarCheck, faComments, faQuoteLeft,
  faLocationDot,
} from '../components/icons';
import { img, fieldHover, serviceHover, promiseHover } from '../data/images';
import { Reveal, Stagger, StaggerItem } from '../components/Reveal';
import { Accent, MaskHeading } from '../components/SectionTitle';
import Icon from '../components/Icon';
import Button from '../components/Button';
import Counter from '../components/Counter';
import CtaBand from '../components/CtaBand';
import Mission from '../components/Mission';
import DeadlineTracker from '../components/DeadlineTracker';
import Ribbons from '../components/Ribbons';
import ScrollText from '../components/ScrollText';
import RotatingBadge from '../components/RotatingBadge';
import { FieldList, Kicker, ParallaxImg, Rows, UnfoldFrame } from '../components/Ag';
import { useContent } from '../context/useContent';
import Editable from '../components/Editable';
import { formatDate } from '../data/posts';
import { schedule } from '../data/compliance';
import { introDelay } from '../components/Preloader';

const iconMap = {
  faCalendarDays,
  faCalculator,
  faCalendarCheck,
  faComments,
};

function photoFromSlot(slot, fallback) {
  if (!slot) return fallback;
  return { src: slot, sm: slot, thumb: slot, hover: slot, alt: fallback?.alt || '' };
}

const ease = [0.16, 1, 0.3, 1];

/** A display line that rises out of its mask on load. */
function Line({ children, delay = 0, className = '' }) {
  delay += introDelay();
  return (
    <span className={`mega-line ${className}`}>
      <motion.span initial={{ y: '108%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, ease, delay }}>
        {children}
      </motion.span>
    </span>
  );
}

function Hero() {
  const { components } = useContent();
  const h = components.hero;
  const imgData = components.images || img;
  return (
    <section className="ag-hero">
      <div className="ag-hero__glow" aria-hidden="true" />
      <div className="ag-hero__orbits" aria-hidden="true"><span /><span /></div>
      <div className="ag-hero__stars" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div>

      <div className="container ag-hero__inner">
        <motion.span className="ag-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1, duration: 0.8 }}>
          <i /> {h.kicker}
        </motion.span>

        <h1 className="mega ag-hero__title" aria-label={`${h.line1} ${h.line2} ${h.line3}`}>
          <Line delay={0.05}>{h.line1}</Line>
          <Line delay={0.18} className="mega-line--indent">
            <motion.span
              className="ag-capsule"
              initial={{ width: 0 }}
              animate={{ width: '2em' }}
              transition={{ duration: 1.2, ease, delay: 0.5 + introDelay() }}
              aria-hidden="true"
            >
              <img src={h.capsuleImage || imgData.gavelDark.sm} alt={h.capsuleAlt || ''} />
            </motion.span>
            {h.line2}
          </Line>
          <Line delay={0.32} className="mega-line--end"><em className="key">{h.line3}</em></Line>
        </h1>

        <motion.div
          className="ag-hero__foot"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.6 + introDelay() }}
        >
          <p className="ag-lead">{h.lead}</p>
          <div className="ag-hero__actions">
            <Button to={h.secondaryCtaTo} variant="ghost">{h.secondaryCtaLabel}</Button>
            <Button to={h.primaryCtaTo} variant="grad">
              {h.primaryCtaLabel} <span className="btn__chip"><Ico icon={faArrowRight} /></span>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Showcase() {
  const { components, services } = useContent();
  const s = components.showcase;
  const imgData = components.images || img;
  const totalItems = services.reduce((sum, item) => sum + item.items.length, 0);
  return (
    <section className="ag-reel-wrap">
      <UnfoldFrame className="ag-reel">
        <ParallaxImg src={s.image || imgData.courtroom.src} alt={s.imageAlt || imgData.courtroom.alt} />
        <div className="ag-reel__shade" aria-hidden="true" />
        <div className="ag-reel__badge">
          <RotatingBadge to={s.badgeTo} label={s.badgeLabel} ring={s.badgeRing} />
        </div>
        <div className="ag-reel__caption">
          <h2>{s.headingFirst} <em className="key">{s.headingAccent}</em></h2>
          <p><b>{services.length}</b> services · <b>{totalItems}</b> individual services</p>
        </div>
      </UnfoldFrame>
    </section>
  );
}

function Manifesto() {
  const { components, services } = useContent();
  const m = components.manifesto;
  const practiceAreas = components.practiceAreas.items;
  const clientTypes = components.clientTypes.items;
  const totalItems = services.reduce((sum, item) => sum + item.items.length, 0);
  const stats = [
    { value: services.length, label: 'Services' },
    { value: totalItems, label: 'Individual services' },
    { value: practiceAreas.length, label: 'Fields of law' },
    { value: clientTypes.length, label: 'Types of clients' },
  ];
  return (
    <section className="ag-manifesto">
      <div className="ag-rings" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="container">
        <div className="ag-center"><Kicker>{m.kicker}</Kicker></div>
        <ScrollText text={m.text} className="ag-manifesto__text" />
        <Link to={m.linkTo} className="ag-dash">{m.linkLabel}</Link>
        <Stagger className="ag-stats">
          {stats.map((s, i) => (
            <StaggerItem key={`${s.label}-${i}`} className="ag-stat">
              <strong className="hatch-grad"><Counter to={s.value} suffix={s.suffix} /></strong>
              <p><b>{s.label}</b></p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function ServiceRows() {
  const { components, services } = useContent();
  const rows = services.slice(0, 7);
  return (
    <section className="ag-section ag-paper ag-services">
      <div className="container">
        <div className="ag-head">
          <span className="ag-label"><i>({String(services.length).padStart(2, '0')})</i> Services</span>
          <div className="ag-head__aside">
            <p>{components.about.servicesIntro}</p>
            <Link to="/services" className="ag-dash">All Services</Link>
          </div>
        </div>
        <Rows
          items={rows.map((s) => ({
            to: `/services/${s.slug}`,
            title: s.title,
            photo: photoFromSlot(s.imageSlot, serviceHover[s.slug]),
            meta: [`${s.items.length} ${s.items.length === 1 ? 'service' : 'services'} listed`],
          }))}
        />
      </div>
    </section>
  );
}

function Tools() {
  const { components, services } = useContent();
  const t = components.toolsOverview;
  const next = useMemo(() => schedule(new Date())[0], []);
  const cards = t.cards.map((c, idx) => {
    const icon = iconMap[c.icon] || faCalendarDays;
    const metric = idx === 0 ? `${next.daysLeft}` : idx === 3 ? `${services.length}` : c.metric;
    const unit = idx === 0 ? 'days' : c.unit;
    const note = idx === 0 ? `to ${next.form}` : c.note;
    return { ...c, icon, metric, unit, note };
  });
  return (
    <section className="ag-section ag-work">
      <div className="container">
        <div className="ag-work__head">
          <h2 className="ag-split-title">
            <span className="mega-line"><motion.span initial={{ y: '108%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease }}>{t.headingFirst}</motion.span></span>
            <span className="mega-line mega-line--indent"><motion.span initial={{ y: '108%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease, delay: 0.12 }}><em className="key">{t.headingAccent}</em></motion.span></span>
          </h2>
          <span className="ag-work__meta">{t.meta}</span>
          <Link to={t.circleTo} className="ag-circle-link">
            <Ico icon={faArrowUpRightFromSquare} />
            <span>{t.circleLabel}</span>
          </Link>
        </div>
        <div className="ag-work__grid">
          {cards.map((c, idx) => (
            <Reveal key={`${c.title}-${idx}`} className="ag-tool" from="up">
              <Link to={c.to} className="ag-tool__art ag-tool__art--photo">
                <img src={c.image} alt={c.imageAlt || c.title} loading="lazy" />
                <span className="ag-tool__shade" aria-hidden="true" />
                <span className="ag-tool__badge"><Ico icon={c.icon} /></span>
                <span className="ag-tool__chip"><i /> {c.tag}</span>
              </Link>
              <div className="ag-tool__info">
                <div>
                  <h3><Link to={c.to}>{c.title}</Link></h3>
                  <span>{c.tag}</span>
                </div>
                <div className="ag-tool__metric">
                  <strong className="grad-text">{c.metric}<small>{c.unit}</small></strong>
                  <span>{c.note}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  const { components } = useContent();
  const a = components.about;
  const imgData = components.images || img;
  return (
    <section className="ag-section">
      <div className="container ag-about">
        <Reveal className="ag-about__media" from="none">
          <div className="ag-about__frame ag-about__frame--photo">
            <img src={a.homeImage || imgData.justice.sm} alt={a.homeImageAlt || imgData.justice.alt} loading="lazy" />
          </div>
          <div className="ag-about__float">
            <strong className="hatch-grad">{a.badgeTitle}</strong>
            <span>{a.badgeText}</span>
          </div>
        </Reveal>
        <div className="ag-about__body">
          <span className="ag-label"><i>(01)</i> {a.homeSectionLabel}</span>
          <MaskHeading text={a.homeHeading} />
          <p className="ag-lead ag-lead--dark">{a.intro}</p>
          <p className="muted">{a.responsibility}</p>
          <Button to={a.homeCtaTo} variant="grad">
            {a.homeCtaLabel} <span className="btn__chip"><Ico icon={faArrowRight} /></span>
          </Button>
        </div>
      </div>
    </section>
  );
}

function QualityPromise() {
  const { components } = useContent();
  const pr = components.promises;
  return (
    <section className="ag-section ag-paper">
      <div className="container">
        <div className="ag-head">
          <span className="ag-label"><i>(02)</i> {pr.label}</span>
          <div className="ag-head__aside">
            <p>{pr.description}</p>
            <Link to={pr.linkTo} className="ag-dash">{pr.linkLabel}</Link>
          </div>
        </div>
        <Rows
          items={pr.items.map((p) => ({
            to: '/about-us',
            title: p.title,
            photo: photoFromSlot(p.image, promiseHover[p.title]),
            meta: [p.tag, p.desc],
          }))}
        />
      </div>
    </section>
  );
}

function Fields() {
  const { components } = useContent();
  const pa = components.practiceAreas;
  return (
    <section className="ag-section ag-paper">
      <div className="container ag-awards">
        <div className="ag-awards__big">
          <strong className="hatch-grad hatch-grad--xl"><Counter to={pa.items.length} /></strong>
          <h2>{pa.headingFirst} <em className="key">{pa.headingAccent}</em></h2>
          <p>{pa.intro}</p>
        </div>
        <FieldList items={pa.items.map((p) => ({ label: p.label, photo: photoFromSlot(p.image, fieldHover[p.label]) }))} />
      </div>
    </section>
  );
}

function Voice() {
  const { components } = useContent();
  const v = components.founderVoice;
  const textWithAccent = v.highlightPhrase && v.quote.includes(v.highlightPhrase)
    ? v.quote.replace(v.highlightPhrase, `*${v.highlightPhrase}*`)
    : v.quote;
  return (
    <section className="ag-dark ag-voice">
      <div className="ag-voice__dots" aria-hidden="true" />
      <div className="ag-voice__pin" aria-hidden="true">
        <i /><span><Ico icon={faLocationDot} /> {v.locationBadge}</span>
      </div>
      <div className="container">
        <span className="ag-label ag-label--light"><i>(03)</i> {v.label}</span>
        <Reveal className="ag-voice__card" from="up">
          <Ico icon={faQuoteLeft} className="ag-voice__mark" />
          <blockquote><Accent text={textWithAccent} /></blockquote>
          <div className="ag-voice__who">
            <span className="ag-voice__avatar">{v.avatarInitials}</span>
            <div>
              <strong>{v.author}</strong>
              <span>{v.role}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Clients() {
  const { components } = useContent();
  const ct = components.clientTypes;
  return (
    <section className="ag-section">
      <div className="container">
        <div className="ag-head">
          <span className="ag-label"><i>(04)</i> {ct.label}</span>
          <div className="ag-head__aside">
            <p>{ct.intro}</p>
          </div>
        </div>
        <Stagger className="ag-clients" stagger={0.04}>
          {ct.items.map((c, i) => (
            <StaggerItem key={`${c.label}-${i}`} className="ag-client">
              <Icon name={c.icon} />
              <span>{c.label}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function Calendar() {
  return (
    <section className="ag-section ag-paper">
      <div className="container">
        <div className="ag-head">
          <span className="ag-label"><i>(05)</i> Compliance calendar</span>
          <div className="ag-head__aside">
            <p>Counts down to every key ROC filing from <b>today’s date</b>. Missed one? Estimate the late fee in seconds.</p>
            <Link to="/compliance-tools#calendar" className="ag-dash">Full calendar</Link>
          </div>
        </div>
        <Reveal><DeadlineTracker limit={4} compact /></Reveal>
      </div>
    </section>
  );
}

const homePostSlugs = [
  'foreign-direct-investment-fdi-in-india-review-of-fdi-policy-insurance-sector',
  'import-of-foreign-exchange-into-india',
  'women-can-be-karta-of-a-hindu-undivided-family-a-landmark-ruling-delhi-high-court',
];

function Journal() {
  const { posts } = useContent();
  const featured = useMemo(() => {
    const picks = homePostSlugs.map((slug) => posts.find((p) => p.slug === slug)).filter(Boolean);
    return picks.length ? picks : posts.slice(0, 3);
  }, [posts]);
  return (
    <section className="ag-section">
      <div className="container">
        <div className="ag-journal__head">
          <MaskHeading as="h2" className="ag-giant" text="Blog" />
          <span className="ag-work__meta">({String(posts.length).padStart(2, '0')})</span>
          <Link to="/blog" className="ag-dash">View All</Link>
        </div>
        <Rows
          variant="journal"
          items={featured.map((p) => ({ to: `/blog/${p.slug}`, num: formatDate(p.date), title: p.title, meta: [p.category] }))}
        />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Editable componentKey="hero" label="Hero"><Hero /></Editable>
      <Editable componentKey="showcase" label="Showcase"><Showcase /></Editable>
      <Editable componentKey="manifesto" label="Vision"><Manifesto /></Editable>
      <Editable componentKey="promises" label="Quality Promise"><QualityPromise /></Editable>
      <Editable componentKey="about" label="About"><About /></Editable>
      <Mission />
      <ServiceRows />
      <Ribbons />
      <Editable componentKey="toolsOverview" label="Smart Tools"><Tools /></Editable>
      <Editable componentKey="practiceAreas" label="Fields of Law"><Fields /></Editable>
      <Editable componentKey="founderVoice" label="Founder Quote"><Voice /></Editable>
      <Editable componentKey="clientTypes" label="Clientele"><Clients /></Editable>
      <Calendar />
      <Journal />
      <CtaBand />
    </>
  );
}

