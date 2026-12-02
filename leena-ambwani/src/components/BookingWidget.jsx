import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ico } from './icons';
import {
  faArrowLeft, faArrowRight, faBuilding, faPhone, faVideo, faSun, faCloudSun, faMoon, faCircleCheck,
  faSpinner, faTriangleExclamation, faCalendarCheck, faEllipsis,
} from './icons';
import Icon from './Icon';
import Button from './Button';
import { useContent } from '../context/ContentContext';
import { sendForm, isValidEmail, isValidPhone } from '../lib/web3forms';

const modes = [
  { key: 'Office visit', icon: faBuilding, hint: 'Bopal, Ahmedabad' },
  { key: 'Phone call', icon: faPhone, hint: 'We call you' },
  { key: 'Video call', icon: faVideo, hint: 'Link sent by email' },
];
const windows = [
  { key: 'Morning', icon: faSun },
  { key: 'Afternoon', icon: faCloudSun },
  { key: 'Evening', icon: faMoon },
];
const steps = ['Topic', 'Date & time', 'Your details'];

/** Next `count` days, skipping Sundays. */
function upcomingDays(count = 12) {
  const out = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) out.push(new Date(d));
  }
  return out;
}

const fmt = (d) => d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** Three-step consultation request that is delivered to the firm's inbox through Web3Forms. */
export default function BookingWidget() {
  const { components, services } = useContent();
  const site = components.siteSettings;
  const days = useMemo(() => upcomingDays(), []);
  const rootRef = useRef(null);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [b, setB] = useState({ topic: '', mode: 'Office visit', date: null, window: '', name: '', email: '', phone: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [botcheck, setBotcheck] = useState(false);

  const set = (k, v) => {
    setB((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const canNext = [b.topic, b.date && b.window, true][step];
  const go = (n) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    const el = rootRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Picking a topic moves straight on to the date step.
  const chooseTopic = (t) => {
    set('topic', t);
    setTimeout(() => go(1), 280);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const er = {};
    if (!b.name.trim()) er.name = 'Please enter your name.';
    if (!isValidEmail(b.email)) er.email = 'Please enter a valid email address.';
    if (!isValidPhone(b.phone)) er.phone = 'Please enter a valid phone number.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setStatus('sending');
    try {
      await sendForm({
        subject: `Consultation request – ${b.date.toLocaleDateString('en-IN')} ${b.window} – ${b.name}`,
        replyto: b.email,
        name: b.name,
        email: b.email,
        phone: b.phone,
        topic: b.topic,
        mode: b.mode,
        preferred_date: fmt(b.date),
        preferred_time: b.window,
        message: b.notes || '—',
        botcheck,
      });
      setStatus('sent');
    } catch (err) {
      console.error('Booking failed:', err);
      setStatus('error');
    }
  };

  const reset = () => {
    setB({ topic: '', mode: 'Office visit', date: null, window: '', name: '', email: '', phone: '', notes: '' });
    setStatus('idle');
    go(0);
  };

  if (status === 'sent') {
    return (
      <motion.div className="booking booking--done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} role="status">
        <motion.span className="booking__tick" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}>
          <Ico icon={faCircleCheck} />
        </motion.span>
        <h3>Request received</h3>
        <p>
          We’ll confirm your <b>{b.mode.toLowerCase()}</b> for <b>{fmt(b.date)}</b> ({b.window.toLowerCase()}) by phone or
          email. For anything urgent, call {site.phones[0].label}.
        </p>
        <Button variant="outline" size="sm" onClick={reset}>Book another</Button>
      </motion.div>
    );
  }

  return (
    <div className="booking" ref={rootRef}>
      <ol className="booking__steps" aria-label="Booking progress">
        {steps.map((s, i) => (
          <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
            <span>{i < step ? <Ico icon={faCircleCheck} /> : i + 1}</span>
            {s}
          </li>
        ))}
        <motion.i className="booking__bar" animate={{ scaleX: step / (steps.length - 1) }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
      </ol>

      <form onSubmit={submit} noValidate className="booking__form">
        <input type="checkbox" name="botcheck" className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" checked={botcheck} onChange={(e) => setBotcheck(e.target.checked)} />
        <div className="booking__stage">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && (
                <fieldset>
                  <legend>What would you like to discuss?</legend>
                  <div className="booking__topics">
                    {services.slice(0, 11).map((s) => (
                      <button type="button" key={s.slug} className={b.topic === s.title ? 'is-active' : ''} aria-pressed={b.topic === s.title} onClick={() => chooseTopic(s.title)}>
                        <Icon name={s.icon} />
                        <span>{s.title}</span>
                      </button>
                    ))}
                    <button type="button" className={b.topic === 'Something else' ? 'is-active' : ''} aria-pressed={b.topic === 'Something else'} onClick={() => chooseTopic('Something else')}>
                      <Ico icon={faEllipsis} />
                      <span>Something else</span>
                    </button>
                  </div>
                </fieldset>
              )}

              {step === 1 && (
                <fieldset>
                  <legend>How and when would suit you?</legend>
                  <div className="booking__modes">
                    {modes.map((m) => (
                      <button type="button" key={m.key} className={b.mode === m.key ? 'is-active' : ''} aria-pressed={b.mode === m.key} onClick={() => set('mode', m.key)}>
                        <Ico icon={m.icon} />
                        <strong>{m.key}</strong>
                        <small>{m.hint}</small>
                      </button>
                    ))}
                  </div>
                  <span className="booking__sub">Preferred date</span>
                  <div className="booking__days">
                    {days.map((d) => {
                      const active = b.date && d.getTime() === b.date.getTime();
                      return (
                        <button type="button" key={d.getTime()} className={active ? 'is-active' : ''} aria-pressed={!!active} aria-label={fmt(d)} onClick={() => set('date', d)}>
                          <small>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</small>
                          <strong>{d.getDate()}</strong>
                          <small>{d.toLocaleDateString('en-IN', { month: 'short' })}</small>
                        </button>
                      );
                    })}
                  </div>
                  <span className="booking__sub">Preferred time</span>
                  <div className="booking__windows">
                    {windows.map((w) => (
                      <button type="button" key={w.key} className={b.window === w.key ? 'is-active' : ''} aria-pressed={b.window === w.key} onClick={() => set('window', w.key)}>
                        <Ico icon={w.icon} /> {w.key}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset>
                  <legend>Where should we confirm?</legend>
                  <div className="booking__summary">
                    <Ico icon={faCalendarCheck} />
                    <div>
                      <strong>{b.topic}</strong>
                      <span>{b.mode} · {fmt(b.date)} · {b.window}</span>
                    </div>
                    <button type="button" onClick={() => go(0)}>Change</button>
                  </div>
                  <div className="form-row">
                    {[['name', 'Name', 'text', 'name'], ['email', 'Email', 'email', 'email']].map(([k, l, t, ac]) => (
                      <div key={k} className={`field ${errors[k] ? 'has-error' : ''}`}>
                        <input id={`bk-${k}`} type={t} autoComplete={ac} value={b[k]} onChange={(e) => set(k, e.target.value)} placeholder=" " aria-invalid={!!errors[k]} />
                        <label htmlFor={`bk-${k}`}>{l} <span aria-hidden="true">*</span></label>
                        {errors[k] && <small role="alert">{errors[k]}</small>}
                      </div>
                    ))}
                  </div>
                  <div className={`field ${errors.phone ? 'has-error' : ''}`}>
                    <input id="bk-phone" type="tel" autoComplete="tel" value={b.phone} onChange={(e) => set('phone', e.target.value)} placeholder=" " aria-invalid={!!errors.phone} />
                    <label htmlFor="bk-phone">Phone <span aria-hidden="true">*</span></label>
                    {errors.phone && <small role="alert">{errors.phone}</small>}
                  </div>
                  <div className="field">
                    <textarea id="bk-notes" rows={3} value={b.notes} onChange={(e) => set('notes', e.target.value)} placeholder=" " />
                    <label htmlFor="bk-notes">Anything we should prepare? (optional)</label>
                  </div>
                  {status === 'error' && (
                    <div className="form-error" role="alert">
                      <Ico icon={faTriangleExclamation} />
                      <p>
                        Sorry, your request couldn’t be sent. Please try again, or call{' '}
                        <a href={site.phones[0].href}>{site.phones[0].label}</a> or email{' '}
                        <a href={`mailto:${site.email}`}>{site.email}</a>.
                      </p>
                    </div>
                  )}
                </fieldset>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="booking__nav">
          {step > 0 ? (
            <Button variant="outline" size="sm" onClick={() => go(step - 1)}>
              <Ico icon={faArrowLeft} /> Back
            </Button>
          ) : <span />}
          {step < 2 ? (
            <Button size="sm" disabled={!canNext} onClick={() => go(step + 1)}>
              Continue <Ico icon={faArrowRight} />
            </Button>
          ) : (
            <Button type="submit" size="sm" disabled={status === 'sending'} aria-busy={status === 'sending'}>
              {status === 'sending' ? <>Sending… <Ico icon={faSpinner} spin /></> : <>Request consultation <Ico icon={faCalendarCheck} /></>}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
