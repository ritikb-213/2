import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import { Ico, faArrowRight, faMagnifyingGlass, faXmark } from './icons';
import { useContent } from '../context/useContent';
import { searchSite, tokenizeQuery } from '../lib/siteSearch';

const POPULAR_QUERIES = [
  'Company registration',
  'Annual compliance',
  'LLP',
  'FEMA / FDI',
  'Trademark',
  'XBRL',
  'Late fee calculator',
  'AOC-4',
];

function HighlightedText({ text, query }) {
  const tokens = tokenizeQuery(query);
  if (!tokens.length || !text) return text;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'ig');
  const parts = String(text).split(regex);

  return parts.map((part, i) =>
    i % 2 === 1 ? <mark key={i} className="site-search__mark">{part}</mark> : part,
  );
}

/** Global command-palette search modal across Services, Blog, Compliance Tools & Pages. */
export default function SiteSearch({ open, onClose }) {
  const { services, posts } = useContent();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    return () => clearTimeout(t);
  }, [open]);

  const allMatches = useMemo(
    () => searchSite({ query, services, posts }),
    [query, services, posts],
  );

  const visible = allMatches;

  const safeCursor = visible.length ? Math.min(cursor, visible.length - 1) : 0;

  const goTo = (to) => {
    onClose();
    navigate(to);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (!visible.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => (c + 1) % visible.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => (c - 1 + visible.length) % visible.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = visible[safeCursor];
      if (target) goTo(target.to);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="site-search"
          role="dialog"
          aria-modal="true"
          aria-label="Search site"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="site-search__panel"
            data-lenis-prevent
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <div className="site-search__bar">
              <Ico icon={faMagnifyingGlass} className="site-search__ico" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                placeholder="Search services, ROC forms, articles, tools…"
                aria-label="Search website"
              />
              {query && (
                <button
                  type="button"
                  className="site-search__clear"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    setCursor(0);
                    inputRef.current?.focus();
                  }}
                >
                  <Ico icon={faXmark} />
                </button>
              )}
              <button
                type="button"
                className="site-search__close"
                aria-label="Close search"
                onClick={onClose}
              >
                <Ico icon={faXmark} />
              </button>
            </div>

            {query.trim() ? (
              <>
                <div className="site-search__results" role="listbox">
                  {visible.length ? (
                    visible.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={idx === safeCursor}
                        className={`site-search__item ${idx === safeCursor ? 'is-active' : ''}`}
                        onMouseEnter={() => setCursor(idx)}
                        onClick={() => goTo(item.to)}
                      >
                        <span className="site-search__item-icon">
                          <Icon name={item.icon} />
                        </span>
                        <span className="site-search__item-body">
                          <strong><HighlightedText text={item.title} query={query} /></strong>
                          <small><HighlightedText text={item.subtitle} query={query} /></small>
                        </span>
                        <span className="site-search__badge">{item.group}</span>
                        <span className="site-search__go" aria-hidden="true">
                          <Ico icon={faArrowRight} />
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="site-search__empty">
                      <p>No matches found for “{query.trim()}”.</p>
                      <button
                        type="button"
                        className="site-search__reset"
                        onClick={() => {
                          setQuery('');
                        }}
                      >
                        Clear search
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="site-search__intro">
                <p className="site-search__label">Popular searches</p>
                <div className="site-search__chips">
                  {POPULAR_QUERIES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        setCursor(0);
                        inputRef.current?.focus();
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
