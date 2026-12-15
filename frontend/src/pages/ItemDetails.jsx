import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Calendar, User, Package, Sparkles, ArrowLeft, CheckCircle } from 'lucide-react';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import ClaimForm from '../components/ClaimForm';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import api, { getImageUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [claimSubmitting, setClaimSubmitting] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState('');

  const fetchItem = () => {
    setLoading(true);
    api
      .get(`/items/${id}`)
      .then((res) => setItem(res.data.item))
      .catch((err) => setError(err.response?.data?.message || 'Could not load item details.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  const handleClaimSubmit = async (payload) => {
    setClaimError('');
    setClaimSuccess('');
    setClaimSubmitting(true);
    try {
      const res = await api.post('/claims', {
        itemId: id,
        ...payload,
      });
      setClaimSuccess(res.data.message);
      fetchItem();
    } catch (err) {
      setClaimError(err.response?.data?.message || 'Failed to submit claim.');
    } finally {
      setClaimSubmitting(false);
    }
  };

  const isOwner = user && item && item.userId?._id === user._id;
  const canClaim =
    user &&
    item &&
    !isOwner &&
    !['Claimed', 'Returned'].includes(item.status);

  const content = (
    <>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/browse" className="btn btn-outline btn-sm">
          <ArrowLeft size={15} /> Back to Browse
        </Link>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading message="Loading item details..." />
      ) : item ? (
        <>
          <div className="card detail-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="detail-image-box">
              {item.image ? (
                <img src={getImageUrl(item.image)} alt={item.itemName} />
              ) : (
                <div className="item-card-placeholder">
                  <Package size={44} />
                  <span>No photo provided</span>
                </div>
              )}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <h1 className="page-title">{item.itemName}</h1>
                <StatusBadge status={item.status} />
              </div>

              <div className="item-card-meta" style={{ fontSize: '0.95rem', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className="meta-row">
                  <Package size={16} /> <strong>Category:</strong> {item.category} ({item.type === 'found' ? 'Found Report' : 'Lost Report'})
                </span>
                <span className="meta-row">
                  <MapPin size={16} /> <strong>Location:</strong> {item.location}
                </span>
                <span className="meta-row">
                  <Calendar size={16} /> <strong>Date:</strong> {new Date(item.date).toLocaleDateString()}
                </span>
                <span className="meta-row">
                  <User size={16} /> <strong>Reported by:</strong> {item.userId?.name || 'Campus User'}
                </span>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <strong style={{ display: 'block', marginBottom: '0.3rem' }}>Description</strong>
                <p style={{ color: 'var(--text-muted)' }}>{item.description}</p>
              </div>

              <div className="btn-group">
                <Link to={`/items/${item._id}/matches`} className="btn btn-secondary">
                  <Sparkles size={16} /> Find Possible Matches
                </Link>
                {isOwner && (
                  <Link to="/my-reports" className="btn btn-outline">
                    Manage in My Reports
                  </Link>
                )}
              </div>
            </div>
          </div>

          {claimSuccess && (
            <div className="alert alert-success">
              <CheckCircle size={18} />
              <span>{claimSuccess}</span>
            </div>
          )}

          {!user && !['Claimed', 'Returned'].includes(item.status) && (
            <div className="alert alert-info">
              <span>
                Want to claim this item?{' '}
                <Link to="/login" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                  Log in
                </Link>{' '}
                to submit ownership details.
              </span>
            </div>
          )}

          {isOwner && (
            <div className="alert alert-info">
              <span>This is your own report. You cannot claim your own report.</span>
            </div>
          )}

          {canClaim && (
            <ClaimForm
              onSubmit={handleClaimSubmit}
              submitting={claimSubmitting}
              serverError={claimError}
            />
          )}
        </>
      ) : null}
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
