import { Ico } from '../components/icons';
import { faCalendarCheck } from '../components/icons';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import DeadlineTracker from '../components/DeadlineTracker';
import LateFeeCalculator from '../components/LateFeeCalculator';
import BookingWidget from '../components/BookingWidget';
import CtaBand from '../components/CtaBand';
import { AgHead, SplitTitle } from '../components/Ag';
import { useContent } from '../context/ContentContext';

export default function Tools() {
  const { components } = useContent();
  const hero = components.pageHeroes.tools;
  return (
    <>
      <PageHero
        title={hero.title}
        label={hero.label}
        text={hero.text}
        crumbs={[{ label: 'Compliance Tools' }]}
        icon={<Ico icon={faCalendarCheck} />}
      />

      <section className="ag-section" id="calendar">
        <div className="container">
          <div className="ag-split-row">
            <SplitTitle first="Due" accent="dates" meta="(01) Compliance calendar" />
            <p>Updated automatically from <b>today’s date</b> — filter by companies or LLPs to see what’s coming up.</p>
          </div>
          <Reveal><DeadlineTracker /></Reveal>
        </div>
      </section>

      <section className="ag-section ag-paper" id="late-fee">
        <div className="container">
          <AgHead num="02" label="Late fee calculator">
            Missed a due date? Estimate the <b>additional fee payable to the Registrar</b> for late filing of annual forms.
          </AgHead>
          <Reveal><LateFeeCalculator /></Reveal>
        </div>
      </section>

      <section className="ag-section" id="book">
        <div className="container container--narrow">
          <div className="ag-center">
            <SplitTitle first="Book a" accent="consultation" meta="(03) Three quick steps" className="ag-split--center" />
          </div>
          <Reveal><BookingWidget /></Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
