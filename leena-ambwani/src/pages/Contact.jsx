import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ico } from '../components/icons';
import {
  faArrowRight, faCircleCheck, faSpinner, faTriangleExclamation, faPaperPlane, faCalendarCheck,
} from '../components/icons';
import PageHero from '../components/PageHero';
import Button from '../components/Button';
import { Reveal } from '../components/Reveal';
import BookingWidget from '../components/BookingWidget';
import { MaskHeading } from '../components/SectionTitle';
import { RevealImage, SplitTitle } from '../components/Ag';
import { img } from '../data/images';
import { useContent } from '../context/ContentContext';
import Editable from '../components/Editable';
import { sendForm, isValidEmail, isValidPhone } from '../lib/web3forms';

const empty = { name: '', email: '', phone: '', service: '', comments: '' };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Please enter your name.';
  if (!isValidEmail(v.email)) e.email = 'Please enter a valid email address.';
  if (!isValidPhone(v.phone)) e.phone = 'Please enter a valid phone number.';
  if (!v.comments.trim()) e.comments = 'Please tell us how we can help.';
  return e;
}

/** Live local time in Ahmedabad (IST), updated every 15 seconds. */
function useIstTime() {
  const fmt = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Contact() {
  const { components, services } = useContent();
  const site = components.siteSettings;
  const hero = components.pageHeroes.contact;
  const cp = components.contactPage;
  const topics = ['General enquiry', ...services.slice(0, 11).map((s) => s.title)];
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [botcheck, setBotcheck] = useState(false);
  const [tab, setTab] = useState('enquiry');
  const time = useIstTime();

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
    setStatus('sending');
    try {
      await sendForm({
        subject: `Website enquiry${values.service ? ` – ${values.service}` : ''} – ${values.name}`,
        replyto: values.email,
        name: values.name,
        email: values.email,
        phone: values.phone,
        service: values.service || 'General enquiry',
        message: values.comments,
        botcheck,
      });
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

  return (
    <>
      <PageHero
        title={hero.title}
        label={hero.label}
        crumbs={[{ label: 'Contact Us' }]}
      />

      <section className="ag-section">
        <div className="container ag-contact">
          <div className="ag-contact__main">
            <MaskHeading text={cp.formHeading} className="ag-h2 ag-contact__title" />

            <div className="filter-bar filter-bar--left form-tabs" role="tablist" aria-label="Contact options">
              {[['enquiry', 'Send an enquiry', faPaperPlane], ['book', 'Book a consultation', faCalendarCheck]].map(([k, l, ic]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'is-active' : ''} onClick={() => setTab(k)}>
                  {tab === k && <motion.span layoutId="contact-tab" className="filter-bar__pill" />}
                  <span><Ico icon={ic} /> {l}</span>
                </button>
              ))}
            </div>

            {tab === 'book' ? <BookingWidget /> : (
              <AnimatePresence mode="wait">
                {status === 'sent' ? (
                  <motion.div key="sent" className="form-success" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Ico icon={faCircleCheck} />
                    <h3>Thank you — your enquiry has been sent</h3>
                    <p>Our team will get back to you shortly. For anything urgent, call us on {site.phones[0].label}.</p>
                    <Button variant="outline" size="sm" onClick={() => setStatus('idle')}>Send another enquiry</Button>
                  </motion.div>
                ) : (
                  <motion.form key="form" className="contact-form" onSubmit={submit} noValidate exit={{ opacity: 0 }}>
                    <input type="checkbox" name="botcheck" className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" checked={botcheck} onChange={(e) => setBotcheck(e.target.checked)} />
                    <div className="form-row">
                      {field('name', 'Name', { autoComplete: 'name' })}
                      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
                    </div>
                    {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
                    <div>
                      <span className="ag-form-label" id="topic-label">What do you need? <small>Pick one</small></span>
                      <div className="ag-chips" role="radiogroup" aria-labelledby="topic-label">
                        {topics.map((t) => {
                          const v = t === 'General enquiry' ? '' : t;
                          const on = values.service === v;
                          return (
                            <button key={t} type="button" role="radio" aria-checked={on} className={`ag-chip ${on ? 'is-active' : ''}`} onClick={() => setValues((x) => ({ ...x, service: v }))}>
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {field('comments', 'Your Comments', { as: 'textarea' })}
                    {status === 'error' && (
                      <div className="form-error" role="alert">
                        <Ico icon={faTriangleExclamation} />
                        <p>
                          Sorry, your enquiry couldn’t be sent. Please try again, or email us at{' '}
                          <a href={`mailto:${site.email}`}>{site.email}</a> or call <a href={site.phones[0].href}>{site.phones[0].label}</a>.
                        </p>
                      </div>
                    )}
                    <div className="ag-contact__send">
                      <Button type="submit" variant="grad" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                        {status === 'sending' ? <>Sending… <Ico icon={faSpinner} spin /></> : <>Send enquiry <span className="btn__chip"><Ico icon={faArrowRight} /></span></>}
                      </Button>
                      
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            )}
          </div>

          <aside className="ag-lines">
            <span className="ag-label"><i>(02)</i> {cp.sidebarLabel}</span>
            <dl>
              <div><dt>Email Us</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
              {site.phones.map((p, i) => (
                <div key={p.href}><dt>{i === 0 ? 'Call Us' : ''}</dt><dd><a href={p.href}>{p.label}</a></dd></div>
              ))}
              <div><dt>Location</dt><dd className="ag-lines__addr">{site.address.join(' ')}</dd></div>
            </dl>
          </aside>
        </div>
      </section>

      {/* Office */}
      <Editable componentKey="contactPage" label="Office & Location">
        <section className="ag-dark ag-office">
        <div className="ag-hero__glow" aria-hidden="true" />
        <div className="container">
          <div className="ag-split-row is-light">
            <SplitTitle light first={cp.officeHeadingFirst} accent={cp.officeHeadingAccent} meta="(03)" />
          </div>
          <div className="ag-office__grid">
            <RevealImage src={cp.officeImage || img.conference.src} alt={cp.officeImageAlt || img.conference.alt} className="ag-office__img" />
            <div className="ag-office__info">
              <div className="ag-office__top">
                <div>
                  <h3>{cp.officeCardTitle}</h3>
                </div>
                <div className="ag-office__clock">
                  <strong className="hatch-grad">{time}</strong>
                  <span>local time (IST)</span>
                </div>
              </div>
              <p>{site.address.join(' ')}</p>
              <p className="ag-office__links">
                <a href={`mailto:${site.email}`}>{site.email}</a>
                <a href={site.phones[0].href}>{site.phones[0].label}</a>
              </p>
              <Reveal className="ag-office__map" from="none">
                <iframe
                  title="Office location map"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>
      </Editable>
    </>
  );
}
