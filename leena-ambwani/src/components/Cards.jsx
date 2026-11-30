import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faCalendar, faUserPen, faFolderOpen } from '@fortawesome/free-solid-svg-icons';
import Icon from './Icon';
import { formatDate } from '../data/posts';

export function ServiceCard({ service, index, compact }) {
  return (
    <Link to={`/services/${service.slug}`} className={`service-card ${compact ? 'service-card--compact' : ''}`}>
      <span className="service-card__num">{String(index + 1).padStart(2, '0')}</span>
      <span className="service-card__icon"><Icon name={service.icon} /></span>
      <h3>{service.title}</h3>
      {!compact && <p>{service.summary}</p>}
      <span className="service-card__more">
        {service.items.length} {service.items.length === 1 ? 'service' : 'services'}
        <FontAwesomeIcon icon={faArrowRight} />
      </span>
    </Link>
  );
}

export function PostCard({ post }) {
  return (
    <article className="post-card">
      <Link to={`/blog/${post.slug}`} className="post-card__link" aria-label={post.title} />
      <div className="post-card__top">
        <span className="chip"><FontAwesomeIcon icon={faFolderOpen} /> {post.category}</span>
        <span className="post-card__date"><FontAwesomeIcon icon={faCalendar} /> {formatDate(post.date)}</span>
      </div>
      <h3>{post.title}</h3>
      <p>{post.excerpt}</p>
      <div className="post-card__foot">
        <span><FontAwesomeIcon icon={faUserPen} /> CS Leena Ambwani</span>
        <span className="link-arrow">Read More <FontAwesomeIcon icon={faArrowRight} /></span>
      </div>
    </article>
  );
}
