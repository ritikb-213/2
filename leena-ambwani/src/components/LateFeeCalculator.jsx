import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion } from 'framer-motion';
import { Ico } from './icons';
import { faCalculator, faCircleCheck, faTriangleExclamation, faArrowRight } from './icons';
import { deadlines, lastDue, lateFee, inr, formatDue, LATE_FEE_PER_DAY } from '../data/compliance';

const forms = deadlines.filter((d) => d.fee);
const pad = (n) => String(n).padStart(2, '0');
const toInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromInput = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const entityLabel = { all: 'DIN holders', llp: 'LLP', company: 'Company' };

function AnimatedAmount({ value }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const c = animate(shown, value, { duration: 0.8, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span aria-live="polite">{inr(shown)}</span>;
}

/** ROC additional-fee estimator for forms with a fixed late-fee rule. */
export default function LateFeeCalculator() {
  const today = useMemo(() => new Date(), []);
  const [formId, setFormId] = useState('aoc-4');
  const rule = forms.find((f) => f.id === formId);
  const [due, setDue] = useState(() => toInput(lastDue(rule, today)));
  const [filed, setFiled] = useState(() => toInput(today));

  const pick = (id) => {
    setFormId(id);
    setDue(toInput(lastDue(forms.find((f) => f.id === id), today)));
  };

  const valid = Boolean(due && filed);
  const { days, fee } = valid ? lateFee(rule, fromInput(due), fromInput(filed)) : { days: 0, fee: 0 };

  return (
    <div className="calc">
      <div className="calc__inputs">
        <span className="calc__label" id="calc-form-label">1. Choose the form</span>
        <div className="calc__forms" role="radiogroup" aria-labelledby="calc-form-label">
          {forms.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={f.id === formId}
              className={f.id === formId ? 'is-active' : ''}
              onClick={() => pick(f.id)}
            >
              <strong>{f.form}</strong>
              <small>{entityLabel[f.entity]}</small>
            </button>
          ))}
        </div>
        <span className="calc__label">2. Check the dates</span>
        <div className="calc__dates">
          <label>
            <small>Due date</small>
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </label>
          <label>
            <small>Filing date</small>
            <input type="date" value={filed} onChange={(e) => setFiled(e.target.value)} />
          </label>
        </div>
        <p className="calc__rule">
          {rule.fee === 'flat'
            ? `${rule.form}: a flat fee of ${inr(rule.flatFee)} applies once the due date is missed.`
            : `${rule.form}: additional fee of ${inr(LATE_FEE_PER_DAY)} for every day of delay, over and above the normal filing fee.`}
        </p>
      </div>

      <motion.div className={`calc__result ${fee ? 'is-late' : 'is-ok'}`} layout>
        <Ico icon={faCalculator} className="calc__bg" aria-hidden="true" />
        <span className="calc__label calc__label--light">Estimated additional fee</span>
        <div className="calc__amount"><AnimatedAmount value={fee} /></div>
        <div className="calc__meta">
          {!valid ? (
            'Enter both dates to calculate.'
          ) : fee ? (
            <><Ico icon={faTriangleExclamation} /> {days} day{days === 1 ? '' : 's'} after the {formatDue(fromInput(due))} due date</>
          ) : (
            <><Ico icon={faCircleCheck} /> On time — no additional fee</>
          )}
        </div>
        <Link to="/contact-us" className="btn btn--light btn--sm">
          Get it filed with us <Ico icon={faArrowRight} />
        </Link>
        <small className="calc__disclaimer">
          Indicative only. Excludes the normal filing fee (which depends on share capital or contribution) and any MCA
          condonation or waiver scheme in force.
        </small>
      </motion.div>
    </div>
  );
}
