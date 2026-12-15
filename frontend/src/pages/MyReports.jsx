import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Eye, Sparkles, CheckCircle2 } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import api from '../api/axios';

export default function MyReports() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadReports = () => {
    setLoading(true);
    api
      .get('/items/my-reports')
      .then((res) => setItems(res.data.items || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load your reports.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleMarkReturned = async (itemId) => {
    setError('');
    setActionMsg('');
    try {
      await api.put(`/items/${itemId}`, { status: 'Returned' });
      setActionMsg('Item marked as Returned.');
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update item status.');
    }
  };

  const handleDelete = async (itemId) => {
    setError('');
    setActionMsg('');
    try {
      await api.delete(`/items/${itemId}`);
      setActionMsg('Report deleted.');
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete report.');
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Reports</h1>
          <p className="page-subtitle">Manage lost and found items you have reported.</p>
        </div>
        <div className="btn-group">
          <Link to="/report-lost" className="btn btn-lost btn-sm">
            + Report Lost
          </Link>
          <Link to="/report-found" className="btn btn-found btn-sm">
            + Report Found
          </Link>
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
        <Loading message="Loading your reports..." />
      ) : items.length === 0 ? (
        <div className="empty-state">
          You have not reported any items yet. Use the buttons above to create a report.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Type</th>
                <th>Category</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.itemName}</strong>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{item.type}</td>
                  <td>{item.category}</td>
                  <td>{item.location}</td>
                  <td>{new Date(item.date).toLocaleDateString()}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    <div className="btn-group">
                      <Link to={`/items/${item._id}`} className="btn btn-outline btn-sm">
                        <Eye size={14} /> View
                      </Link>
                      <Link to={`/items/${item._id}/matches`} className="btn btn-secondary btn-sm">
                        <Sparkles size={14} /> Matches
                      </Link>
                      {item.status === 'Claimed' && (
                        <button
                          type="button"
                          className="btn btn-found btn-sm"
                          onClick={() => handleMarkReturned(item._id)}
                        >
                          Mark Returned
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(item._id)}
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
    </Layout>
  );
}
