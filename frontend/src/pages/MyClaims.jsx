import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, CheckCircle2 } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import api from '../api/axios';

export default function MyClaims() {
  const [activeTab, setActiveTab] = useState('submitted');
  const [myClaims, setMyClaims] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadClaims = () => {
    setLoading(true);
    Promise.all([api.get('/claims/my-claims'), api.get('/claims/received')])
      .then(([mineRes, recRes]) => {
        setMyClaims(mineRes.data.claims || []);
        setReceivedClaims(recRes.data.claims || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load claims.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const handleDecision = async (claimId, status) => {
    setError('');
    setActionMsg('');
    try {
      const res = await api.put(`/claims/${claimId}/status`, { status });
      setActionMsg(res.data.message);
      loadClaims();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update claim status.');
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Claims</h1>
          <p className="page-subtitle">
            Track claims you submitted and review ownership claims received on your reports.
          </p>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'submitted' ? 'active' : ''}`}
          onClick={() => setActiveTab('submitted')}
        >
          Submitted Claims ({myClaims.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'received' ? 'active' : ''}`}
          onClick={() => setActiveTab('received')}
        >
          Claims on My Reports ({receivedClaims.length})
        </button>
      </div>

      <ErrorMessage message={error} />
      {actionMsg && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <Loading message="Loading claims..." />
      ) : activeTab === 'submitted' ? (
        myClaims.length === 0 ? (
          <div className="empty-state">
            You have not submitted any claims yet. Browse items to claim a matching belonging.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Reporter</th>
                  <th>Reason &amp; Details</th>
                  <th>Claim Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {myClaims.map((claim) => (
                  <tr key={claim._id}>
                    <td>
                      {claim.itemId ? (
                        <Link
                          to={`/items/${claim.itemId._id}`}
                          style={{ color: 'var(--primary)', fontWeight: 600 }}
                        >
                          {claim.itemId.itemName}
                        </Link>
                      ) : (
                        'Item Removed'
                      )}
                    </td>
                    <td>{claim.reporterId?.name || 'N/A'}</td>
                    <td>
                      <div><strong>{claim.reason}</strong></div>
                      <div className="form-hint">{claim.ownershipDetails}</div>
                    </td>
                    <td>
                      <StatusBadge status={claim.status} />
                    </td>
                    <td>{new Date(claim.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : receivedClaims.length === 0 ? (
        <div className="empty-state">No one has claimed any of your reports yet.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Claimant</th>
                <th>Claimant Proof vs. Your Private Note</th>
                <th>Status</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {receivedClaims.map((claim) => (
                <tr key={claim._id}>
                  <td>
                    {claim.itemId ? (
                      <Link
                        to={`/items/${claim.itemId._id}`}
                        style={{ color: 'var(--primary)', fontWeight: 600 }}
                      >
                        {claim.itemId.itemName}
                      </Link>
                    ) : (
                      'Item Removed'
                    )}
                  </td>
                  <td>
                    <div>{claim.claimantId?.name || 'Student'}</div>
                    <div className="form-hint">{claim.claimantId?.email}</div>
                  </td>
                  <td>
                    <div><strong>Reason:</strong> {claim.reason}</div>
                    <div><strong>Claimant proof:</strong> {claim.ownershipDetails}</div>
                    {claim.itemId?.privateDetails && (
                      <div className="form-hint">
                        <strong>Your private details:</strong> {claim.itemId.privateDetails}
                      </div>
                    )}
                  </td>
                  <td>
                    <StatusBadge status={claim.status} />
                  </td>
                  <td>
                    {claim.status === 'Pending' ? (
                      <div className="btn-group">
                        <button
                          type="button"
                          className="btn btn-found btn-sm"
                          onClick={() => handleDecision(claim._id, 'Approved')}
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDecision(claim._id, 'Rejected')}
                        >
                          <X size={14} /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="form-hint">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
