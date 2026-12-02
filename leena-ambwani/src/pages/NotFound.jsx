import { Ico } from '../components/icons';
import { faArrowLeft, faArrowRight } from '../components/icons';
import PageHero from '../components/PageHero';
import Button from '../components/Button';
import { useContent } from '../context/ContentContext';

export default function NotFound() {
  const { components } = useContent();
  const hero = components.pageHeroes.notFound;
  return (
    <>
      <PageHero title={hero.title} label={hero.label} text={hero.text} crumbs={[{ label: '404' }]} />
      <section className="ag-section ag-404">
        <div className="container">
          <strong className="hatch-grad ag-404__num" aria-hidden="true">404</strong>
          <div className="ag-404__actions">
            <Button to="/" variant="grad">
              <Ico icon={faArrowLeft} /> Back to home
            </Button>
            <Button to="/services" variant="outline">
              Browse services <Ico icon={faArrowRight} />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
