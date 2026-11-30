import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import PageHero from '../components/PageHero';

export default function NotFound() {
  return (
    <>
      <PageHero title="Page not found" text="The page you’re looking for doesn’t exist or has moved." crumbs={[{ label: '404' }]} />
      <section className="section" style={{ textAlign: 'center' }}>
        <Link to="/" className="btn">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Home
        </Link>
      </section>
    </>
  );
}
