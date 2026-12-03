import { useMemo, useState } from 'react';
import { Ico } from '../components/icons';
import { faMagnifyingGlass, faXmark } from '../components/icons';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import CtaBand from '../components/CtaBand';
import { AgHead, Rows } from '../components/Ag';
import { serviceHover } from '../data/images';
import { useContent } from '../context/useContent';
import { filterServices } from '../lib/siteSearch';

const QUICK_FILTERS = ['All', 'LLP', 'Companies Act', 'FEMA', 'Trademark', 'XBRL', 'SEBI', 'Tax'];

export default function Services() {
  const [query, setQuery] = useState('');
  const { components, services } = useContent();
  const hero = components.pageHeroes.services;
  const about = components.about;

  const filtered = useMemo(() => filterServices(services, query), [query, services]);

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
          <AgHead label="Services" />

          <Reveal className="ag-search">
            <Ico icon={faMagnifyingGlass} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services — e.g. LLP, trademark, XBRL, FEMA, DIN…"
              aria-label="Search services"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <Ico icon={faXmark} />
              </button>
            )}
          </Reveal>

          <div className="ag-search__chips" role="group" aria-label="Quick service filters">
            {QUICK_FILTERS.map((term) => {
              const active = term === 'All' ? !query.trim() : query.trim().toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  type="button"
                  className={`ag-chip ${active ? 'is-active' : ''}`}
                  onClick={() => setQuery(term === 'All' ? '' : term)}
                >
                  {term}
                </button>
              );
            })}
          </div>

          <p className="ag-search__count" aria-live="polite">
            Showing {filtered.length} of {services.length} practice areas
          </p>

          {filtered.length ? (
            <Rows
              key={query}
              items={filtered.map(({ service: s, matchedItem }) => ({
                to: `/services/${s.slug}`,
                num: String(services.indexOf(s) + 1).padStart(2, '0'),
                title: s.title,
                photo: s.imageSlot ? { hover: s.imageSlot, thumb: s.imageSlot } : serviceHover[s.slug],
                meta: matchedItem
                  ? [matchedItem, `${s.items.length} ${s.items.length === 1 ? 'service' : 'services'}`]
                  : [`${s.items.length} ${s.items.length === 1 ? 'service' : 'services'} listed`],
              }))}
            />
          ) : (
            <div className="ag-empty">
              <p>No services match “{query}”.</p>
              <button type="button" className="ag-chip" onClick={() => setQuery('')}>
                Reset search
              </button>
            </div>
          )}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
