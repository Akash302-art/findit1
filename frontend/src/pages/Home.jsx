import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchCheck, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import ItemCard from '../components/ItemCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Home() {
  const { user } = useAuth();
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/items?limit=6')
      .then((res) => setRecentItems(res.data.items || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load recent campus items.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-shell">
      <Navbar />

      <section className="hero">
        <div className="container">
          <h1>Smart Campus Lost &amp; Found Management</h1>
          <p>
            Report lost or found belongings across campus, discover automatic possible matches,
            and verify ownership securely before items are returned.
          </p>
          <div className="btn-group" style={{ justifyContent: 'center' }}>
            {user ? (
              <>
                <Link to="/dashboard" className="btn btn-secondary">
                  Go to Dashboard
                </Link>
                <Link to="/report-lost" className="btn btn-lost">
                  Report Lost Item
                </Link>
                <Link to="/report-found" className="btn btn-found">
                  Report Found Item
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-secondary">
                  Get Started <ArrowRight size={16} />
                </Link>
                <Link to="/browse" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.45)' }}>
                  Browse Items
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingBottom: '3rem' }}>
        <div className="features-grid">
          <div className="card">
            <SearchCheck size={28} color="#5b4bdb" style={{ marginBottom: '0.6rem' }} />
            <h3>Fast Campus Search</h3>
            <p className="page-subtitle">
              Filter reports by item name, category, campus location, and lost or found status.
            </p>
          </div>
          <div className="card">
            <Sparkles size={28} color="#5b4bdb" style={{ marginBottom: '0.6rem' }} />
            <h3>Rule-Based Matching</h3>
            <p className="page-subtitle">
              Automatically scores lost vs. found items on category, keywords, location, and date.
            </p>
          </div>
          <div className="card">
            <ShieldCheck size={28} color="#5b4bdb" style={{ marginBottom: '0.6rem' }} />
            <h3>Verified Ownership</h3>
            <p className="page-subtitle">
              Private identifying details stay hidden from public pages until reviewed on a claim.
            </p>
          </div>
        </div>

        <div className="page-header">
          <div>
            <h2 className="page-title">Recent Campus Reports</h2>
            <p className="page-subtitle">Latest lost and found listings submitted by students.</p>
          </div>
          <Link to="/browse" className="btn btn-outline btn-sm">
            View All Items
          </Link>
        </div>

        <ErrorMessage message={error} />
        {loading ? (
          <Loading message="Loading recent reports..." />
        ) : recentItems.length === 0 ? (
          <div className="empty-state">No items reported yet. Be the first to post a report!</div>
        ) : (
          <div className="items-grid">
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
