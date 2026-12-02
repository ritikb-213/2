import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Ico } from './icons';
import {
  faComments, faXmark, faPaperPlane, faPhone, faEnvelope, faUserTie, faArrowRight, faMinus,
} from './icons';
import { useContent } from '../context/ContentContext';
import { cmsApi } from '../lib/cmsApi';

const has = (q, words) => words.some((w) => q.includes(w));

function renderInlineBold(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={idx}>{part.slice(2, -2)}</strong>
      : part,
  );
}

function FormattedMessage({ text }) {
  const lines = String(text || '').split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else {
      flushList();
      blocks.push({ type: 'p', text: line });
    }
  }
  flushList();

  return (
    <div className="msg__content">
      {blocks.map((b, i) =>
        b.type === 'list' ? (
          <ul key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{renderInlineBold(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={i} className={b.text.startsWith('Note:') ? 'msg__note' : undefined}>
            {renderInlineBold(b.text)}
          </p>
        ),
      )}
    </div>
  );
}

function reply(raw, services, site) {
  const q = raw.toLowerCase().trim();

  if (/^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(q) && q.length < 25) {
    return { text: 'Hello! Ask me about any of our services — company registration, annual ROC compliance, trademarks, FEMA, SEBI and more.' };
  }
  if (has(q, ['deadline', 'due date', 'last date', 'calendar', 'when to file', 'agm', 'aoc-4', 'aoc 4', 'mgt-7', 'mgt 7', 'kyc', 'form 8', 'form 11'])) {
    return {
      text: 'Our live Compliance Calendar shows every upcoming ROC due date — AOC-4, MGT-7, DIR-3 KYC, LLP Forms 8 & 11 and more — with the days left for each.',
      links: [{ to: '/compliance-tools#calendar', label: 'Open the compliance calendar' }],
    };
  }
  if (has(q, ['late fee', 'penalty', 'late filing', 'additional fee', 'fine', 'missed'])) {
    return {
      text: 'Most annual ROC forms attract an additional fee of ₹100 per day of delay. Use our calculator for an estimate, and we can help you file right away.',
      links: [{ to: '/compliance-tools#late-fee', label: 'Calculate late fee' }],
      actions: true,
    };
  }
  if (has(q, ['book', 'appointment', 'schedule', 'slot', 'meeting'])) {
    return {
      text: 'Pick a topic, a date and a time that suits you — we will confirm by phone or email.',
      links: [{ to: '/compliance-tools#book', label: 'Book a consultation' }],
    };
  }
  if (has(q, ['expert', 'talk', 'consult', 'appointment', 'meeting', 'speak', 'callback', 'call back'])) {
    return {
      text: 'You can call us, write to us, or send your query through the contact form.',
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
    return { text: `Write to us at ${site.email}.`, actions: true };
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
    text: `We provide a diverse assortment of services to businesses from inception to dissolution — ${services.length} services are listed on this site.`,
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
      text: `${top.title} lists ${top.items.length} ${top.items.length === 1 ? 'service' : 'services'} on this site.`,
      links: scored.map(({ s }) => ({ to: `/services/${s.slug}`, label: s.title })),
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
  const { components, services } = useContent();
  const site = components.siteSettings;
  const cfg = components.assistant;
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState([{ from: 'bot', text: cfg.greeting }]);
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

  const send = async (text) => {
    const value = text.trim();
    if (!value || typing) return;
    const historyPayload = messages.slice(-8).map((m) => ({
      role: m.from === 'user' ? 'user' : 'assistant',
      text: m.text,
    }));
    setMessages((m) => [...m, { from: 'user', text: value }]);
    setInput('');
    setTyping(true);

    try {
      const remote = await cmsApi.askAssistant(value, historyPayload);
      setMessages((m) => [...m, { from: 'bot', ...remote }]);
    } catch {
      const local = reply(value, services, site);
      setMessages((m) => [...m, { from: 'bot', ...local }]);
    } finally {
      setTyping(false);
    }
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
              <span className="assistant__avatar"><Ico icon={faUserTie} /></span>
              <div>
                <strong>{cfg.title}</strong>
                <span><i className="dot" /> {cfg.subtitle}</span>
              </div>
              <button className="assistant__icon-btn" onClick={() => setOpen(false)} aria-label="Minimise assistant">
                <Ico icon={faMinus} />
              </button>
            </header>

            <div className="assistant__body" ref={bodyRef} aria-live="polite" data-lenis-prevent>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  className={`msg msg--${m.from}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <FormattedMessage text={m.text} />
                  {m.links?.length > 0 && (
                    <div className="msg__links">
                      {m.links.map((l) => (
                        <Link key={l.to} to={l.to}>{l.label} <Ico icon={faArrowRight} /></Link>
                      ))}
                    </div>
                  )}
                  {m.actions && (
                    <div className="msg__actions">
                      <a href={site.phones[0].href}><Ico icon={faPhone} /> Call</a>
                      <a href={`mailto:${site.email}`}><Ico icon={faEnvelope} /> Email</a>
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
              {cfg.quickReplies.map((q) => (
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
                placeholder="Ask about Corporate Law, CS or Finance…"
                aria-label="Message"
                maxLength={1000}
              />
              <button type="submit" aria-label="Send" disabled={!input.trim()}>
                <Ico icon={faPaperPlane} />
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
              👋 {cfg.teaserText}
            </button>
            <button className="assistant__teaser-close" onClick={dismissTeaser} aria-label="Dismiss">
              <Ico icon={faXmark} />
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
          <Ico icon={open ? faXmark : faComments} />
        </span>
        <span className="assistant__launcher-label">{open ? 'Close' : cfg.launcherLabel}</span>
      </button>
    </div>
  );
}
