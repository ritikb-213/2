import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ico } from '../components/icons';
import { faArrowLeft, faArrowRight, faPhone, faEnvelope } from '../components/icons';
import PageHero from '../components/PageHero';
import { Reveal, Stagger, StaggerItem } from '../components/Reveal';
import Icon from '../components/Icon';
import Button from '../components/Button';
import CtaBand from '../components/CtaBand';
import { AgHead, Rows } from '../components/Ag';
import NotFound from './NotFound';
import { serviceImages, serviceHover } from '../data/images';
import { useContent } from '../context/useContent';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { components, services } = useContent();
  const site = components.siteSettings;
  const service = services.find((s) => s.slug === slug);

  useEffect(() => {
    if (service) document.title = `${service.title} | Leena Ambwani & Associates`;
  }, [service]);

  if (!service) return <NotFound />;

  const idx = services.indexOf(service);
  const prev = services[(idx - 1 + services.length) % services.length];
  const next = services[(idx + 1) % services.length];
  const related = [1, 2, 3].map((k) => services[(idx + k) % services.length]);

  return (
    <>
      <PageHero
        title={service.title}
        label="Service"
        crumbs={[{ to: '/services', label: 'Services' }, { label: service.title }]}
        media={service.imageSlot || serviceImages[idx % serviceImages.length].src}
        mediaAlt={serviceImages[idx % serviceImages.length].alt}
      />

      <section className="ag-section">
        <div className="container ag-detail">
          <div className="ag-detail__main">
            <AgHead num={String(service.items.length).padStart(2, '0')} label={service.title}>
              {service.intro}
            </AgHead>
            <Stagger as="ol" className="ag-scope" stagger={0.04}>
              {service.items.map((item, i) => (
                <StaggerItem as="li" key={`${item}-${i}`}>
                  <span className="ag-scope__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="ag-scope__text">{item}</span>
                </StaggerItem>
              ))}
            </Stagger>
            {service.note && <Reveal className="ag-prose ag-prose--note"><p>{service.note}</p></Reveal>}

            <div className="ag-pager">
              <Link to={`/services/${prev.slug}`} className="ag-pager__item">
                <small><Ico icon={faArrowLeft} /> Previous</small>
                <strong>{prev.title}</strong>
              </Link>
              <Link to={`/services/${next.slug}`} className="ag-pager__item ag-pager__item--next">
                <small>Next <Ico icon={faArrowRight} /></small>
                <strong>{next.title}</strong>
              </Link>
            </div>
          </div>

          <aside className="ag-detail__side">
            <Reveal className="ag-side-dark" from="none">
              <div className="ag-hero__glow" aria-hidden="true" />
              <span className="ag-side-dark__icon"><Icon name={service.icon} /></span>
              <h3>Contact <em className="key">Us</em></h3>
              <a href={site.phones[0].href} className="ag-side-dark__line"><Ico icon={faPhone} /> {site.phones[0].label}</a>
              <a href={`mailto:${site.email}`} className="ag-side-dark__line"><Ico icon={faEnvelope} /> {site.email}</a>
              <Button to="/contact-us" variant="grad">
                Contact Us <span className="btn__chip"><Ico icon={faArrowRight} /></span>
              </Button>
            </Reveal>
            <Reveal className="ag-side-list" from="none" delay={0.1}>
              <h4>Services</h4>
              <ul>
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

      <section className="ag-section ag-paper">
        <div className="container">
          <AgHead num="03" label="More services" link={{ to: '/services', label: 'View all services' }} />
          <Rows
            items={related.map((s) => ({
              to: `/services/${s.slug}`,
              num: String(services.indexOf(s) + 1).padStart(2, '0'),
              title: s.title,
              photo: serviceHover[s.slug],
              meta: [`${s.items.length} ${s.items.length === 1 ? 'service' : 'services'} listed`],
            }))}
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
