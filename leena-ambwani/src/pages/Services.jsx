import { useMemo, useState } from 'react';
import { Ico } from '../components/icons';
import { faMagnifyingGlass, faXmark } from '../components/icons';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import CtaBand from '../components/CtaBand';
import { AgHead, Rows } from '../components/Ag';
import { serviceHover } from '../data/images';
import { useContent } from '../context/ContentContext';

export default function Services() {
  const [query, setQuery] = useState('');
  const { components, services } = useContent();
  const hero = components.pageHeroes.services;
  const about = components.about;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter((s) => [s.title, ...s.items, ...s.keywords].some((t) => t.toLowerCase().includes(q)));
  }, [query, services]);

  return (
    <>
      <PageHero
        title={hero.title}
        label={hero.label}
        text={hero.text || about.servicesIntro}
        crumbs={[{ label: 'Services' }]}
      />

      <section className="ag-section">
        <div className="container">
          <AgHead num={String(services.length).padStart(2, '0')} label="Services" />

          <Reveal className="ag-search">
            <Ico icon={faMagnifyingGlass} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services — e.g. LLP, trademark, XBRL, FEMA…"
              aria-label="Search services"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Clear search">
                <Ico icon={faXmark} />
              </button>
            )}
          </Reveal>
          <p className="ag-search__count" aria-live="polite">
            Showing {filtered.length} of {services.length}
          </p>

          {filtered.length ? (
            <Rows
              key={query}
              items={filtered.map((s) => ({
                to: `/services/${s.slug}`,
                num: String(services.indexOf(s) + 1).padStart(2, '0'),
                title: s.title,
                photo: s.imageSlot ? { hover: s.imageSlot, thumb: s.imageSlot } : serviceHover[s.slug],
                meta: [`${s.items.length} ${s.items.length === 1 ? 'service' : 'services'} listed`],
              }))}
            />
          ) : (
            <p className="ag-empty">No services match “{query}”.</p>
          )}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
