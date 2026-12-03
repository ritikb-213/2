import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Header from './components/Header';
import Preloader from './components/Preloader';
import Footer from './components/Footer';
import Assistant from './components/Assistant';
import ThemeSwitch from './components/ThemeSwitch';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { ContentProvider } from './context/ContentContext';
import Home from './pages/Home';

const AdminBar = lazy(() => import('./components/AdminBar'));
const InlineEditModal = lazy(() => import('./components/InlineEditModal'));
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Contact = lazy(() => import('./pages/Contact'));
const Tools = lazy(() => import('./pages/Tools'));
const Admin = lazy(() => import('./pages/Admin'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const NotFound = lazy(() => import('./pages/NotFound'));

const titles = {
  '/': 'CS Leena Ambwani | Company Secretary in Ahmedabad',
  '/about-us': 'About Us | Leena Ambwani & Associates',
  '/services': 'Services | Leena Ambwani & Associates',
  '/blog': 'Blog | Leena Ambwani & Associates',
  '/contact-us': 'Contact Us | Leena Ambwani & Associates',
  '/compliance-tools': 'Compliance Calendar & Tools | Leena Ambwani & Associates',
};

function Page({ children }) {
  return (
    <motion.main
      id="main"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>{children}</Suspense>
    </motion.main>
  );
}

// Elements that get a cursor-following light (CSS reads --mx / --my).
const SPOT = '.service-card, .post-card, .promise-card, .mission-card, .area-card, .contact-card, .deadline, .side-card, .pager__item, .scope-list li, .calc__inputs, .contact-form-wrap, .stat, .link-list a, .quote-band__inner, .booking';

/** Inertial smooth scrolling (as on the reference site); skipped for reduced-motion users. */
function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    let raf;
    const loop = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);
}

function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined;
    let raf = 0;
    let last = null;
    const update = () => {
      raf = 0;
      const el = last?.target?.closest?.(SPOT);
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${last.clientX - r.left}px`);
      el.style.setProperty('--my', `${last.clientY - r.top}px`);
    };
    const onMove = (e) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(update);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
}

function ConditionalAdminShell() {
  const { user, editingKey } = useAuth();
  if (!user) return null;
  return (
    <Suspense fallback={null}>
      <AdminBar />
      {editingKey && <InlineEditModal />}
    </Suspense>
  );
}

export default function App() {
  const location = useLocation();
  useSpotlight();
  useSmoothScroll();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    if (titles[location.pathname]) document.title = titles[location.pathname];
    if (!location.hash) {
      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    // Deep links such as /compliance-tools#book: wait for the (lazy) page to render, then scroll.
    let tries = 0;
    const id = setInterval(() => {
      const el = document.getElementById(location.hash.slice(1));
      if (el || ++tries > 30) {
        clearInterval(id);
        if (el && window.__lenis) window.__lenis.scrollTo(el, { offset: -90 });
        else el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
    return () => clearInterval(id);
  }, [location.pathname, location.hash]);

  return (
    <AuthProvider>
      <ContentProvider>
        <MotionConfig reducedMotion="user">
          <ConditionalAdminShell />
          <Preloader />
          <a href="#main" className="skip-link">Skip to content</a>
          <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
          <Header />
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Page><Home /></Page>} />
              <Route path="/about-us" element={<Page><About /></Page>} />
              <Route path="/services" element={<Page><Services /></Page>} />
              <Route path="/services/:slug" element={<Page><ServiceDetail /></Page>} />
              <Route path="/blog" element={<Page><Blog /></Page>} />
              <Route path="/blog/:slug" element={<Page><BlogPost /></Page>} />
              <Route path="/compliance-tools" element={<Page><Tools /></Page>} />
              <Route path="/contact-us" element={<Page><Contact /></Page>} />
              <Route path="/laa-login" element={<Page><AdminLogin /></Page>} />
              <Route path="/admin" element={<Page><Admin /></Page>} />
              <Route path="*" element={<Page><NotFound /></Page>} />
            </Routes>
          </AnimatePresence>
          <Footer />
          <ThemeSwitch />
          <Assistant />
        </MotionConfig>
      </ContentProvider>
    </AuthProvider>
  );
}
