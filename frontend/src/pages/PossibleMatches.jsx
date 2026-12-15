import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Sparkles } from 'lucide-react';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import ItemCard from '../components/ItemCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function PossibleMatches() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const bannerMessage = location.state?.message;

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/items/${id}/matches`)
      .then((res) => {
        setItem(res.data.item);
        setMatches(res.data.matches || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to compute possible matches.'))
      .finally(() => setLoading(false));
  }, [id]);

  const content = (
    <>
      <div className="page-header">
        <div>
          <Link to={`/items/${id}`} className="btn btn-outline btn-sm" style={{ marginBottom: '0.65rem' }}>
            <ArrowLeft size={15} /> Back to Item Details
          </Link>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={24} color="#5b4bdb" /> Possible Matches
          </h1>
          <p className="page-subtitle">
            Rule-based comparison against {item?.type === 'lost' ? 'found' : 'lost'} campus reports
            by category, keywords, location, and date.
          </p>
        </div>
      </div>

      {bannerMessage && (
        <div className="alert alert-success">
          <CheckCircle size={18} />
          <span>{bannerMessage}</span>
        </div>
      )}

      <ErrorMessage message={error} />

      {loading ? (
        <Loading message="Finding possible matches..." />
      ) : (
        <>
          {item && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <strong>Reference Report:</strong> {item.itemName} ({item.category}) &middot; {item.location}
                </div>
                <StatusBadge status={item.status} />
              </div>
            </div>
          )}

          {matches.length === 0 ? (
            <div className="empty-state">
              No strong possible matches found yet. Check back later or browse all items manually.
            </div>
          ) : (
            <div className="items-grid">
              {matches.map((match) => (
                <ItemCard
                  key={match._id}
                  item={match}
                  matchScore={match.score}
                  matchLabel={match.label}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );

  if (user) return <Layout>{content}</Layout>;

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-content">{content}</main>
    </div>
  );
}
