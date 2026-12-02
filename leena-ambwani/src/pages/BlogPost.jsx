import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ico } from '../components/icons';
import { faArrowLeft, faLink, faEnvelope, faCheck } from '../components/icons';
import { faLinkedinIn, faXTwitter } from '../components/icons';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import CtaBand from '../components/CtaBand';
import { AgHead, Rows } from '../components/Ag';
import NotFound from './NotFound';
import { formatDate } from '../data/posts';
import { categoryImages, img } from '../data/images';
import { useContent } from '../context/ContentContext';

const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Renders the post blocks exactly as the live site does (paragraphs, line breaks, inline links, tables, source line).
function Block({ b }) {
  if (typeof b === 'string') return <p>{b}</p>;
  if (b.lines) {
    return (
      <p>
        {b.lines.map((l, i) => (
          <span key={i}>{i > 0 && <br />}{l}</span>
        ))}
      </p>
    );
  }
  if (b.parts) {
    return (
      <p>
        {b.parts.map((x, i) =>
          typeof x === 'string' ? <span key={i}>{x}</span> : <a key={i} href={x.href} target="_blank" rel="noreferrer">{x.text}</a>,
        )}
      </p>
    );
  }
  if (b.source) {
    return (
      <p className="article__source">
        <strong>Source:</strong>
        {b.inline ? ' ' : <br />}
        <a href={b.source} target="_blank" rel="noreferrer">{b.source}</a>
      </p>
    );
  }
  if (b.table) {
    return (
      <div className="table-wrap">
        <table>
          <thead><tr>{b.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{b.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={b.table.head[j]}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
  return null;
}

export default function BlogPost() {
  const { slug } = useParams();
  const { components, posts } = useContent();
  const site = components.siteSettings;
  const post = posts.find((p) => p.slug === slug);
  const [activeId, setActiveId] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (post) document.title = `${post.title} | Leena Ambwani & Associates`;
  }, [post]);

  const headings = useMemo(() => (post ? post.body.filter((b) => b && b.heading).map((b) => ({ id: slugify(b.heading), label: b.heading })) : []), [post]);

  // Highlight the contents entry for the section being read.
  useEffect(() => {
    if (headings.length < 2) return undefined;
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveId(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [headings]);

  if (!post) return <NotFound />;
  const more = posts.filter((p) => p.slug !== slug).slice(0, 3);
  const url = typeof window !== 'undefined' ? window.location.href : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  };
  const jump = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el && window.__lenis) window.__lenis.scrollTo(el, { offset: -110 });
    else el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <PageHero
        title={post.title}
        label={post.category}
        crumbs={[{ to: '/blog', label: 'Blog' }, { label: post.category }]}
        media={post.imageSlot || (categoryImages[post.category] || img.bookcase).src}
        mediaAlt={(categoryImages[post.category] || img.bookcase).alt}
      />

      <section className="ag-section">
        <div className="container ag-article">
          <div className="ag-article__meta">
            <span className="ag-voice__avatar">LA</span>
            <div className="ag-article__author">
              <strong>{site.founder}</strong>
            </div>
            <span className="ag-article__dot">{formatDate(post.date)}</span>
            <div className="ag-share">
              <button type="button" onClick={copy} aria-label="Copy link">
                <Ico icon={copied ? faCheck : faLink} />
              </button>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" aria-label="Share on LinkedIn">
                <Ico icon={faLinkedinIn} />
              </a>
              <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noreferrer" aria-label="Share on X">
                <Ico icon={faXTwitter} />
              </a>
              <a href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(url)}`} aria-label="Share by email">
                <Ico icon={faEnvelope} />
              </a>
            </div>
          </div>

          <div className={`ag-article__grid ${headings.length >= 2 ? 'has-toc' : ''}`}>
            {headings.length >= 2 && (
              <nav className="ag-toc" aria-label="Contents">
                <h4>Contents</h4>
                <ul>
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} onClick={jump(h.id)} className={activeId === h.id ? 'is-active' : ''}>{h.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <Reveal as="article" className="article">
              <div className="article__body">
                {post.body.map((b, i) => <Block key={i} b={b} />)}
              </div>
              <Link to="/blog" className="ag-arrow ag-article__back">
                <Ico icon={faArrowLeft} /> Back to all notes
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="ag-section ag-paper">
        <div className="container">
          <AgHead num="03" label="More notes" link={{ to: '/blog', label: 'All notes' }} />
          <Rows variant="journal" items={more.map((p) => ({ to: `/blog/${p.slug}`, num: formatDate(p.date), title: p.title, meta: [p.category] }))} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
