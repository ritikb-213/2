import { Link } from 'react-router-dom';
import { Ico } from '../components/icons';
import { faArrowLeft, faArrowRight } from '../components/icons';
import PageHero from '../components/PageHero';

export default function NotFound() {
  return (
    <>
      <PageHero title="Page *not found*" label="Page not found" text="The page you’re looking for doesn’t exist or has moved." crumbs={[{ label: '404' }]} />
      <section className="ag-section ag-404">
        <div className="container">
          <strong className="hatch-grad ag-404__num" aria-hidden="true">404</strong>
          <div className="ag-404__actions">
            <Link to="/" className="btn btn--grad">
              <Ico icon={faArrowLeft} /> Back to home
            </Link>
            <Link to="/services" className="btn btn--outline">
              Browse services <Ico icon={faArrowRight} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
