import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Ico } from '../components/icons';
import { faLandmark, faChartLine, faScaleBalanced, faBuildingColumns, faNewspaper, faReceipt } from '../components/icons';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import CtaBand from '../components/CtaBand';
import { ArrowLink, Rows, RiseLine } from '../components/Ag';
import { formatDate, excerptOf } from '../data/posts';
import { img } from '../data/images';
import { useContent } from '../context/ContentContext';

const catIcon = { RBI: faLandmark, SEBI: faChartLine, 'Current Affairs': faScaleBalanced, 'Companies Act,2013': faBuildingColumns, 'Indirect Tax': faReceipt };

export default function Blog() {
  const [cat, setCat] = useState('All');
  const { components, posts } = useContent();
  const hero = components.pageHeroes.blog;
  const categories = [...new Set(posts.map((p) => p.category))];
  const featured = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];
  const list = cat === 'All' ? posts : posts.filter((p) => p.category === cat);
  const words = featured.title.split(' ');
  const accent = words.slice(-2).join(' ');
  const lead = words.slice(0, -2).join(' ');

  return (
    <>
      <PageHero
        title={hero.title}
        label={hero.label}
        crumbs={[{ label: 'Blog' }]}
      />

      {/* Featured story */}
      <section className="ag-section">
        <div className="container">
          <span className="ag-label ag-feature__label"><i>(01)</i> Latest post</span>
          <div className="ag-feature">
            <Reveal className="ag-feature__art" from="none">
              <Link to={`/blog/${featured.slug}`} className="ag-tool__art ag-tool__art--photo" aria-label={featured.title}>
                <img src={featured.imageSlot || hero.featuredImage || img.bookcase.sm} alt={hero.featuredImageAlt || img.bookcase.alt} loading="lazy" />
                <span className="ag-tool__shade" aria-hidden="true" />
                <span className="ag-tool__badge"><Ico icon={catIcon[featured.category] || faNewspaper} /></span>
                <span className="ag-tool__chip"><i /> {featured.category}</span>
              </Link>
            </Reveal>
            <Reveal className="ag-feature__body" from="up">
              <span className="ag-feature__meta">{featured.category} · {formatDate(featured.date)}</span>
              <h2 className="ag-h2"><Link to={`/blog/${featured.slug}`}>{lead} <em className="key">{accent}</em></Link></h2>
              <p className="ag-lead ag-lead--dark ag-clamp">{excerptOf(featured)}</p>
              <ArrowLink to={`/blog/${featured.slug}`}>Read More</ArrowLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* All notes */}
      <section className="ag-section ag-paper">
        <div className="container">
          <div className="ag-journal__head">
            <h2 className="ag-giant"><RiseLine>Posts</RiseLine></h2>
            <span className="ag-work__meta">({String(posts.length).padStart(2, '0')})</span>
            <div className="filter-bar filter-bar--left ag-filters" role="tablist" aria-label="Filter by category">
              {['All', ...categories].map((c) => (
                <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'is-active' : ''} onClick={() => setCat(c)}>
                  {cat === c && <motion.span layoutId="blog-pill" className="filter-bar__pill" />}
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </div>
          <Rows
            key={cat}
            variant="journal"
            items={list.map((p) => ({ to: `/blog/${p.slug}`, num: formatDate(p.date), title: p.title, meta: [p.category] }))}
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
