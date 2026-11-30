import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight, faCircleCheck, faQuoteLeft, faShieldHalved, faCheck, faLayerGroup, faListCheck, faUsers, faScaleBalanced,
} from '@fortawesome/free-solid-svg-icons';
import heroImg from '../assets/images/hero-banner.jpg';
import aboutImg from '../assets/images/about-card.png';
import { Reveal, Stagger, StaggerItem } from '../components/Reveal';
import SectionTitle from '../components/SectionTitle';
import Icon from '../components/Icon';
import Counter from '../components/Counter';
import CtaBand from '../components/CtaBand';
import { ServiceCard, PostCard } from '../components/Cards';
import { about, clientTypes, founderQuote, mission, practiceAreas, promises, site, vision } from '../data/site';
import { services, totalServiceItems } from '../data/services';
import { posts } from '../data/posts';

const ease = [0.22, 1, 0.36, 1];

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <section className="hero" ref={ref}>
      <div className="hero__bg" aria-hidden="true">
        <span className="orb orb--1" />
        <span className="orb orb--2" />
        <span className="hero__grid" />
      </div>
      <div className="container hero__inner">
        <motion.div className="hero__content" style={{ y: textY }}>
          <motion.span
            className="eyebrow eyebrow--light"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            {site.tagline}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.1 }}>
            Welcome to <em>Leena Ambwani</em> &amp; Associates
          </motion.h1>
          <motion.p
            className="hero__lead"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
          >
            {vision}
          </motion.p>
          <motion.div
            className="hero__actions"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.3 }}
          >
            <Link to="/services" className="btn btn--light">
              Explore Services <FontAwesomeIcon icon={faArrowRight} />
            </Link>
            <Link to="/contact-us" className="btn btn--ghost">Book a Consultation</Link>
          </motion.div>
          <motion.ul
            className="hero__promise"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.5 } } }}
            aria-label="Our Quality Promise"
          >
            {promises.map((p) => (
              <motion.li key={p.title} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                <FontAwesomeIcon icon={faCheck} /> {p.title}
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          className="hero__visual"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease, delay: 0.2 }}
        >
          <motion.div className="hero__frame" style={{ y: imgY }}>
            <img src={heroImg} alt="CS Leena Ambwani & Associates" width="1170" height="655" fetchPriority="high" />
            <div className="hero__quote">
              <FontAwesomeIcon icon={faQuoteLeft} />
              <p>We prioritize, plan and then execute.</p>
              <span>~ {site.founder}, Founder</span>
            </div>
          </motion.div>
          <motion.div
            className="float-badge float-badge--top"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="float-badge__icon"><FontAwesomeIcon icon={faShieldHalved} /></span>
            <div>
              <strong>ICSI Registered</strong>
              <small>Practicing Company Secretaries</small>
            </div>
          </motion.div>
          <motion.div
            className="float-badge float-badge--bottom"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <span className="float-badge__icon"><FontAwesomeIcon icon={faCircleCheck} /></span>
            <div>
              <strong>Inception to Dissolution</strong>
              <small>Complete corporate compliance</small>
            </div>
          </motion.div>
        </motion.div>
      </div>
      <div className="hero__scroll" aria-hidden="true"><span /></div>
    </section>
  );
}

function Stats() {
  const stats = [
    { icon: faLayerGroup, value: services.length, label: 'Practice Areas' },
    { icon: faListCheck, value: totalServiceItems, suffix: '+', label: 'Individual Services' },
    { icon: faScaleBalanced, value: practiceAreas.length, label: 'Fields of Law' },
    { icon: faUsers, value: clientTypes.length, label: 'Types of Clients Served' },
  ];
  return (
    <section className="stats">
      <div className="container">
        <Stagger className="stats__grid">
          {stats.map((s) => (
            <StaggerItem key={s.label} className="stat">
              <span className="stat__icon"><FontAwesomeIcon icon={s.icon} /></span>
              <div>
                <strong><Counter to={s.value} suffix={s.suffix} /></strong>
                <span>{s.label}</span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />

      {/* About */}
      <section className="section">
        <div className="container split">
          <Reveal from="right" className="split__media">
            <div className="about-visual">
              <span className="about-visual__ring" aria-hidden="true" />
              <img src={aboutImg} alt="Leena Ambwani business card" width="265" height="255" loading="lazy" />
              <div className="about-visual__tag">
                <strong>ICSI</strong>
                <span>Registered Firm</span>
              </div>
            </div>
          </Reveal>
          <Reveal from="left" className="split__content">
            <span className="eyebrow">About Us</span>
            <h2>Guiding businesses through corporate compliance</h2>
            <p>{about.intro}</p>
            <p className="muted">{about.responsibility}</p>
            <Link to="/about-us" className="btn">
              Read More <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Quality promise */}
      <section className="section section--ice">
        <div className="container">
          <SectionTitle
            center
            eyebrow="Our Quality Promise"
            title="Five commitments to our clientele"
            text="We follow a set of rules to ensure client satisfaction at an esteemed level."
          />
          <Stagger className="promise-grid">
            {promises.map((p, i) => (
              <StaggerItem key={p.title} className="promise-card">
                <span className="promise-card__num">0{i + 1}</span>
                <span className="promise-card__icon"><Icon name={p.icon} /></span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Services */}
      <section className="section">
        <div className="container">
          <SectionTitle
            className="section-title--row"
            eyebrow="Services"
            title="Comprehensive company secretarial services"
          >
            <Link to="/services" className="btn btn--outline">
              View All <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </SectionTitle>
          <Stagger className="service-grid">
            {services.slice(0, 8).map((s, i) => (
              <StaggerItem key={s.slug}>
                <ServiceCard service={s} index={i} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Mission */}
      <section className="section mission">
        <div className="mission__bg" aria-hidden="true" />
        <div className="container">
          <SectionTitle center light eyebrow="Our Mission" title="What drives everything we do" />
          <Stagger className="mission-grid">
            {mission.map((m) => (
              <StaggerItem key={m.title} className="mission-card">
                <span className="mission-card__icon"><Icon name={m.icon} /></span>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Who we serve */}
      <section className="section">
        <div className="container">
          <SectionTitle
            center
            eyebrow="Who We Serve"
            title="Counsel for every kind of organisation"
            text="We offer consultation and counsel to sole proprietorships, partnership firms, individuals, LLPs, HUFs, societies, clubs and corporations, as well as non-profit organizations and new start-ups."
          />
          <Stagger className="client-grid" stagger={0.05}>
            {clientTypes.map((c) => (
              <StaggerItem key={c.label} className="client-pill">
                <Icon name={c.icon} /> {c.label}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Founder quote */}
      <section className="quote-band">
        <div className="container">
          <Reveal className="quote-band__inner" from="zoom">
            <FontAwesomeIcon icon={faQuoteLeft} className="quote-band__mark" />
            <blockquote>{founderQuote}</blockquote>
            <cite>~ {site.founder}, Founder</cite>
          </Reveal>
        </div>
      </section>

      {/* Blog */}
      <section className="section section--ice">
        <div className="container">
          <SectionTitle className="section-title--row" eyebrow="Blog" title="Regulatory updates & insights">
            <Link to="/blog" className="btn btn--outline">
              View All <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </SectionTitle>
          <Stagger className="post-grid">
            {posts.slice(0, 3).map((p) => (
              <StaggerItem key={p.slug}>
                <PostCard post={p} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
