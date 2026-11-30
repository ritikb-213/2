import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faComments, faXmark, faPaperPlane, faPhone, faEnvelope, faUserTie, faArrowRight, faMinus,
} from '@fortawesome/free-solid-svg-icons';
import { services } from '../data/services';
import { site } from '../data/site';

const quickReplies = [
  'View all services',
  'Register a company',
  'Annual compliance',
  'Trademark help',
  'FEMA / FDI',
  'Office address',
  'Talk to an expert',
];

const greet = {
  from: 'bot',
  text: `Hello! I'm the ${site.short} assistant. I can point you to the right service, share our contact details or help you reach CS Leena Ambwani's team. What can I help you with?`,
};

const has = (q, words) => words.some((w) => q.includes(w));

function reply(raw) {
  const q = raw.toLowerCase().trim();

  if (/^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(q) && q.length < 25) {
    return { text: 'Hello! Ask me about any of our services — company registration, annual ROC compliance, trademarks, FEMA, SEBI and more.' };
  }
  if (has(q, ['expert', 'talk', 'consult', 'appointment', 'meeting', 'speak', 'callback', 'call back'])) {
    return {
      text: 'Our practicing Company Secretaries would be glad to help. Call us, write to us, or send your query through the contact form and we will get back to you.',
      links: [{ to: '/contact-us', label: 'Open contact form' }],
      actions: true,
    };
  }
  if (has(q, ['address', 'location', 'office', 'where', 'map', 'visit', 'direction'])) {
    return {
      text: `Our office: ${site.address.join(' ')}`,
      links: [{ to: '/contact-us', label: 'View on map' }],
    };
  }
  if (has(q, ['phone', 'call', 'number', 'contact', 'mobile'])) {
    return { text: `You can reach us at ${site.phones.map((p) => p.label).join(' or ')}.`, actions: true };
  }
  if (has(q, ['email', 'mail'])) {
    return { text: `Write to us at ${site.email} — we usually respond within one working day.`, actions: true };
  }
  if (has(q, ['about', 'who are', 'founder', 'leena', 'icsi', 'firm', 'team'])) {
    return {
      text: 'Leena Ambwani & Associates is a firm of Practicing Company Secretaries in Ahmedabad, registered with the Institute of Company Secretaries of India (ICSI), founded by CS Leena Ambwani.',
      links: [{ to: '/about-us', label: 'Read about us' }],
    };
  }
  if (has(q, ['blog', 'news', 'update', 'article', 'insight'])) {
    return { text: 'We share regulatory updates on RBI, SEBI, Companies Act and indirect tax matters.', links: [{ to: '/blog', label: 'Read the blog' }] };
  }
  const allServices = {
    text: `We offer ${services.length} practice areas covering businesses from inception to dissolution.`,
    links: [{ to: '/services', label: 'Browse all services' }],
  };
  if (has(q, ['all services', 'view all', 'what do you do', 'what services', 'offer'])) return allServices;

  // Score services by keyword hits.
  const alias = { 'annual compliance': 'annual', 'register a company': 'register', 'trademark help': 'trademark', 'fema / fdi': 'fema' };
  const text = alias[q] || q;
  const scored = services
    .map((s) => ({ s, score: s.keywords.reduce((n, k) => n + (text.includes(k) ? k.length : 0), 0) + (s.title.toLowerCase().includes(text) ? 5 : 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (scored.length) {
    const top = scored[0].s;
    return {
      text: `${top.title}: ${top.summary}`,
      links: scored.map(({ s }) => ({ to: `/services/${s.slug}`, label: s.title.replace(/Services Pertaining to /i, '') })),
    };
  }

  if (q.includes('service')) return allServices;

  return {
    text: "I couldn't find an exact match for that. Our team can answer any corporate-law or compliance question directly.",
    links: [{ to: '/services', label: 'Browse services' }, { to: '/contact-us', label: 'Ask our team' }],
    actions: true,
  };
}

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState([greet]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const { pathname } = useLocation();

  // One-time teaser bubble per browser session.
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('laa-teaser') === '1'; } catch { /* storage unavailable */ }
    if (seen) return;
    const t = setTimeout(() => setTeaser(true), 4500);
    return () => clearTimeout(t);
  }, []);

  const dismissTeaser = () => {
    setTeaser(false);
    try { sessionStorage.setItem('laa-teaser', '1'); } catch { /* ignore */ }
  };

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (open) {
      dismissTeaser();
      setTimeout(() => inputRef.current?.focus(), 350);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Close the panel on small screens when navigating via one of its links.
  useEffect(() => {
    if (window.matchMedia('(max-width: 575px)').matches) setOpen(false);
  }, [pathname]);

  const send = (text) => {
    const value = text.trim();
    if (!value || typing) return;
    setMessages((m) => [...m, { from: 'user', text: value }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', ...reply(value) }]);
      setTyping(false);
    }, 650);
  };

  return (
    <div className={`assistant ${open ? 'is-open' : ''}`}>
      <AnimatePresence>
        {open && (
          <motion.section
            className="assistant__panel"
            role="dialog"
            aria-label="LAA Assistant"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="assistant__head">
              <span className="assistant__avatar"><FontAwesomeIcon icon={faUserTie} /></span>
              <div>
                <strong>LAA Assistant</strong>
                <span><i className="dot" /> Automated help · replies instantly</span>
              </div>
              <button className="assistant__icon-btn" onClick={() => setOpen(false)} aria-label="Minimise assistant">
                <FontAwesomeIcon icon={faMinus} />
              </button>
            </header>

            <div className="assistant__body" ref={bodyRef} aria-live="polite">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  className={`msg msg--${m.from}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p>{m.text}</p>
                  {m.links && (
                    <div className="msg__links">
                      {m.links.map((l) => (
                        <Link key={l.to} to={l.to}>{l.label} <FontAwesomeIcon icon={faArrowRight} /></Link>
                      ))}
                    </div>
                  )}
                  {m.actions && (
                    <div className="msg__actions">
                      <a href={site.phones[0].href}><FontAwesomeIcon icon={faPhone} /> Call</a>
                      <a href={`mailto:${site.email}`}><FontAwesomeIcon icon={faEnvelope} /> Email</a>
                    </div>
                  )}
                </motion.div>
              ))}
              {typing && (
                <div className="msg msg--bot msg--typing" aria-label="Assistant is typing">
                  <span /><span /><span />
                </div>
              )}
            </div>

            <div className="assistant__chips">
              {quickReplies.map((q) => (
                <button key={q} onClick={() => send(q)}>{q}</button>
              ))}
            </div>

            <form
              className="assistant__form"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a service…"
                aria-label="Message"
                maxLength={200}
              />
              <button type="submit" aria-label="Send" disabled={!input.trim()}>
                <FontAwesomeIcon icon={faPaperPlane} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {teaser && !open && (
          <motion.div
            className="assistant__teaser"
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
          >
            <button className="assistant__teaser-text" onClick={() => setOpen(true)}>
              👋 Need help with company compliance? Ask me.
            </button>
            <button className="assistant__teaser-close" onClick={dismissTeaser} aria-label="Dismiss">
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="assistant__launcher"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close assistant' : 'Open assistant'}
      >
        <span className="assistant__launcher-icon">
          <FontAwesomeIcon icon={open ? faXmark : faComments} />
        </span>
        <span className="assistant__launcher-label">{open ? 'Close' : 'Ask LAA Assistant'}</span>
      </button>
    </div>
  );
}
