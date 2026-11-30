import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot, faPhone, faEnvelope, faPaperPlane, faCircleCheck, faSpinner, faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import PageHero from '../components/PageHero';
import { Reveal, Stagger, StaggerItem } from '../components/Reveal';
import { site } from '../data/site';
import { services } from '../data/services';

const empty = { name: '', email: '', phone: '', service: '', comments: '' };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Please enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Please enter a valid email address.';
  if (!/^[+\d][\d\s-]{7,}$/.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.';
  if (!v.comments.trim()) e.comments = 'Please tell us how we can help.';
  return e;
}

// Web3Forms access key (public by design — it only allows sending to the inbox it was issued for).
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const ENDPOINT = 'https://api.web3forms.com/submit';

export default function Contact() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [botcheck, setBotcheck] = useState(false);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const er = validate(values);
    setErrors(er);
    if (Object.keys(er).length) return;

    if (!WEB3FORMS_KEY) {
      console.error('VITE_WEB3FORMS_KEY is not set — see .env.example');
      setStatus('error');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Website enquiry${values.service ? ` – ${values.service}` : ''} – ${values.name}`,
          from_name: 'leenaambwani.com',
          replyto: values.email,
          name: values.name,
          email: values.email,
          phone: values.phone,
          service: values.service || 'General enquiry',
          message: values.comments,
          botcheck,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
      setStatus('sent');
      setValues(empty);
    } catch (err) {
      console.error('Enquiry failed:', err);
      setStatus('error');
    }
  };

  const field = (k, label, props = {}) => (
    <div className={`field ${errors[k] ? 'has-error' : ''} ${values[k] ? 'is-filled' : ''}`}>
      {props.as === 'textarea' ? (
        <textarea id={k} value={values[k]} onChange={set(k)} rows={5} placeholder=" " aria-invalid={!!errors[k]} />
      ) : (
        <input id={k} value={values[k]} onChange={set(k)} placeholder=" " aria-invalid={!!errors[k]} {...props} />
      )}
      <label htmlFor={k}>{label} <span aria-hidden="true">*</span></label>
      {errors[k] && <small role="alert">{errors[k]}</small>}
    </div>
  );

  const cards = [
    { icon: faLocationDot, title: 'Location', body: site.address.map((l) => <span key={l}>{l}</span>) },
    { icon: faPhone, title: 'Call Us', body: site.phones.map((p) => <a key={p.href} href={p.href}>{p.label}</a>) },
    { icon: faEnvelope, title: 'Email Us', body: <a href={`mailto:${site.email}`}>{site.email}</a> },
  ];

  return (
    <>
      <PageHero
        title="Contact Us"
        text="Have a compliance question or need a Company Secretary? Reach out — we’re here to help."
        crumbs={[{ label: 'Contact Us' }]}
      />

      <section className="section">
        <div className="container">
          <Stagger className="contact-cards">
            {cards.map((c) => (
              <StaggerItem key={c.title} className="contact-card">
                <span className="contact-card__icon"><FontAwesomeIcon icon={c.icon} /></span>
                <h3>{c.title}</h3>
                <div className="contact-card__body">{c.body}</div>
              </StaggerItem>
            ))}
          </Stagger>

          <div className="contact-layout">
            <Reveal from="right" className="contact-form-wrap">
              <span className="eyebrow">Send an Enquiry</span>
              <h2>Let’s discuss your requirements</h2>
              <AnimatePresence mode="wait">
                {status === 'sent' ? (
                  <motion.div
                    key="sent"
                    className="form-success"
                    role="status"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <FontAwesomeIcon icon={faCircleCheck} />
                    <h3>Thank you — your enquiry has been sent</h3>
                    <p>
                      Our team will get back to you shortly. For anything urgent, call us on {site.phones[0].label}.
                    </p>
                    <button className="btn btn--outline btn--sm" onClick={() => setStatus('idle')}>Send another enquiry</button>
                  </motion.div>
                ) : (
                  <motion.form key="form" className="contact-form" onSubmit={submit} noValidate exit={{ opacity: 0 }}>
                    {/* Honeypot: hidden from people, filled in by spam bots. */}
                    <input
                      type="checkbox"
                      name="botcheck"
                      className="hp-field"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      checked={botcheck}
                      onChange={(e) => setBotcheck(e.target.checked)}
                    />
                    <div className="form-row">
                      {field('name', 'Name', { autoComplete: 'name' })}
                      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
                    </div>
                    <div className="form-row">
                      {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
                      <div className="field is-filled field--select">
                        <select id="service" value={values.service} onChange={set('service')}>
                          <option value="">General enquiry</option>
                          {services.map((s) => (
                            <option key={s.slug} value={s.title}>{s.title}</option>
                          ))}
                        </select>
                        <label htmlFor="service">Service of interest</label>
                      </div>
                    </div>
                    {field('comments', 'Your Comments', { as: 'textarea' })}
                    {status === 'error' && (
                      <div className="form-error" role="alert">
                        <FontAwesomeIcon icon={faTriangleExclamation} />
                        <p>
                          Sorry, your enquiry couldn’t be sent. Please try again, or email us at{' '}
                          <a href={`mailto:${site.email}`}>{site.email}</a> or call{' '}
                          <a href={site.phones[0].href}>{site.phones[0].label}</a>.
                        </p>
                      </div>
                    )}
                    <button type="submit" className="btn" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                      {status === 'sending' ? (
                        <>Sending… <FontAwesomeIcon icon={faSpinner} spin /></>
                      ) : (
                        <>Submit Enquiry <FontAwesomeIcon icon={faPaperPlane} /></>
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </Reveal>

            <Reveal from="left" className="map-wrap">
              <iframe
                title="Office location map"
                src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="map-wrap__card">
                <FontAwesomeIcon icon={faLocationDot} />
                <div>
                  <strong>{site.name}</strong>
                  <span>505, Shilp Aperia, Bopal, Ahmedabad</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
