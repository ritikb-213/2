import bcrypt from 'bcryptjs';
import { db } from './database.js';
import { env } from '../config/env.js';
import {
  site,
  nav,
  vision,
  founderQuote,
  promises,
  mission,
  about,
  practiceAreas,
  clientTypes,
} from '../../../src/data/site.js';
import { services } from '../../../src/data/services.js';
import { posts } from '../../../src/data/posts.js';
import { img } from '../../../src/data/images.js';

export function buildDefaultComponents() {
  return [
    {
      key: 'siteSettings',
      label: 'Site Settings & Contact Info',
      category: 'Global',
      description: 'Firm name, founder, tagline, email, phone numbers, office address, and social links.',
      data: {
        ...site,
        seoTitleSuffix: 'Leena Ambwani & Associates',
        seoDescription:
          'Leena Ambwani & Associates — Practicing Company Secretaries in Ahmedabad, registered with ICSI. Company registration, ROC compliance, XBRL, FEMA, SEBI, trademark and corporate law advisory.',
      },
    },
    {
      key: 'navigation',
      label: 'Header & Mega Menu',
      category: 'Global',
      description: 'Primary navigation links, CTA button, and Services mega-menu promo card.',
      data: {
        links: nav,
        ctaLabel: 'Book Consultation',
        ctaTo: '/compliance-tools#book',
        megaFeature: {
          tag: 'Free tools',
          title: 'Compliance calendar',
          description: 'Live ROC due dates, a late-fee calculator and online booking.',
          ctaLabel: 'Open tools',
          to: '/compliance-tools',
          image: img.justiceAlt.sm,
        },
      },
    },
    {
      key: 'hero',
      label: 'Home Hero Banner',
      category: 'Home',
      description: 'Main landing hero title, kicker, lead paragraph, action buttons, and capsule image.',
      data: {
        kicker: site.tagline,
        line1: 'Welcome to',
        line2: 'Leena Ambwani',
        line3: '& Associates',
        lead: vision,
        primaryCtaLabel: 'Book a Consultation',
        primaryCtaTo: '/compliance-tools#book',
        secondaryCtaLabel: 'Explore Services',
        secondaryCtaTo: '/services',
        capsuleImage: img.gavelDark.sm,
        capsuleAlt: img.gavelDark.alt,
      },
    },
    {
      key: 'showcase',
      label: 'Home Showcase Reel',
      category: 'Home',
      description: 'Full-width visual showcase banner with rotating badge and caption.',
      data: {
        image: img.courtroom.src,
        imageAlt: img.courtroom.alt,
        badgeLabel: 'Book a consultation',
        badgeRing: 'BOOK A CONSULTATION • ICSI REGISTERED • ',
        badgeTo: '/compliance-tools#book',
        headingFirst: 'Inception',
        headingAccent: 'to dissolution',
      },
    },
    {
      key: 'manifesto',
      label: 'Home Vision & Stats',
      category: 'Home',
      description: 'Vision statement block and animated firm counters.',
      data: {
        kicker: 'Our vision',
        text: vision,
        linkLabel: 'About the firm',
        linkTo: '/about-us',
      },
    },
    {
      key: 'about',
      label: 'About Firm Content',
      category: 'Home & About',
      description: 'Firm story paragraphs, ICSI badge, and About page media.',
      data: {
        ...about,
        homeSectionLabel: 'About the firm',
        homeHeading: 'About *Leena Ambwani & Associates*',
        homeCtaLabel: 'Read More',
        homeCtaTo: '/about-us',
        homeImage: img.justice.sm,
        homeImageAlt: img.justice.alt,
        badgeTitle: 'ICSI',
        badgeText: 'Registered with the Institute of Company Secretaries of India',
        aboutHeroImage: img.boardroom.src,
        aboutHeroImageAlt: img.boardroom.alt,
        aboutLibraryImage: img.library.sm,
        aboutLibraryImageAlt: img.library.alt,
      },
    },
    {
      key: 'mission',
      label: 'Our Mission Cards',
      category: 'Shared',
      description: 'Three glass mission cards displayed on About and Home.',
      data: {
        headingFirst: 'Our',
        headingAccent: 'Mission',
        items: mission,
      },
    },
    {
      key: 'promises',
      label: 'Quality Promise Pillars',
      category: 'Home',
      description: 'Quality Promise section heading, description, and 5 pillars.',
      data: {
        label: 'Our Quality Promise to Our Clientele',
        description:
          'Our core commitments to quality, statutory excellence, and complete client satisfaction in every corporate legal matter.',
        linkLabel: 'About our firm',
        linkTo: '/about-us',
        items: promises,
      },
    },
    {
      key: 'practiceAreas',
      label: 'Fields of Law',
      category: 'Home & About',
      description: 'Practice areas heading, intro, and list of legal fields.',
      data: {
        headingFirst: 'Fields of',
        headingAccent: 'law',
        intro: about.practiceIntro,
        items: practiceAreas,
      },
    },
    {
      key: 'founderVoice',
      label: 'Founder Quote Section',
      category: 'Home',
      description: 'Founder quote spotlight on the Home page.',
      data: {
        label: 'In her words',
        locationBadge: 'Bopal · Ahmedabad',
        quote: founderQuote,
        highlightPhrase: 'We prioritize, plan and then execute.',
        author: site.founder,
        role: `Founder · ${site.name}`,
        avatarInitials: 'LA',
      },
    },
    {
      key: 'clientTypes',
      label: 'Clientele & Entity Types',
      category: 'Home & About',
      description: 'Client types served by the firm.',
      data: {
        label: 'Who we serve',
        intro: about.clients,
        items: clientTypes,
      },
    },
    {
      key: 'toolsOverview',
      label: 'Home Smart Tools Grid',
      category: 'Home',
      description: 'Home page Smart Tools section header and 4 tool cards.',
      data: {
        headingFirst: 'Smart',
        headingAccent: 'tools',
        meta: 'Free for every visitor',
        circleLabel: 'All tools',
        circleTo: '/compliance-tools',
        cards: [
          {
            to: '/compliance-tools#calendar',
            title: 'Compliance Calendar',
            tag: 'Live · updates daily',
            icon: 'faCalendarDays',
            note: 'upcoming ROC filings',
            image: img.drafting.sm,
            imageAlt: img.drafting.alt,
          },
          {
            to: '/compliance-tools#late-fee',
            title: 'Late Fee Calculator',
            tag: 'ROC additional fees',
            icon: 'faCalculator',
            metric: '₹100',
            unit: '/day',
            note: 'on most annual forms',
            image: img.papers.sm,
            imageAlt: img.papers.alt,
          },
          {
            to: '/compliance-tools#book',
            title: 'Book a Consultation',
            tag: 'Office, phone or video',
            icon: 'faCalendarCheck',
            metric: '3',
            unit: 'steps',
            note: 'topic, slot, details',
            image: img.signing.sm,
            imageAlt: img.signing.alt,
          },
          {
            to: '/contact-us',
            title: 'Ask the Assistant',
            tag: 'Instant answers',
            icon: 'faComments',
            unit: 'areas',
            note: 'it can guide you through',
            image: img.discuss.sm,
            imageAlt: img.discuss.alt,
          },
        ],
      },
    },
    {
      key: 'ctaBand',
      label: 'Bottom CTA Band',
      category: 'Shared',
      description: 'Shared "Let’s talk" call-to-action banner across pages.',
      data: {
        displayTop: "Let's",
        displayBottom: 'talk.',
        title: 'Contact Us',
        text: site.address.join(' '),
        primaryLabel: 'Contact Us',
        primaryTo: '/contact-us',
        badgeTo: '/contact-us',
        badgeLabel: 'Contact Us',
      },
    },
    {
      key: 'footer',
      label: 'Site Footer',
      category: 'Global',
      description: 'Footer description, CTA button, and wordmark.',
      data: {
        description: 'provides a diverse assortment of services to businesses from inception to dissolution.',
        ctaLabel: 'Book a consultation',
        ctaTo: '/compliance-tools#book',
        wordmark: 'CS LEENA AMBWANI',
      },
    },
    {
      key: 'pageHeroes',
      label: 'Inner Page Hero Banners',
      category: 'Pages',
      description: 'Titles, labels, and descriptions for inner pages (About, Services, Blog, Tools, Contact, 404).',
      data: {
        about: {
          title: 'About *us*',
          label: 'About',
          text: about.heading,
          image: img.boardroom.src,
          imageAlt: img.boardroom.alt,
        },
        services: {
          title: '*Services*',
          label: 'Services',
          text: about.servicesIntro,
        },
        blog: {
          title: '*Blog*',
          label: 'Posts',
          featuredImage: img.bookcase.sm,
          featuredImageAlt: img.bookcase.alt,
        },
        tools: {
          title: 'Compliance *tools*',
          label: 'Free for every visitor',
          text: 'See your upcoming ROC due dates, estimate late filing fees and book a consultation — all in one place.',
        },
        contact: {
          title: 'Contact *Us*',
          label: 'Contact Us',
        },
        notFound: {
          title: 'Page *not found*',
          label: 'Page not found',
          text: 'The page you’re looking for doesn’t exist or has moved.',
        },
      },
    },
    {
      key: 'contactPage',
      label: 'Contact Page & Office Map',
      category: 'Pages',
      description: 'Contact page headings, office photo, and sidebar labels.',
      data: {
        formHeading: 'Contact *Us*',
        sidebarLabel: 'Contact Us',
        officeHeadingFirst: 'Our',
        officeHeadingAccent: 'Location',
        officeCardTitle: 'Location',
        officeImage: img.conference.src,
        officeImageAlt: img.conference.alt,
      },
    },
    {
      key: 'assistant',
      label: 'Assistant Chat Widget',
      category: 'Shared',
      description: 'Floating assistant greeting, system prompt, teaser prompt, and quick-reply buttons.',
      data: {
        title: 'LAA Assistant',
        subtitle: 'Corporate Law, CS & Finance AI',
        greeting: `Hello! I'm the ${site.short} Corporate Law, Company Secretarial (CS), and Finance assistant. Ask about compliance, filings, contracts, or financial metrics—and share your entity type (e.g., Pvt Ltd, LLP, Public) for tailored guidance.`,
        teaserText: 'Need Corporate Law, CS or Finance guidance? Ask me.',
        launcherLabel: 'Ask LAA Assistant',
        systemPrompt: '',
        quickReplies: [
          'Pvt Ltd vs LLP',
          'Annual compliance',
          'Board & AGM steps',
          'Financial ratios & cash flow',
          'Contract risk clauses',
          'Upcoming due dates',
          'Late fee calculator',
          'Trademark help',
          'FEMA / FDI',
          'Book a consultation',
        ],
      },
    },
    {
      key: 'images',
      label: 'Image Slot Overrides',
      category: 'Media',
      description: 'Direct URL overrides for named image keys across the site (e.g., gavelDark, courtroom, justice, boardroom, library, bookcase, conference).',
      data: img,
    },
  ];
}

export async function ensureSeeded() {
  // 1. Seed initial admin user only if users table is empty.
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  let adminId = null;

  if (userCount === 0) {
    const hash = await bcrypt.hash(env.adminPassword, 12);
    const result = db
      .prepare('INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(env.adminEmail, env.adminName, hash, 'admin');
    adminId = Number(result.lastInsertRowid);
  } else {
    const existing = db.prepare('SELECT id FROM users ORDER BY id ASC LIMIT 1').get();
    adminId = existing?.id ?? null;
  }

  // 2. Seed component configs idempotently (insert missing keys without overwriting admin edits).
  const defaults = buildDefaultComponents();
  const insertComponent = db.prepare(`
    INSERT OR IGNORE INTO components (key, label, category, description, data, default_data, updated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of defaults) {
    const json = JSON.stringify(c.data);
    insertComponent.run(c.key, c.label, c.category, c.description, json, json, adminId);
  }

  // Upgrade legacy defaults without overwriting custom admin edits.
  const footerRow = db.prepare('SELECT data, default_data FROM components WHERE key = ?').get('footer');
  if (footerRow) {
    try {
      const parsedData = JSON.parse(footerRow.data);
      const parsedDefault = JSON.parse(footerRow.default_data);
      let changed = false;
      if (parsedData.wordmark === 'LEENA AMBWANI') {
        parsedData.wordmark = 'CS LEENA AMBWANI';
        changed = true;
      }
      if (parsedDefault.wordmark === 'LEENA AMBWANI') {
        parsedDefault.wordmark = 'CS LEENA AMBWANI';
        changed = true;
      }
      if (changed) {
        db.prepare('UPDATE components SET data = ?, default_data = ? WHERE key = ?').run(
          JSON.stringify(parsedData),
          JSON.stringify(parsedDefault),
          'footer',
        );
      }
    } catch {
      // ignore malformed custom JSON
    }
  }

  const toolsRow = db.prepare('SELECT data, default_data FROM components WHERE key = ?').get('toolsOverview');
  if (toolsRow) {
    try {
      const parsedData = JSON.parse(toolsRow.data);
      const parsedDefault = JSON.parse(toolsRow.default_data);
      let changed = false;
      if (parsedData.meta === '(04) — free for every visitor') {
        parsedData.meta = 'Free for every visitor';
        changed = true;
      }
      if (parsedDefault.meta === '(04) — free for every visitor') {
        parsedDefault.meta = 'Free for every visitor';
        changed = true;
      }
      if (changed) {
        db.prepare('UPDATE components SET data = ?, default_data = ? WHERE key = ?').run(
          JSON.stringify(parsedData),
          JSON.stringify(parsedDefault),
          'toolsOverview',
        );
      }
    } catch {
      // ignore malformed custom JSON
    }
  }

  // 3. Seed services if empty.
  const serviceCount = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  if (serviceCount === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (slug, title, icon, intro, note, keywords, items, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    services.forEach((s, index) => {
      insertService.run(
        s.slug,
        s.title,
        s.icon || 'faBriefcase',
        s.intro || '',
        s.note || '',
        JSON.stringify(s.keywords || []),
        JSON.stringify(s.items || []),
        index,
      );
    });
  }

  // 4. Seed blog posts if empty.
  const postCount = db.prepare('SELECT COUNT(*) AS count FROM posts').get().count;
  if (postCount === 0) {
    const insertPost = db.prepare(`
      INSERT INTO posts (slug, title, category, date, body)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const p of posts) {
      insertPost.run(p.slug, p.title, p.category, p.date, JSON.stringify(p.body || []));
    }
  }
}
