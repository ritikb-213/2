import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  about,
  clientTypes,
  founderQuote,
  mission,
  nav,
  practiceAreas,
  promises,
  site,
  vision,
} from '../data/site';
import { services as defaultServices } from '../data/services';
import { posts as defaultPosts } from '../data/posts';
import { img as defaultImages } from '../data/images';
import { cmsApi } from '../lib/cmsApi';

const defaultComponents = {
  siteSettings: { ...site },
  navigation: {
    links: nav,
    ctaLabel: 'Book Consultation',
    ctaTo: '/compliance-tools#book',
    megaFeature: {
      tag: 'Free tools',
      title: 'Compliance calendar',
      description: 'Live ROC due dates, a late-fee calculator and online booking.',
      ctaLabel: 'Open tools',
      to: '/compliance-tools',
      image: defaultImages.justiceAlt.sm,
    },
  },
  hero: {
    kicker: site.tagline,
    line1: 'Welcome to',
    line2: 'Leena Ambwani',
    line3: '& Associates',
    lead: vision,
    primaryCtaLabel: 'Book a Consultation',
    primaryCtaTo: '/compliance-tools#book',
    secondaryCtaLabel: 'Explore Services',
    secondaryCtaTo: '/services',
    capsuleImage: defaultImages.gavelDark.sm,
    capsuleAlt: defaultImages.gavelDark.alt,
  },
  showcase: {
    image: defaultImages.courtroom.src,
    imageAlt: defaultImages.courtroom.alt,
    badgeLabel: 'Book a consultation',
    badgeRing: 'BOOK A CONSULTATION • ICSI REGISTERED • ',
    badgeTo: '/compliance-tools#book',
    headingFirst: 'Inception',
    headingAccent: 'to dissolution',
  },
  manifesto: {
    kicker: 'Our vision',
    text: vision,
    linkLabel: 'About the firm',
    linkTo: '/about-us',
  },
  about: {
    ...about,
    homeSectionLabel: 'About the firm',
    homeHeading: 'About *Leena Ambwani & Associates*',
    homeCtaLabel: 'Read More',
    homeCtaTo: '/about-us',
    homeImage: defaultImages.justice.sm,
    homeImageAlt: defaultImages.justice.alt,
    badgeTitle: 'ICSI',
    badgeText: 'Registered with the Institute of Company Secretaries of India',
    aboutHeroImage: defaultImages.boardroom.src,
    aboutHeroImageAlt: defaultImages.boardroom.alt,
    aboutLibraryImage: defaultImages.library.sm,
    aboutLibraryImageAlt: defaultImages.library.alt,
  },
  mission: {
    headingFirst: 'Our',
    headingAccent: 'Mission',
    items: mission,
  },
  promises: {
    label: 'Our Quality Promise to Our Clientele',
    description:
      'Our core commitments to quality, statutory excellence, and complete client satisfaction in every corporate legal matter.',
    linkLabel: 'About our firm',
    linkTo: '/about-us',
    items: promises,
  },
  practiceAreas: {
    headingFirst: 'Fields of',
    headingAccent: 'law',
    intro: about.practiceIntro,
    items: practiceAreas,
  },
  founderVoice: {
    label: 'In her words',
    locationBadge: 'Bopal · Ahmedabad',
    quote: founderQuote,
    highlightPhrase: 'We prioritize, plan and then execute.',
    author: site.founder,
    role: `Founder · ${site.name}`,
    avatarInitials: 'LA',
  },
  clientTypes: {
    label: 'Who we serve',
    intro: about.clients,
    items: clientTypes,
  },
  toolsOverview: {
    headingFirst: 'Smart',
    headingAccent: 'tools',
    meta: '(04) — free for every visitor',
    circleLabel: 'All tools',
    circleTo: '/compliance-tools',
    cards: [
      {
        to: '/compliance-tools#calendar',
        title: 'Compliance Calendar',
        tag: 'Live · updates daily',
        icon: 'faCalendarDays',
        note: 'upcoming ROC filings',
        image: defaultImages.drafting.sm,
        imageAlt: defaultImages.drafting.alt,
      },
      {
        to: '/compliance-tools#late-fee',
        title: 'Late Fee Calculator',
        tag: 'ROC additional fees',
        icon: 'faCalculator',
        metric: '₹100',
        unit: '/day',
        note: 'on most annual forms',
        image: defaultImages.papers.sm,
        imageAlt: defaultImages.papers.alt,
      },
      {
        to: '/compliance-tools#book',
        title: 'Book a Consultation',
        tag: 'Office, phone or video',
        icon: 'faCalendarCheck',
        metric: '3',
        unit: 'steps',
        note: 'topic, slot, details',
        image: defaultImages.signing.sm,
        imageAlt: defaultImages.signing.alt,
      },
      {
        to: '/contact-us',
        title: 'Ask the Assistant',
        tag: 'Instant answers',
        icon: 'faComments',
        unit: 'areas',
        note: 'it can guide you through',
        image: defaultImages.discuss.sm,
        imageAlt: defaultImages.discuss.alt,
      },
    ],
  },
  ctaBand: {
    displayTop: "Let's",
    displayBottom: 'talk.',
    title: 'Contact Us',
    text: site.address.join(' '),
    primaryLabel: 'Contact Us',
    primaryTo: '/contact-us',
    badgeTo: '/contact-us',
    badgeLabel: 'Contact Us',
  },
  footer: {
    description: 'provides a diverse assortment of services to businesses from inception to dissolution.',
    ctaLabel: 'Book a consultation',
    ctaTo: '/compliance-tools#book',
    wordmark: 'LEENA AMBWANI',
  },
  pageHeroes: {
    about: {
      title: 'About *us*',
      label: 'About',
      text: about.heading,
      image: defaultImages.boardroom.src,
      imageAlt: defaultImages.boardroom.alt,
    },
    services: {
      title: '*Services*',
      label: 'Services',
      text: about.servicesIntro,
    },
    blog: {
      title: '*Blog*',
      label: 'Posts',
      featuredImage: defaultImages.bookcase.sm,
      featuredImageAlt: defaultImages.bookcase.alt,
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
  contactPage: {
    formHeading: 'Contact *Us*',
    sidebarLabel: 'Contact Us',
    officeHeadingFirst: 'Our',
    officeHeadingAccent: 'Location',
    officeCardTitle: 'Location',
    officeImage: defaultImages.conference.src,
    officeImageAlt: defaultImages.conference.alt,
  },
  assistant: {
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
  images: defaultImages,
};

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [state, setState] = useState({
    components: defaultComponents,
    services: defaultServices,
    posts: defaultPosts,
    connected: false,
  });

  const refreshContent = useCallback(async () => {
    try {
      const data = await cmsApi.getPublicContent();
      setState({
        components: { ...defaultComponents, ...(data.components || {}) },
        services: data.services?.length ? data.services : defaultServices,
        posts: data.posts?.length ? data.posts : defaultPosts,
        connected: true,
      });
    } catch {
      // Static fallback stays active if the CMS backend is not running.
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const value = useMemo(
    () => ({
      ...state,
      refreshContent,
    }),
    [state, refreshContent],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    return {
      components: defaultComponents,
      services: defaultServices,
      posts: defaultPosts,
      connected: false,
      refreshContent: async () => {},
    };
  }
  return ctx;
}
