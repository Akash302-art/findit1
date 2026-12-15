import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Clock,
  PlusCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import ItemCard from '../components/ItemCard';
import SearchBar from '../components/SearchBar';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0 });
  const [myReportsCount, setMyReportsCount] = useState(0);
  const [pendingClaimsCount, setPendingClaimsCount] = useState(0);
  const [recentItems, setRecentItems] = useState([]);
  const [quickSearch, setQuickSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/items?limit=6'),
      api.get('/items/my-reports'),
      api.get('/claims/my-claims'),
      api.get('/claims/received'),
    ])
      .then(([itemsRes, reportsRes, myClaimsRes, receivedClaimsRes]) => {
        setRecentItems(itemsRes.data.items || []);
        setStats(itemsRes.data.stats || { total: 0, lost: 0, found: 0 });
        setMyReportsCount((reportsRes.data.items || []).length);

        const myPending = (myClaimsRes.data.claims || []).filter((c) => c.status === 'Pending').length;
        const receivedPending = (receivedClaimsRes.data.claims || []).filter(
          (c) => c.status === 'Pending'
        ).length;
        setPendingClaimsCount(myPending + receivedPending);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/browse${quickSearch.trim() ? `?search=${encodeURIComponent(quickSearch.trim())}` : ''}`);
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name}</h1>
          <p className="page-subtitle">
            {user?.email} &middot; Campus Lost &amp; Found Overview
          </p>
        </div>

        <div className="btn-group">
          <Link to="/report-lost" className="btn btn-lost">
            <PlusCircle size={17} /> Report Lost
          </Link>
          <Link to="/report-found" className="btn btn-found">
            <PlusCircle size={17} /> Report Found
          </Link>
        </div>
      </div>

      <form onSubmit={handleQuickSearchSubmit} className="filter-bar">
        <SearchBar
          value={quickSearch}
          onChange={setQuickSearch}
          placeholder="Quick search campus items by name..."
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Search
        </button>
      </form>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading message="Loading dashboard..." />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Reports</div>
                <div className="stat-value">{stats.total}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                <Package size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Lost Items</div>
                <div className="stat-value" style={{ color: 'var(--orange)' }}>{stats.lost}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--orange-bg)', color: 'var(--orange)' }}>
                <AlertTriangle size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Found Items</div>
                <div className="stat-value" style={{ color: 'var(--green)' }}>{stats.found}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>
                <CheckCircle2 size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">My Reports</div>
                <div className="stat-value">{myReportsCount}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}>
                <FileText size={22} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Pending Claims</div>
                <div className="stat-value" style={{ color: 'var(--amber)' }}>{pendingClaimsCount}</div>
              </div>
              <div className="stat-icon" style={{ background: 'var(--amber-bg)', color: 'var(--amber)' }}>
                <Clock size={22} />
              </div>
            </div>
          </div>

          <div className="page-header" style={{ marginTop: '0.5rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Recent Items</h2>
            <Link to="/browse" className="btn btn-outline btn-sm">
              Browse All
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="empty-state">No campus items reported yet.</div>
          ) : (
            <div className="items-grid">
              {recentItems.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
