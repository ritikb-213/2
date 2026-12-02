import { Ico } from '../components/icons';
import { faQuoteLeft } from '../components/icons';
import { img, fieldHover, serviceHover } from '../data/images';
import PageHero from '../components/PageHero';
import { Reveal, Stagger, StaggerItem } from '../components/Reveal';
import Icon from '../components/Icon';
import Counter from '../components/Counter';
import CtaBand from '../components/CtaBand';
import Mission from '../components/Mission';
import { AgHead, FieldList, Kicker, Rows, StatsRow } from '../components/Ag';
import { useContent } from '../context/ContentContext';
import Editable from '../components/Editable';

// The eight services the live About page lists (label, service page).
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
  const { components, services } = useContent();
  const site = components.siteSettings;
  const about = components.about;
  const vision = components.manifesto.text;
  const practiceAreas = components.practiceAreas.items;
  const clientTypes = components.clientTypes.items;
  const hero = components.pageHeroes.about;
  const totalServiceItems = services.reduce((n, s) => n + s.items.length, 0);

  return (
    <>
      <PageHero
        title={hero.title}
        label={hero.label}
        text={hero.text || about.heading}
        crumbs={[{ label: 'About' }]}
        media={about.aboutHeroImage || hero.image || img.boardroom.src}
        mediaAlt={about.aboutHeroImageAlt || hero.imageAlt || img.boardroom.alt}
      />

      {/* Vision quote (live: the founder's vision statement) */}
      <section className="ag-manifesto ag-manifesto--tight">
        <div className="ag-rings" aria-hidden="true"><span /><span /><span /><span /></div>
        <div className="container">
          <div className="ag-center"><Kicker>Our vision</Kicker></div>
          <p className="ag-manifesto__text">“{vision}”</p>
          <p className="ag-quote-mini__cite">~ {site.founder}, Founder</p>
        </div>
      </section>

      {/* Who We Are */}
      <Editable componentKey="about" label="About Content">
        <section className="ag-section ag-section--flush">
          <div className="container ag-stagger">
            <div className="ag-stagger__text">
              <span className="ag-label"><i>(01)</i> Who We Are</span>
              <h2 className="ag-h2">Who We <em className="key">Are</em></h2>
              <p className="ag-lead ag-lead--dark">{about.intro}</p>
            </div>
            <Reveal className="ag-stagger__media" from="none">
              <div className="ag-about__frame ag-about__frame--photo">
                <img src={about.aboutLibraryImage || img.library.sm} alt={about.aboutLibraryImageAlt || img.library.alt} loading="lazy" />
              </div>
              <div className="ag-about__float">
                <strong className="hatch-grad">{about.badgeTitle}</strong>
                <span>{about.badgeText}</span>
              </div>
            </Reveal>
          </div>
        </section>
      </Editable>

      {/* Our Quality Promise to Our Clientele (the live heading over these paragraphs) */}
      <section className="ag-section ag-paper">
        <div className="container">
          <AgHead num="02" label="Our Quality Promise to Our Clientele" />
          <div className="ag-prose">
            <p>{about.responsibility}</p>
            <p>{about.clients}</p>
          </div>
        </div>
      </section>

      <Mission num="03" />

      {/* Fields of law */}
      <section className="ag-section">
        <div className="container ag-awards">
          <div className="ag-awards__big">
            <strong className="hatch-grad hatch-grad--xl"><Counter to={practiceAreas.length} /></strong>
            <h2>Fields of <em className="key">law</em></h2>
            <p>{about.practiceIntro}</p>
          </div>
          <FieldList items={practiceAreas.map((p) => ({ label: p.label, photo: fieldHover[p.label] }))} />
        </div>
      </section>

      {/* Commitment */}
      <section className="ag-section ag-paper ag-commit">
        <div className="container">
          <div className="ag-center"><Kicker>Our commitment</Kicker></div>
          <p className="ag-commit__text">{about.commitment}</p>
          <Reveal className="ag-quote-mini">
            <Ico icon={faQuoteLeft} />
            <p>{vision}</p>
            <cite>{site.founder}, Founder</cite>
          </Reveal>
        </div>
      </section>

      {/* Numbers (counts of what is listed on this site) */}
      <section className="ag-section">
        <div className="container">
          <StatsRow
            items={[
              { value: services.length, label: 'Services' },
              { value: totalServiceItems, label: 'Individual services' },
              { value: practiceAreas.length, label: 'Fields of law' },
              { value: clientTypes.length, label: 'Types of clients' },
            ]}
          />
        </div>
      </section>

      {/* Services */}
      <section className="ag-section ag-paper">
        <div className="container">
          <AgHead num="04" label="Services" link={{ to: '/services', label: 'View all services' }}>
            {about.servicesIntro} {about.servicesList}
          </AgHead>
          <Rows
            items={aboutServices.map(([title, to]) => ({
              title,
              to,
              photo: serviceHover[to.split('/').pop()],
              meta: ['View service'],
            }))}
          />
          <p className="ag-prose ag-prose--note">{about.servicesOutro}</p>
        </div>
      </section>

      {/* Clients */}
      <section className="ag-section">
        <div className="container">
          <AgHead num="05" label="Our clientele">{about.clients}</AgHead>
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

      <CtaBand />
    </>
  );
}
