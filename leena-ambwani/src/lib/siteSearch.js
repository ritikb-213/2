import { deadlines } from '../data/compliance';
import { excerptOf, formatDate } from '../data/posts';

const SYNONYMS = {
  company: ['incorporation', 'pvt', 'private limited', 'opc', 'companies act'],
  incorporate: ['company', 'register', 'registration', 'llp', 'formation'],
  register: ['incorporate', 'registration', 'formation', 'trademark', 'llp'],
  roc: ['annual', 'aoc-4', 'mgt-7', 'filing', 'registrar', 'companies act'],
  tax: ['vat', 'cst', 'service tax', 'pan', 'tan'],
  gst: ['vat', 'cst', 'service tax', 'indirect tax'],
  fdi: ['fema', 'fc-gpr', 'fla', 'rbi', 'nri', 'foreign'],
  nri: ['fema', 'fdi', 'repatriation', 'foreign'],
  ip: ['trademark', 'brand', 'logo'],
  fee: ['late fee', 'penalty', 'additional fee', 'calculator'],
  due: ['deadline', 'calendar', 'due date', 'aoc-4', 'mgt-7', 'kyc'],
};

export function tokenizeQuery(raw) {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function expandToken(token) {
  const extras = SYNONYMS[token] || [];
  return [token, ...extras];
}

function scoreField(text, tokens, exactPhrase, weight) {
  const hay = String(text || '').toLowerCase();
  if (!hay) return 0;
  let score = 0;
  if (exactPhrase && hay.includes(exactPhrase)) score += weight * 2.5;
  if (exactPhrase && hay.startsWith(exactPhrase)) score += weight * 1.5;

  for (const tok of tokens) {
    const variants = expandToken(tok);
    if (variants.some((v) => hay.includes(v))) {
      score += weight;
    }
  }
  return score;
}

function allTokensMatch(combinedText, tokens) {
  const hay = combinedText.toLowerCase();
  return tokens.every((tok) => expandToken(tok).some((v) => hay.includes(v)));
}

export function findBestSnippet(items = [], rawQuery) {
  const tokens = tokenizeQuery(rawQuery);
  if (!tokens.length || !Array.isArray(items)) return '';
  const phrase = rawQuery.toLowerCase().trim();

  let best = '';
  let bestScore = 0;
  for (const item of items) {
    const s = scoreField(item, tokens, phrase, 5);
    if (s > bestScore) {
      bestScore = s;
      best = item;
    }
  }
  return best;
}

export function filterServices(services = [], rawQuery) {
  const tokens = tokenizeQuery(rawQuery);
  if (!tokens.length) return services.map((service) => ({ service, matchedItem: '' }));
  const phrase = rawQuery.toLowerCase().trim();

  return services
    .map((service) => {
      const title = service.title || '';
      const keywords = Array.isArray(service.keywords) ? service.keywords.join(' ') : '';
      const items = Array.isArray(service.items) ? service.items : [];
      const body = [service.intro || '', service.note || '', ...items].join(' ');
      const combined = `${title} ${keywords} ${body}`;

      if (!allTokensMatch(combined, tokens)) return null;

      const score =
        scoreField(title, tokens, phrase, 24) +
        scoreField(keywords, tokens, phrase, 14) +
        scoreField(body, tokens, phrase, 5);

      return {
        service,
        score,
        matchedItem: findBestSnippet(items, rawQuery),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

export function filterPosts(posts = [], category = 'All', rawQuery = '') {
  const byCat = category === 'All' ? posts : posts.filter((p) => p.category === category);
  const tokens = tokenizeQuery(rawQuery);
  if (!tokens.length) return byCat;
  const phrase = rawQuery.toLowerCase().trim();

  return byCat
    .map((post) => {
      const excerpt = excerptOf(post);
      const combined = `${post.title} ${post.category} ${excerpt}`;
      if (!allTokensMatch(combined, tokens)) return null;

      const score =
        scoreField(post.title, tokens, phrase, 22) +
        scoreField(post.category, tokens, phrase, 14) +
        scoreField(excerpt, tokens, phrase, 6);

      return { post, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.post);
}

const STATIC_ENTRIES = [
  {
    id: 'tool-calendar',
    group: 'Compliance',
    title: 'Live ROC Compliance Calendar',
    subtitle: 'Upcoming statutory due dates for Companies, LLPs & Directors',
    keywords: 'calendar deadline due date aoc-4 mgt-7 kyc form 8 form 11 roc mca',
    to: '/compliance-tools#calendar',
    icon: 'faCalendarDays',
  },
  {
    id: 'tool-late-fee',
    group: 'Compliance',
    title: 'ROC Late Fee Calculator',
    subtitle: 'Estimate ₹100/day additional fees on delayed annual filings',
    keywords: 'late fee penalty additional fee calculator aoc-4 mgt-7 form 8 form 11',
    to: '/compliance-tools#late-fee',
    icon: 'faCalculator',
  },
  {
    id: 'tool-book',
    group: 'Compliance',
    title: 'Book a Consultation',
    subtitle: 'Schedule an Office Visit, Phone Call, or Video Consultation',
    keywords: 'book appointment schedule consultation call meeting office video',
    to: '/compliance-tools#book',
    icon: 'faCalendarCheck',
  },
  {
    id: 'page-home',
    group: 'Pages',
    title: 'Home',
    subtitle: 'Leena Ambwani & Associates — Practicing Company Secretaries',
    keywords: 'home overview firm vision mission clientele',
    to: '/',
    icon: 'faBuilding',
  },
  {
    id: 'page-about',
    group: 'Pages',
    title: 'About Us',
    subtitle: 'Firm background, CS Leena Ambwani, ICSI registration & vision',
    keywords: 'about founder leena ambwani icsi ahmedabad mission quality promise',
    to: '/about-us',
    icon: 'faUserTie',
  },
  {
    id: 'page-services',
    group: 'Pages',
    title: 'All Practice Services',
    subtitle: 'Full directory of Corporate Law, CS, FEMA, SEBI & Trademark services',
    keywords: 'services directory practice areas corporate law secretarial',
    to: '/services',
    icon: 'faBriefcase',
  },
  {
    id: 'page-blog',
    group: 'Pages',
    title: 'Blog & Regulatory Updates',
    subtitle: 'Articles on RBI, SEBI, Companies Act, and tax updates',
    keywords: 'blog news articles updates rbi sebi companies act tax',
    to: '/blog',
    icon: 'faNewspaper',
  },
  {
    id: 'page-contact',
    group: 'Pages',
    title: 'Contact Us & Office Location',
    subtitle: 'Bopal, Ahmedabad office address, phones, email & enquiry form',
    keywords: 'contact address phone email office bopal ahmedabad enquiry',
    to: '/contact-us',
    icon: 'faEnvelope',
  },
];

export function searchSite({ query, services = [], posts = [] }) {
  const tokens = tokenizeQuery(query);
  const phrase = String(query || '').toLowerCase().trim();
  if (!tokens.length) return [];

  const entries = [];

  for (const s of services) {
    const items = Array.isArray(s.items) ? s.items : [];
    const keywords = Array.isArray(s.keywords) ? s.keywords.join(' ') : '';
    const snippet = findBestSnippet(items, query);
    entries.push({
      id: `svc-${s.slug}`,
      group: 'Services',
      title: s.title,
      subtitle: snippet || `${items.length} services listed`,
      keywords: `${keywords} ${s.intro || ''} ${items.join(' ')}`,
      to: `/services/${s.slug}`,
      icon: s.icon || 'faBriefcase',
    });
  }

  for (const p of posts) {
    const excerpt = excerptOf(p);
    entries.push({
      id: `post-${p.slug}`,
      group: 'Blog',
      title: p.title,
      subtitle: `${p.category} · ${formatDate(p.date)}${excerpt ? ` — ${excerpt}` : ''}`,
      keywords: `${p.category} ${excerpt}`,
      to: `/blog/${p.slug}`,
      icon: 'faNewspaper',
    });
  }

  for (const d of deadlines) {
    entries.push({
      id: `dl-${d.id}`,
      group: 'Compliance',
      title: `${d.form} — ${d.title}`,
      subtitle: d.rule,
      keywords: `${d.entity} ${d.form} ${d.title} ${d.rule} deadline due date roc`,
      to: '/compliance-tools#calendar',
      icon: 'faCalendarDays',
    });
  }

  entries.push(...STATIC_ENTRIES);

  return entries
    .map((entry) => {
      const combined = `${entry.title} ${entry.subtitle} ${entry.keywords}`;
      if (!allTokensMatch(combined, tokens)) return null;

      const score =
        scoreField(entry.title, tokens, phrase, 24) +
        scoreField(entry.subtitle, tokens, phrase, 10) +
        scoreField(entry.keywords, tokens, phrase, 6);

      return { ...entry, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 24);
}
