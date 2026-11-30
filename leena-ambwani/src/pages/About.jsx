import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCircleCheck, faQuoteLeft, faGraduationCap, faChalkboardUser, faArrowsRotate } from '@fortawesome/free-solid-svg-icons';
import aboutImg from '../assets/images/about-card.png';
import heroImg from '../assets/images/hero-banner.jpg';
import PageHero from '../components/PageHero';
import SectionTitle from '../components/SectionTitle';
import { Reveal, Stagger, StaggerItem } from '../components/Reveal';
import Icon from '../components/Icon';
import CtaBand from '../components/CtaBand';
import { about, clientTypes, founderQuote, mission, practiceAreas, promises, site, vision } from '../data/site';

const aboutServices = [
  ['Business Registration & Business Incorporation', '/services/business-registration-incorporations'],
  ['XBRL Annual Filing', '/services/xbrl-annual-filling'],
  ['Legal Agreements & Contracts', '/services/corporate-legal-agreements-contracts'],
  ['Fundraising', '/services/mobilization-of-finance'],
  ['Corporate Restructuring', '/services/corporate-restructuring-services'],
  ['SEBI Compliance', '/services/capital-market-stock-exchanges-sebi-compliances'],
  ['Trademarks', '/services/trademark'],
  ['VAT & CST Returns and Audits', '/services/vat-cst'],
];

export default function About() {
  return (
    <>
      <PageHero
        title="About Us"
        text="Providers of Legal Compliance Consultation & Secretarial Services to Ahmedabad and the Surrounding Region."
        crumbs={[{ label: 'About Us' }]}
      />

      {/* Founder vision */}
      <section className="section">
        <div className="container split split--reverse">
          <Reveal from="left" className="split__content">
            <span className="eyebrow">Our Vision</span>
            <h2>Welcome to Leena Ambwani &amp; Associates</h2>
            <blockquote className="lead-quote">
              <FontAwesomeIcon icon={faQuoteLeft} />
              <p>{vision}</p>
              <cite>~ {site.founder}, Founder</cite>
            </blockquote>
          </Reveal>
          <Reveal from="right" className="split__media">
            <div className="image-card">
              <img src={heroImg} alt="CS Leena Ambwani" width="1170" height="655" loading="lazy" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Who we are */}
      <section className="section section--ice">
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
            <span className="eyebrow">Who We Are</span>
            <h2>Practicing Company Secretaries in Ahmedabad</h2>
            <p>{about.intro}</p>
            <p className="muted">
              {about.responsibility} We offer consultation and counsel to sole proprietorships, partnership firms,
              individuals, LLP’s, HUF’s, societies, clubs and corporations, as well as non-profit organizations and new
              start-ups.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Practice areas */}
      <section className="section">
        <div className="container">
          <SectionTitle
            center
            eyebrow="Areas of Practice"
            title="Legal advisory & corporate secretarial services"
            text="Our firm was established for the purpose of providing legal advisory services and corporate related secretarial services relating to:"
          />
          <Stagger className="area-grid">
            {practiceAreas.map((a) => (
              <StaggerItem key={a.label} className="area-card">
                <span className="area-card__icon"><Icon name={a.icon} /></span>
                <h3>{a.label}</h3>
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

      {/* Promise + commitment */}
      <section className="section">
        <div className="container split split--top">
          <Reveal from="right" className="split__content">
            <span className="eyebrow">Our Quality Promise</span>
            <h2>Our promise to our clientele</h2>
            <ul className="promise-list">
              {promises.map((p, i) => (
                <li key={p.title}>
                  <span className="promise-list__num">0{i + 1}</span>
                  <div>
                    <strong>{p.title}</strong>
                    <span>{p.text}</span>
                  </div>
                </li>
              ))}
            </ul>
            <blockquote className="lead-quote lead-quote--sm">
              <p>{founderQuote}</p>
              <cite>~ {site.founder}</cite>
            </blockquote>
          </Reveal>
          <Reveal from="left" className="split__content">
            <span className="eyebrow">Our Commitment</span>
            <h2>Trained by ICSI, always learning</h2>
            <p>{about.commitment}</p>
            <div className="commit-grid">
              <div className="commit-item">
                <FontAwesomeIcon icon={faGraduationCap} />
                <span>ICSI-trained members</span>
              </div>
              <div className="commit-item">
                <FontAwesomeIcon icon={faChalkboardUser} />
                <span>Regular seminars &amp; workshops</span>
              </div>
              <div className="commit-item">
                <FontAwesomeIcon icon={faArrowsRotate} />
                <span>Abreast of changing laws</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Services overview */}
      <section className="section section--ice">
        <div className="container split split--top">
          <Reveal from="right" className="split__content">
            <span className="eyebrow">Services</span>
            <h2>From inception to dissolution</h2>
            <p>
              {about.servicesIntro} These services include (but are not limited to) the following. Visit our Services
              page for a complete listing of services and opportunities for your organization, and thank you for
              choosing Leena Ambwani &amp; Associates.
            </p>
            <Link to="/services" className="btn">
              View All Services <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </Reveal>
          <Stagger className="link-list" as="ul">
            {aboutServices.map(([label, to]) => (
              <StaggerItem as="li" key={label}>
                <Link to={to}>
                  <FontAwesomeIcon icon={faCircleCheck} /> {label}
                  <FontAwesomeIcon icon={faArrowRight} className="link-list__arrow" />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Clients */}
      <section className="section">
        <div className="container">
          <SectionTitle center eyebrow="Who We Serve" title="Our clientele" />
          <Stagger className="client-grid" stagger={0.05}>
            {clientTypes.map((c) => (
              <StaggerItem key={c.label} className="client-pill">
                <Icon name={c.icon} /> {c.label}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
