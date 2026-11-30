import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendar, faUserPen, faFolderOpen, faArrowLeft, faArrowUpRightFromSquare, faQuoteLeft, faArrowRight,
} from '@fortawesome/free-solid-svg-icons';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import CtaBand from '../components/CtaBand';
import NotFound from './NotFound';
import { posts, categories, getPost, formatDate } from '../data/posts';

function Block({ b }) {
  if (typeof b === 'string') return <p>{b}</p>;
  if (b.heading) return <h3>{b.heading}</h3>;
  if (b.quote)
    return (
      <blockquote className="article-quote">
        <FontAwesomeIcon icon={faQuoteLeft} />
        <p>{b.quote}</p>
        {b.cite && <cite>— {b.cite}</cite>}
      </blockquote>
    );
  if (b.list) return <ol type={b.alpha ? 'a' : '1'}>{b.list.map((li) => <li key={li}>{li}</li>)}</ol>;
  if (b.table)
    return (
      <div className="table-wrap">
        <table>
          <thead><tr>{b.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{b.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={b.table.head[j]}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  return null;
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = getPost(slug);

  useEffect(() => {
    if (post) document.title = `${post.title} | Leena Ambwani & Associates`;
  }, [post]);

  if (!post) return <NotFound />;
  const recent = posts.filter((p) => p.slug !== slug).slice(0, 4);

  return (
    <>
      <PageHero title={post.title} crumbs={[{ to: '/blog', label: 'Blog' }, { label: post.category }]} />
      <section className="section">
        <div className="container detail-layout">
          <Reveal as="article" className="article">
            <div className="article__meta">
              <span className="chip"><FontAwesomeIcon icon={faFolderOpen} /> {post.category}</span>
              <span><FontAwesomeIcon icon={faUserPen} /> CS Leena Ambwani</span>
              <span><FontAwesomeIcon icon={faCalendar} /> {formatDate(post.date)}</span>
            </div>
            <div className="article__body">
              {post.body.map((b, i) => <Block key={i} b={b} />)}
            </div>
            {post.source && (
              <a className="article__source" href={post.source} target="_blank" rel="noreferrer">
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} /> View official source
              </a>
            )}
            <Link to="/blog" className="link-arrow article__back">
              <FontAwesomeIcon icon={faArrowLeft} /> Back to all posts
            </Link>
          </Reveal>

          <aside className="detail-side">
            <Reveal className="side-card" from="left">
              <h3>Recent Posts</h3>
              <ul className="recent-list">
                {recent.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/blog/${p.slug}`}>
                      <strong>{p.title}</strong>
                      <span><FontAwesomeIcon icon={faCalendar} /> {formatDate(p.date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="side-card" from="left" delay={0.1}>
              <h3>Categories</h3>
              <div className="tag-cloud">
                {categories.map((c) => (
                  <span key={c} className="chip">{c}</span>
                ))}
              </div>
            </Reveal>
            <Reveal className="side-card side-card--contact" from="left" delay={0.15}>
              <h3>Have a question on this?</h3>
              <p>Our Company Secretaries can advise on how this update affects your business.</p>
              <Link to="/contact-us" className="btn btn--light btn--sm">Contact Us <FontAwesomeIcon icon={faArrowRight} /></Link>
            </Reveal>
          </aside>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
