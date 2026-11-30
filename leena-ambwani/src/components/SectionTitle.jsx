import { Reveal } from './Reveal';

export default function SectionTitle({ eyebrow, title, text, center, light, children, className = '' }) {
  return (
    <Reveal className={`section-title ${center ? 'section-title--center' : ''} ${className}`}>
      <div className="section-title__text">
        {eyebrow && <span className={`eyebrow ${light ? 'eyebrow--light' : ''}`}>{eyebrow}</span>}
        <h2 style={light ? { color: '#fff' } : undefined}>{title}</h2>
        {text && <p style={light ? { color: 'rgba(255,255,255,.75)' } : undefined}>{text}</p>}
      </div>
      {children}
    </Reveal>
  );
}
