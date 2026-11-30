import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck, faArrowLeft, faArrowRight, faPhone, faEnvelope, faCircleInfo, faHeadset,
} from '@fortawesome/free-solid-svg-icons';
import PageHero from '../components/PageHero';
import { Reveal, Stagger, StaggerItem } from '../components/Reveal';
import Icon from '../components/Icon';
import CtaBand from '../components/CtaBand';
import NotFound from './NotFound';
import { services, getService } from '../data/services';
import { site } from '../data/site';

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = getService(slug);

  useEffect(() => {
    if (service) document.title = `${service.title} | Leena Ambwani & Associates`;
  }, [service]);

  if (!service) return <NotFound />;

  const idx = services.indexOf(service);
  const prev = services[(idx - 1 + services.length) % services.length];
  const next = services[(idx + 1) % services.length];

  return (
    <>
      <PageHero
        title={service.title}
        text={service.summary}
        icon={<Icon name={service.icon} />}
        crumbs={[{ to: '/services', label: 'Services' }, { label: service.title }]}
      />

      <section className="section">
        <div className="container detail-layout">
          <div className="detail-main">
            <Reveal>
              <span className="eyebrow">What we handle</span>
              <h2>Scope of services</h2>
              {service.intro && <p className="muted">{service.intro}</p>}
            </Reveal>
            <Stagger as="ol" className="scope-list" stagger={0.05}>
              {service.items.map((item, i) => (
                <StaggerItem as="li" key={item}>
                  <span className="scope-list__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="scope-list__text">{item}</span>
                  <FontAwesomeIcon icon={faCircleCheck} className="scope-list__check" />
                </StaggerItem>
              ))}
            </Stagger>
            {service.note && (
              <Reveal className="note">
                <FontAwesomeIcon icon={faCircleInfo} />
                <p>{service.note}</p>
              </Reveal>
            )}

            <div className="pager">
              <Link to={`/services/${prev.slug}`} className="pager__item">
                <FontAwesomeIcon icon={faArrowLeft} />
                <span><small>Previous</small>{prev.title}</span>
              </Link>
              <Link to={`/services/${next.slug}`} className="pager__item pager__item--next">
                <span><small>Next</small>{next.title}</span>
                <FontAwesomeIcon icon={faArrowRight} />
              </Link>
            </div>
          </div>

          <aside className="detail-side">
            <Reveal className="side-card side-card--contact" from="left">
              <FontAwesomeIcon icon={faHeadset} className="side-card__bigicon" />
              <h3>Need assistance?</h3>
              <p>Speak with our practicing Company Secretaries about {service.title.replace(/Services (Pertaining to|Under) /i, '')}.</p>
              <a href={site.phones[0].href} className="side-link"><FontAwesomeIcon icon={faPhone} /> {site.phones[0].label}</a>
              <a href={`mailto:${site.email}`} className="side-link"><FontAwesomeIcon icon={faEnvelope} /> {site.email}</a>
              <Link to="/contact-us" className="btn btn--light btn--sm">Send an Enquiry <FontAwesomeIcon icon={faArrowRight} /></Link>
            </Reveal>

            <Reveal className="side-card" from="left" delay={0.1}>
              <h3>All Services</h3>
              <ul className="side-nav">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`} className={s.slug === slug ? 'is-active' : ''}>
                      <Icon name={s.icon} fixedWidth /> <span>{s.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
