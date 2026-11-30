import Icon from './Icon';
import { practiceAreas } from '../data/site';
import { services } from '../data/services';

/** Two crossed, tilted ribbons scrolling in opposite directions. */
export default function Ribbons() {
  const a = [...practiceAreas, ...practiceAreas];
  const b = [...services.map((s) => s.title), ...services.map((s) => s.title)];
  return (
    <section className="ribbons" aria-label="Our practice areas">
      <div className="ribbon ribbon--back" aria-hidden="true">
        <div className="ribbon__track ribbon__track--rev">
          {b.map((t, i) => (
            <span key={i} className={`ribbon__word ${i % 2 ? 'is-outline' : ''}`}>
              {t}<i>✦</i>
            </span>
          ))}
        </div>
      </div>
      <div className="ribbon ribbon--front">
        <div className="ribbon__track">
          {a.map((p, i) => (
            <span key={i} className="ribbon__item" aria-hidden={i >= practiceAreas.length}>
              <Icon name={p.icon} /> {p.label}<i aria-hidden="true">✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
