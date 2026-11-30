import { Stagger, StaggerItem } from './Reveal';
import Icon from './Icon';
import { SplitTitle } from './Ag';
import { mission } from '../data/site';

/** "Our Mission": the three statements from the live site, on glass cards over the dark surface. */
export default function Mission({ num = '03' }) {
  return (
    <section className="ag-dark ag-mission">
      <div className="ag-hero__glow" aria-hidden="true" />
      <div className="container">
        <div className="ag-split-row is-light ag-split-row--solo">
          <SplitTitle light first="Our" accent="Mission" meta={`(${num})`} />
        </div>
        <Stagger className="ag-mission__grid">
          {mission.map((m, i) => (
            <StaggerItem key={m.text} className="ag-glass">
              <span className="ag-glass__num">0{i + 1}</span>
              <span className="ag-glass__icon"><Icon name={m.icon} /></span>
              <p>{m.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
