import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ico } from './icons';
import { faCalendarDays, faTriangleExclamation, faClock, faCircleInfo } from './icons';
import { schedule, formatDue, inr } from '../data/compliance';

const filters = [
  { key: 'all', label: 'All' },
  { key: 'company', label: 'Companies' },
  { key: 'llp', label: 'LLPs' },
];

const statusLabel = { urgent: 'Due soon', soon: 'Coming up', later: 'Scheduled' };
const entityLabel = { all: 'Directors', llp: 'LLP', company: 'Company' };

/** Live compliance calendar: works out the next statutory due dates from today's date. */
export default function DeadlineTracker({ limit, compact = false }) {
  const [filter, setFilter] = useState('all');
  const today = useMemo(() => new Date(), []);
  const all = useMemo(() => schedule(today), [today]);
  const list = all.filter((d) => filter === 'all' || d.entity === filter || d.entity === 'all');
  const shown = limit ? list.slice(0, limit) : list;
  const overdue = list.filter((d) => d.recent);

  return (
    <div className={`tracker ${compact ? 'tracker--compact' : ''}`}>
      <div className="tracker__head">
        <div className="tracker__today">
          <span className="tracker__live" aria-hidden="true" />
          <Ico icon={faCalendarDays} />
          <span>Live for {formatDue(today)}</span>
        </div>
        <div className="filter-bar filter-bar--left" role="tablist" aria-label="Filter by entity type">
          {filters.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              className={filter === f.key ? 'is-active' : ''}
              onClick={() => setFilter(f.key)}
            >
              {filter === f.key && (
                <motion.span layoutId={compact ? 'tracker-pill-c' : 'tracker-pill'} className="filter-bar__pill" />
              )}
              <span>{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      {!compact && overdue.length > 0 && (
        <div className="tracker__alert" role="note">
          <Ico icon={faTriangleExclamation} />
          <div>
            <strong>Recently passed — if not yet filed, late fees are adding up daily:</strong>
            <ul>
              {overdue.map((d) => (
                <li key={d.id}>
                  <b>{d.form}</b> was due {formatDue(d.recent.prev)} · {d.recent.days} day{d.recent.days === 1 ? '' : 's'} late ·{' '}
                  {inr(d.recent.fee)} additional fee so far
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <ol className="tracker__list">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((d, i) => (
            <motion.li
              key={d.id}
              layout
              className={`deadline deadline--${d.status}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}
              exit={{ opacity: 0, scale: 0.96 }}
            >
              <div className="deadline__date">
                <strong>{d.due.getDate()}</strong>
                <span>{d.due.toLocaleDateString('en-IN', { month: 'short' })}</span>
                <small>{d.due.getFullYear()}</small>
              </div>
              <div className="deadline__body">
                <div className="deadline__top">
                  <span className="deadline__form">{d.form}</span>
                  <span className="deadline__entity">{entityLabel[d.entity]}</span>
                </div>
                <h4>{d.title}</h4>
                <span className="deadline__period">{d.periodLabel}</span>
              </div>
              <div className="deadline__count">
                <div className="deadline__ring" style={{ '--p': Math.max(0.04, 1 - d.daysLeft / 365) }}>
                  <span>{d.daysLeft === 0 ? 'Today' : d.daysLeft}</span>
                </div>
                <div>
                  <small>{d.daysLeft === 0 ? 'due today' : d.daysLeft === 1 ? 'day left' : 'days left'}</small>
                  <em className={`deadline__status deadline__status--${d.status}`}>
                    <Ico icon={faClock} /> {statusLabel[d.status]}
                  </em>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>

      <p className="tracker__note">
        <Ico icon={faCircleInfo} /> Dates assume a financial year ending 31 March and an AGM held on
        30 September. MCA may extend due dates by circular — confirm the dates that apply to your entity with us.
      </p>
    </div>
  );
}
