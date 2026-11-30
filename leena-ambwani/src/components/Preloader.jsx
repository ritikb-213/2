import { useEffect, useState } from 'react';
import logo from '../assets/images/logo.png';

const DURATION = 1.1; // seconds before the curtain lifts
const LIFT = 0.8; // seconds the lift animation takes

/** Extra delay for entrance animations while the first-load loader is on screen. */
export const introDelay = () => (typeof performance !== 'undefined' && performance.now() < 2600 ? DURATION : 0);

/**
 * Brief branded loader on the first page load: the logo and a progress bar show,
 * then the whole screen lifts away like a curtain. Phases are timer-driven CSS
 * transitions, so it can never get stuck covering the page.
 */
export default function Preloader() {
  const [phase, setPhase] = useState(() => (introDelay() > 0 ? 'show' : 'gone'));

  useEffect(() => {
    if (phase === 'gone') return undefined;
    const lift = setTimeout(() => setPhase('lift'), DURATION * 1000);
    const done = setTimeout(() => setPhase('gone'), (DURATION + LIFT) * 1000 + 100);
    return () => {
      clearTimeout(lift);
      clearTimeout(done);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === 'gone') return null;
  return (
    <div className={`preloader ${phase === 'lift' ? 'is-lifting' : ''}`} aria-hidden="true">
      <div className="preloader__inner">
        <span className="preloader__logo"><img src={logo} alt="" /></span>
        <span className="preloader__bar"><i style={{ animationDuration: `${DURATION - 0.15}s` }} /></span>
        <span className="preloader__tag">Practicing Company Secretaries · Ahmedabad</span>
      </div>
    </div>
  );
}
