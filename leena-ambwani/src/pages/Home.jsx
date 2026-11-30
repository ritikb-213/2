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
import Counter from '../components/Counter';
import CtaBand from '../components/CtaBand';
import Mission from '../components/Mission';
import DeadlineTracker from '../components/DeadlineTracker';
import Ribbons from '../components/Ribbons';
import ScrollText from '../components/ScrollText';
import RotatingBadge from '../components/RotatingBadge';
import { FieldList, Kicker, ParallaxImg, Rows, UnfoldFrame } from '../components/Ag';
import { about, clientTypes, founderQuote, practiceAreas, promises, site, vision } from '../data/site';
import { services, totalServiceItems } from '../data/services';
import { posts, formatDate } from '../data/posts';
import { schedule } from '../data/compliance';
import { introDelay } from '../components/Preloader';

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
  return (
    <section className="ag-hero">
      <div className="ag-hero__glow" aria-hidden="true" />
      <div className="ag-hero__orbits" aria-hidden="true"><span /><span /></div>
      <div className="ag-hero__stars" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div>

      <div className="container ag-hero__inner">
        <motion.span className="ag-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1, duration: 0.8 }}>
          <i /> {site.tagline}
        </motion.span>

        <h1 className="mega ag-hero__title" aria-label="Welcome to Leena Ambwani & Associates">
          <Line delay={0.05}>Welcome to</Line>
          <Line delay={0.18} className="mega-line--indent">
            <motion.span
              className="ag-capsule"
              initial={{ width: 0 }}
              animate={{ width: '2em' }}
              transition={{ duration: 1.2, ease, delay: 0.5 + introDelay() }}
              aria-hidden="true"
            >
              <img src={img.gavelDark.sm} alt="" />
            </motion.span>
            Leena Ambwani
          </Line>
          <Line delay={0.32} className="mega-line--end"><em className="key">&amp; Associates</em></Line>
        </h1>

        <motion.div
          className="ag-hero__foot"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.6 + introDelay() }}
        >
          <p className="ag-lead">{vision}</p>
          <div className="ag-hero__actions">
            <Link to="/services" className="btn btn--ghost">Explore Services</Link>
            <Link to="/compliance-tools#book" className="btn btn--grad">
              Book a Consultation <span className="btn__chip"><Ico icon={faArrowRight} /></span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Showcase() {
  return (
    <section className="ag-reel-wrap">
      <UnfoldFrame className="ag-reel">
        <ParallaxImg src={img.courtroom.src} alt={img.courtroom.alt} />
        <div className="ag-reel__shade" aria-hidden="true" />
        <div className="ag-reel__badge">
          <RotatingBadge to="/compliance-tools#book" label="Book a consultation" ring="BOOK A CONSULTATION • ICSI REGISTERED • " />
        </div>
        <div className="ag-reel__caption">
          <h2>Inception <em className="key">to dissolution</em></h2>
          <p><b>{services.length}</b> services · <b>{totalServiceItems}</b> individual services</p>
        </div>
      </UnfoldFrame>
    </section>
  );
}

function Manifesto() {
  const stats = [
    { value: services.length, label: 'Services' },
    { value: totalServiceItems, label: 'Individual services' },
    { value: practiceAreas.length, label: 'Fields of law' },
    { value: clientTypes.length, label: 'Types of clients' },
  ];
  return (
    <section className="ag-manifesto">
      <div className="ag-rings" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="container">
        <div className="ag-center"><Kicker>Our vision</Kicker></div>
        <ScrollText text={vision} className="ag-manifesto__text" />
        <Link to="/about-us" className="ag-dash">About the firm</Link>
        <Stagger className="ag-stats">
          {stats.map((s) => (
            <StaggerItem key={s.label} className="ag-stat">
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
  const rows = services.slice(0, 7);
  return (
    <section className="ag-section ag-paper ag-services">
      <div className="container">
        <div className="ag-head">
          <span className="ag-label"><i>({String(services.length).padStart(2, '0')})</i> Services</span>
          <div className="ag-head__aside">
            <p>{about.servicesIntro}</p>
            <Link to="/services" className="ag-dash">All Services</Link>
          </div>
        </div>
        <Rows
          items={rows.map((s) => ({
            to: `/services/${s.slug}`, title: s.title, photo: serviceHover[s.slug],
            meta: [`${s.items.length} ${s.items.length === 1 ? 'service' : 'services'} listed`],
          }))}
        />
      </div>
    </section>
  );
}

function Tools() {
  const next = useMemo(() => schedule(new Date())[0], []);
  const cards = [
    {
      to: '/compliance-tools#calendar', title: 'Compliance Calendar', tag: 'Live · updates daily', icon: faCalendarDays,
      metric: `${next.daysLeft}`, unit: 'days', note: `to ${next.form}`, tone: 'a', photo: img.drafting,
    },
    {
      to: '/compliance-tools#late-fee', title: 'Late Fee Calculator', tag: 'ROC additional fees', icon: faCalculator,
      metric: '₹100', unit: '/day', note: 'on most annual forms', tone: 'b', photo: img.papers,
    },
    {
      to: '/compliance-tools#book', title: 'Book a Consultation', tag: 'Office, phone or video', icon: faCalendarCheck,
      metric: '3', unit: 'steps', note: 'topic, slot, details', tone: 'c', photo: img.signing,
    },
    {
      to: '/contact-us', title: 'Ask the Assistant', tag: 'Instant answers', icon: faComments,
      metric: `${services.length}`, unit: 'areas', note: 'it can guide you through', tone: 'd', photo: img.discuss,
    },
  ];
  return (
    <section className="ag-section ag-work">
      <div className="container">
        <div className="ag-work__head">
          <h2 className="ag-split-title">
            <span className="mega-line"><motion.span initial={{ y: '108%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease }}>Smart</motion.span></span>
            <span className="mega-line mega-line--indent"><motion.span initial={{ y: '108%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease, delay: 0.12 }}><em className="key">tools</em></motion.span></span>
          </h2>
          <span className="ag-work__meta">(04) — free for every visitor</span>
          <Link to="/compliance-tools" className="ag-circle-link">
            <Ico icon={faArrowUpRightFromSquare} />
            <span>All tools</span>
          </Link>
        </div>
        <div className="ag-work__grid">
          {cards.map((c) => (
            <Reveal key={c.title} className="ag-tool" from="up">
              <Link to={c.to} className="ag-tool__art ag-tool__art--photo">
                <img src={c.photo.sm} alt={c.photo.alt} loading="lazy" />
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
  return (
    <section className="ag-section">
      <div className="container ag-about">
        <Reveal className="ag-about__media" from="none">
          <div className="ag-about__frame ag-about__frame--photo">
            <img src={img.justice.sm} alt={img.justice.alt} loading="lazy" />
          </div>
          <div className="ag-about__float">
            <strong className="hatch-grad">ICSI</strong>
            <span>Registered with the Institute of Company Secretaries of India</span>
          </div>
        </Reveal>
        <div className="ag-about__body">
          <span className="ag-label"><i>(01)</i> About the firm</span>
          <MaskHeading text="About *Leena Ambwani & Associates*" />
          <p className="ag-lead ag-lead--dark">{about.intro}</p>
          <p className="muted">{about.responsibility}</p>
          <Link to="/about-us" className="btn btn--grad">
            Read More <span className="btn__chip"><Ico icon={faArrowRight} /></span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function QualityPromise() {
  return (
    <section className="ag-section ag-paper">
      <div className="container">
        <div className="ag-head">
          <span className="ag-label"><i>(02)</i> Our Quality Promise to Our Clientele</span>
          <div className="ag-head__aside">
            <p>Our core commitments to quality, statutory excellence, and complete client satisfaction in every corporate legal matter.</p>
            <Link to="/about-us" className="ag-dash">About our firm</Link>
          </div>
        </div>
        <Rows
          items={promises.map((p) => ({
            to: '/about-us',
            title: p.title,
            photo: promiseHover[p.title],
            meta: [p.tag, p.desc],
          }))}
        />
      </div>
    </section>
  );
}

function Fields() {
  return (
    <section className="ag-section ag-paper">
      <div className="container ag-awards">
        <div className="ag-awards__big">
          <strong className="hatch-grad hatch-grad--xl"><Counter to={practiceAreas.length} /></strong>
          <h2>Fields of <em className="key">law</em></h2>
          <p>{about.practiceIntro}</p>
        </div>
        <FieldList items={practiceAreas.map((p) => ({ label: p.label, photo: fieldHover[p.label] }))} />
      </div>
    </section>
  );
}

function Voice() {
  return (
    <section className="ag-dark ag-voice">
      <div className="ag-voice__dots" aria-hidden="true" />
      <div className="ag-voice__pin" aria-hidden="true">
        <i /><span><Ico icon={faLocationDot} /> Bopal · Ahmedabad</span>
      </div>
      <div className="container">
        <span className="ag-label ag-label--light"><i>(03)</i> In her words</span>
        <Reveal className="ag-voice__card" from="up">
          <Ico icon={faQuoteLeft} className="ag-voice__mark" />
          <blockquote><Accent text={founderQuote.replace('We prioritize, plan and then execute.', '*We prioritize, plan and then execute.*')} /></blockquote>
          <div className="ag-voice__who">
            <span className="ag-voice__avatar">LA</span>
            <div>
              <strong>{site.founder}</strong>
              <span>Founder · {site.name}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Clients() {
  return (
    <section className="ag-section">
      <div className="container">
        <div className="ag-head">
          <span className="ag-label"><i>(04)</i> Who we serve</span>
          <div className="ag-head__aside">
            <p>{about.clients}</p>
          </div>
        </div>
        <Stagger className="ag-clients" stagger={0.04}>
          {clientTypes.map((c) => (
            <StaggerItem key={c.label} className="ag-client">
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

const homePosts = [
  'foreign-direct-investment-fdi-in-india-review-of-fdi-policy-insurance-sector',
  'import-of-foreign-exchange-into-india',
  'women-can-be-karta-of-a-hindu-undivided-family-a-landmark-ruling-delhi-high-court',
].map((slug) => posts.find((p) => p.slug === slug));

function Journal() {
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
          items={homePosts.map((p) => ({ to: `/blog/${p.slug}`, num: formatDate(p.date), title: p.title, meta: [p.category] }))}
        />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Showcase />
      <Manifesto />
      <QualityPromise />
      <About />
      <Mission />
      <ServiceRows />
      <Ribbons />
      <Tools />
      <Fields />
      <Voice />
      <Clients />
      <Calendar />
      <Journal />
      <CtaBand />
    </>
  );
}

