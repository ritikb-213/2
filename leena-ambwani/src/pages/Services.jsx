import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { ServiceCard } from '../components/Cards';
import CtaBand from '../components/CtaBand';
import { services } from '../data/services';
import { about } from '../data/site';

export default function Services() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services.map((s, i) => ({ s, i }));
    return services
      .map((s, i) => ({ s, i }))
      .filter(({ s }) =>
        [s.title, s.summary, ...s.items, ...s.keywords].some((t) => t.toLowerCase().includes(q)),
      );
  }, [query]);

  return (
    <>
      <PageHero title="Services" text={about.servicesIntro} crumbs={[{ label: 'Services' }]} />

      <section className="section">
        <div className="container">
          <Reveal className="service-search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services — e.g. LLP, trademark, XBRL, FEMA…"
              aria-label="Search services"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Clear search">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            )}
          </Reveal>
          <p className="service-count" aria-live="polite">
            Showing {filtered.length} of {services.length} practice areas
          </p>

          <motion.div className="service-grid" layout>
            <AnimatePresence mode="popLayout">
              {filtered.map(({ s, i }) => (
                <motion.div
                  key={s.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.35, delay: query ? 0 : Math.min(i * 0.04, 0.4) }}
                >
                  <ServiceCard service={s} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {!filtered.length && (
            <div className="empty-state">
              <p>No services match “{query}”. Try a different term or contact us — we’re happy to help.</p>
            </div>
          )}
        </div>
      </section>

      <CtaBand title="Not sure which service you need?" text="Tell us about your business and our Company Secretaries will recommend the right compliance path." />
    </>
  );
}
