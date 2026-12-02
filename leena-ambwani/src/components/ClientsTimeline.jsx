import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import Button from './Button';
import { Ico, faArrowLeft, faArrowRight } from './icons';

const ease = [0.16, 1, 0.3, 1];

const DEFAULT_META = {
  'Sole Proprietorships': {
    category: 'Proprietor & MSME Advisory',
    short: 'Registrations, licenses & tax setup',
    summary: 'End-to-end business registrations, indirect tax filings, commercial contracts, and smooth conversion planning as your venture scales.',
    tags: ['PAN / TAN & Licenses', 'Tax & GST Filings', 'LLP / Company Conversion'],
    to: '/services/business-registration-incorporations',
  },
  'Partnership Firms': {
    category: 'Partnership Structuring',
    short: 'Deed drafting & firm registration',
    summary: 'Tailored partnership deed drafting, firm registration, partner admission or retirement amendments, and commercial agreement vetting.',
    tags: ['Deed Drafting', 'Firm Registration', 'Commercial Contracts'],
    to: '/services/corporate-legal-agreements-contracts',
  },
  Individuals: {
    category: 'Individual & NRI Services',
    short: 'DIN/DSC, FEMA & personal deeds',
    summary: 'Dedicated advisory covering DIN and DSC issuance, NRI FEMA investment & repatriation rules, wills, conveyance deeds, and legal opinions.',
    tags: ['DIN & DSC Issuance', 'NRI & FEMA Advisory', 'Wills & Conveyance'],
    to: '/services/other-services',
  },
  "LLP's": {
    category: 'LLP Lifecycle Compliance',
    short: 'Incorporation & annual ROC filings',
    summary: 'Complete LLP formation, customized LLP Agreement drafting, annual statutory filings, partner changes, and company conversions.',
    tags: ['LLP Incorporation', 'LLP Agreement', 'Annual ROC Compliance'],
    to: '/services/business-registration-incorporations',
  },
  "HUF's": {
    category: 'Family Entity Governance',
    short: 'Tax registration & family deeds',
    summary: 'Structured legal and secretarial support for Hindu Undivided Families covering PAN setup, succession deeds, and investment compliance.',
    tags: ['PAN & Entity Setup', 'Family & Property Deeds', 'Compliance Guidance'],
    to: '/services/corporate-legal-agreements-contracts',
  },
  Societies: {
    category: 'Member & Welfare Bodies',
    short: 'Bye-laws, records & FCRA support',
    summary: 'Society formation, Memorandum and Bye-laws drafting, statutory governance records, and regulatory filings including FCRA where applicable.',
    tags: ['Memorandum & Bye-Laws', 'Governance Records', 'FCRA Applications'],
    to: '/services/business-registration-incorporations',
  },
  Clubs: {
    category: 'Associations & Clubs',
    short: 'Charters, minutes & trademarks',
    summary: 'Charter structuring, managing-committee resolutions and minutes, vendor contract vetting, trademark protection, and statutory compliances.',
    tags: ['Charter & Governance', 'Resolutions & Minutes', 'Trademark Protection'],
    to: '/services/corporate-legal-agreements-contracts',
  },
  Corporations: {
    category: 'Companies Act & SEBI',
    short: 'Board/AGM, XBRL & secretarial audit',
    summary: 'Full lifecycle Companies Act, 2013 governance including board and general meetings, XBRL filings, SEBI LODR, restructuring, and audits.',
    tags: ['Companies Act 2013', 'Secretarial Audit & XBRL', 'SEBI & Restructuring'],
    to: '/services/services-under-companies-act-2013',
  },
  'Non-Profit Organizations': {
    category: 'Section 8 & Charitable Trusts',
    short: 'NGO incorporation & FCRA filings',
    summary: 'Formation of Section 8 companies and charitable trusts, bye-laws and trust deeds, FCRA compliance, and representation before authorities.',
    tags: ['Section 8 & Trusts', 'FCRA Compliance', 'Regulatory Filings'],
    to: '/services/business-registration-incorporations',
  },
  'New Start-ups': {
    category: 'High-Growth Venture Desk',
    short: 'Entity choice, FDI & fundraising',
    summary: 'Startup structuring (Pvt Ltd vs LLP), founder agreements, FDI and FC-GPR filings with RBI, fundraising support, and brand trademarks.',
    tags: ['Incorporation & SHA', 'FEMA / FDI & Funding', 'Trademark Registry'],
    to: '/services/mobilization-of-finance',
  },
};

function metaFor(item) {
  const key = String(item.label || '').replace(/’/g, "'");
  const preset = DEFAULT_META[key] || {};
  return {
    category: item.category || preset.category || 'Client Advisory',
    short: item.short || preset.short || 'Tailored legal & secretarial support',
    summary:
      item.description ||
      preset.summary ||
      'Tailored corporate law, statutory compliance, and secretarial advisory aligned to your entity structure.',
    tags:
      Array.isArray(item.tags) && item.tags.length
        ? item.tags
        : preset.tags || ['Entity Structuring', 'ROC Compliance', 'Legal Advisory'],
    to: item.to || preset.to || '/services',
  };
}

/**
 * Interactive clientele showcase pairing an animated spotlight card with quick
 * navigation controls and an informative two-column selector deck.
 */
export default function ClientsTimeline({ items = [], header = null }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const id = setInterval(() => {
      setActive((idx) => (idx + 1) % items.length);
    }, 4500);
    return () => clearInterval(id);
  }, [paused, items.length]);

  const count = items.length;
  const safeIdx = count ? ((active % count) + count) % count : 0;
  const current = items[safeIdx] || { label: 'Corporate Entities', icon: 'faBuilding' };
  const details = metaFor(current);

  const step = (delta) => {
    if (!count) return;
    setActive((idx) => (idx + delta + count) % count);
  };

  return (
    <div
      className="container ag-serve"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {header}

      <div className="ag-serve__layout">
        <div className="ag-serve__spotlight">
          <div className="ag-serve__rings" aria-hidden="true">
            <span /><span />
          </div>
          <div className="ag-serve__glow" aria-hidden="true" />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${current.label}-${safeIdx}`}
              className="ag-serve__stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.34, ease }}
            >
              <div className="ag-serve__stage-head">
                <span className="ag-serve__stage-icon">
                  <Icon name={current.icon} />
                </span>
                <span className="ag-serve__pill">{details.category}</span>
              </div>

              <h3 className="ag-serve__title">{current.label}</h3>
              <p className="ag-serve__summary">{details.summary}</p>

              <ul className="ag-serve__tags">
                {details.tags.map((tag, ti) => (
                  <li key={`${tag}-${ti}`}>{tag}</li>
                ))}
              </ul>

              <div className="ag-serve__actions">
                <Button to={details.to} variant="grad">
                  Explore Services <span className="btn__chip"><Ico icon={faArrowRight} /></span>
                </Button>
                <Button to="/compliance-tools#book" variant="ghost">
                  Book Consultation
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="ag-serve__footer">
            <div className="ag-serve__dots" role="group" aria-label="Choose client type">
              {items.map((it, idx) => (
                <button
                  key={`${it.label}-${idx}`}
                  type="button"
                  aria-label={`View ${it.label}`}
                  aria-pressed={idx === safeIdx}
                  className={`ag-serve__dot ${idx === safeIdx ? 'is-active' : ''}`}
                  onClick={() => setActive(idx)}
                />
              ))}
            </div>

            <div className="ag-serve__nav">
              <button
                type="button"
                className="ag-serve__nav-btn"
                aria-label="Previous client type"
                onClick={() => step(-1)}
              >
                <Ico icon={faArrowLeft} />
              </button>
              <button
                type="button"
                className="ag-serve__nav-btn"
                aria-label="Next client type"
                onClick={() => step(1)}
              >
                <Ico icon={faArrowRight} />
              </button>
            </div>
          </div>
        </div>

        <div
          className="ag-serve__grid"
          role="tablist"
          aria-label="Client entity types"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              e.preventDefault();
              step(1);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              e.preventDefault();
              step(-1);
            }
          }}
        >
          {items.map((item, i) => {
            const isSelected = i === safeIdx;
            const info = metaFor(item);
            return (
              <button
                key={`${item.label}-${i}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`ag-serve__card ${isSelected ? 'is-active' : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                {isSelected && (
                  <motion.span
                    layoutId="ag-serve-active-bg"
                    className="ag-serve__card-bg"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
                <span className="ag-serve__card-icon">
                  <Icon name={item.icon} />
                </span>
                <span className="ag-serve__card-text">
                  <strong className="ag-serve__card-name">{item.label}</strong>
                  <small className="ag-serve__card-sub">{info.short}</small>
                </span>
                <span className="ag-serve__card-go" aria-hidden="true">
                  <Ico icon={faArrowRight} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
