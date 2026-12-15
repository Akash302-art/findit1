import { useEffect, useState } from 'react';
import {
  Users,
  Package,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import api from '../api/axios';
import { ITEM_STATUSES } from '../constants/categories';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('items');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalReports: 0,
    totalLost: 0,
    totalFound: 0,
    pendingClaims: 0,
  });
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadAdminData = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/users'),
      api.get('/admin/items'),
      api.get('/admin/claims'),
    ])
      .then(([dashRes, usersRes, itemsRes, claimsRes]) => {
        setStats(dashRes.data.stats || {});
        setUsers(usersRes.data.users || []);
        setItems(itemsRes.data.items || []);
        setClaims(claimsRes.data.claims || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load admin data.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleStatusChange = async (itemId, newStatus) => {
    setError('');
    setActionMsg('');
    try {
      await api.put(`/items/${itemId}`, { status: newStatus });
      setActionMsg(`Item status updated to ${newStatus}.`);
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update item status.');
    }
  };

  const handleDeleteItem = async (itemId) => {
    setError('');
    setActionMsg('');
    try {
      await api.delete(`/items/${itemId}`);
      setActionMsg('Report deleted by admin.');
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete report.');
    }
  };

  const handleClaimDecision = async (claimId, status) => {
    setError('');
    setActionMsg('');
    try {
      const res = await api.put(`/claims/${claimId}/status`, { status });
      setActionMsg(res.data.message);
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process claim.');
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Monitor campus activity, review claims, manage item statuses, and remove bad reports.
          </p>
        </div>
      </div>

      <ErrorMessage message={error} />
      {actionMsg && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <Loading message="Loading admin controls..." />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Users</div>
                <div className="stat-value">{stats.totalUsers}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                <Users size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Total Reports</div>
                <div className="stat-value">{stats.totalReports}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}>
                <Package size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Lost Reports</div>
                <div className="stat-value" style={{ color: 'var(--orange)' }}>{stats.totalLost}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--orange-bg)', color: 'var(--orange)' }}>
                <AlertTriangle size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Found Reports</div>
                <div className="stat-value" style={{ color: 'var(--green)' }}>{stats.totalFound}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>
                <CheckCircle2 size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Pending Claims</div>
                <div className="stat-value" style={{ color: 'var(--amber)' }}>{stats.pendingClaims}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--amber-bg)', color: 'var(--amber)' }}>
                <Clock size={22} />
              </div>
            </div>
          </div>

          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'items' ? 'active' : ''}`}
              onClick={() => setActiveTab('items')}
            >
              All Reports ({items.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'claims' ? 'active' : ''}`}
              onClick={() => setActiveTab('claims')}
            >
              All Claims ({claims.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Registered Users ({users.length})
            </button>
          </div>

          {activeTab === 'items' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Type</th>
                    <th>Reporter</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Change Status / Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.itemName}</strong>
                        <div className="form-hint">{item.category}</div>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{item.type}</td>
                      <td>
                        <div>{item.userId?.name || 'N/A'}</div>
                        <div className="form-hint">{item.userId?.email}</div>
                      </td>
                      <td>{item.location}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div className="btn-group">
                          <select
                            className="filter-select"
                            value={item.status}
                            onChange={(e) => handleStatusChange(item._id, e.target.value)}
                            aria-label={`Change status for ${item.itemName}`}
                          >
                            {ITEM_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteItem(item._id)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'claims' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Claimant</th>
                    <th>Reporter</th>
                    <th>Verification Details</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => (
                    <tr key={claim._id}>
                      <td>{claim.itemId?.itemName || 'Removed'}</td>
                      <td>
                        <div>{claim.claimantId?.name}</div>
                        <div className="form-hint">{claim.claimantId?.email}</div>
                      </td>
                      <td>
                        <div>{claim.reporterId?.name}</div>
                        <div className="form-hint">{claim.reporterId?.email}</div>
                      </td>
                      <td>
                        <div><strong>Reason:</strong> {claim.reason}</div>
                        <div><strong>Claimant Proof:</strong> {claim.ownershipDetails}</div>
                        {claim.itemId?.privateDetails && (
                          <div className="form-hint">
                            <strong>Reporter Private Note:</strong> {claim.itemId.privateDetails}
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
                              onClick={() => handleClaimDecision(claim._id, 'Approved')}
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleClaimDecision(claim._id, 'Rejected')}
                            >
                              <X size={14} /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="form-hint">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>College Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-score' : 'badge-found'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
