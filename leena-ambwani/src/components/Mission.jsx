import { Stagger, StaggerItem } from './Reveal';
import Icon from './Icon';
import { SplitTitle } from './Ag';
import { useContent } from '../context/ContentContext';
import Editable from './Editable';

/** "Our Mission": the three statements from the live site, on glass cards over the dark surface. */
export default function Mission({ num = '03' }) {
  const { components } = useContent();
  const missionData = components.mission;

  return (
    <Editable componentKey="mission" label="Mission">
      <section className="ag-dark ag-mission">
        <div className="ag-hero__glow" aria-hidden="true" />
        <div className="container">
          <div className="ag-split-row is-light ag-split-row--solo">
            <SplitTitle light first={missionData.headingFirst} accent={missionData.headingAccent} meta={`(${num})`} />
          </div>
          <Stagger className="ag-mission__grid">
            {missionData.items.map((m, i) => (
              <StaggerItem key={`${i}-${m.text.slice(0, 16)}`} className="ag-glass">
                <span className="ag-glass__num">0{i + 1}</span>
                <span className="ag-glass__icon"><Icon name={m.icon} /></span>
                <p>{m.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </Editable>
  );
}
