import { Link } from 'react-router-dom';
import { MapPin, Calendar, Package, Sparkles } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { getImageUrl } from '../api/axios';

export default function ItemCard({ item, matchScore, matchLabel }) {
  const formattedDate = item.date
    ? new Date(item.date).toLocaleDateString()
    : 'N/A';

  return (
    <article className="item-card">
      <div className="item-card-img-wrap">
        {item.image ? (
          <img
            src={getImageUrl(item.image)}
            alt={item.itemName}
            className="item-card-img"
          />
        ) : (
          <div className="item-card-placeholder">
            <Package size={32} />
            <span>No image uploaded</span>
          </div>
        )}
      </div>

      <div className="item-card-body">
        <div className="item-card-top">
          <h3 className="item-card-title">{item.itemName}</h3>
          <StatusBadge status={item.status} />
        </div>

        {typeof matchScore === 'number' && (
          <div>
            <span className="badge badge-score">
              <Sparkles size={13} />
              {matchLabel || 'Possible Match'}: {matchScore}%
            </span>
          </div>
        )}

        <div className="item-card-meta">
          <span className="meta-row">
            <Package size={14} /> {item.category} ({item.type === 'found' ? 'Found' : 'Lost'})
          </span>
          <span className="meta-row">
            <MapPin size={14} /> {item.location}
          </span>
          <span className="meta-row">
            <Calendar size={14} /> {formattedDate}
          </span>
        </div>

        {item.description && <p className="item-card-desc">{item.description}</p>}

        <div className="item-card-footer">
          <Link to={`/items/${item._id}`} className="btn btn-secondary btn-sm">
            View Details
          </Link>
          {typeof matchScore !== 'number' && (
            <Link to={`/items/${item._id}/matches`} className="btn btn-outline btn-sm">
              Matches
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
