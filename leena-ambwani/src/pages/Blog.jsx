import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PageHero from '../components/PageHero';
import { PostCard } from '../components/Cards';
import CtaBand from '../components/CtaBand';
import { posts, categories } from '../data/posts';

export default function Blog() {
  const [cat, setCat] = useState('All');
  const list = cat === 'All' ? posts : posts.filter((p) => p.category === cat);

  return (
    <>
      <PageHero
        title="Blog"
        text="Regulatory updates on RBI, SEBI, the Companies Act, indirect tax and landmark rulings — by CS Leena Ambwani."
        crumbs={[{ label: 'Blog' }]}
      />
      <section className="section section--ice">
        <div className="container">
          <div className="filter-bar" role="tablist" aria-label="Filter by category">
            {['All', ...categories].map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={cat === c}
                className={cat === c ? 'is-active' : ''}
                onClick={() => setCat(c)}
              >
                {cat === c && <motion.span layoutId="filter-pill" className="filter-bar__pill" />}
                <span>{c}</span>
              </button>
            ))}
          </div>

          <motion.div className="post-grid" layout>
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.div
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                >
                  <PostCard post={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
