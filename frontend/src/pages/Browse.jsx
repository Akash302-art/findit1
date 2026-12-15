import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import FilterBar from '../components/FilterBar';
import ItemCard from '../components/ItemCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Browse() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');

      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (location.trim()) params.location = location.trim();
      if (type) params.type = type;

      api
        .get('/items', { params, signal: controller.signal })
        .then((res) => setItems(res.data.items || []))
        .catch((err) => {
          if (err.name !== 'CanceledError') {
            setError(err.response?.data?.message || 'Failed to load items.');
          }
        })
        .finally(() => setLoading(false));
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, location, type]);

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setLocation('');
    setType('');
  };

  const content = (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Campus Items</h1>
          <p className="page-subtitle">
            Search by name or filter by category, location, and lost/found status (newest first).
          </p>
        </div>
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        location={location}
        onLocationChange={setLocation}
        type={type}
        onTypeChange={setType}
        onReset={handleReset}
      />

      <ErrorMessage message={error} />

      {loading ? (
        <Loading message="Searching campus reports..." />
      ) : items.length === 0 ? (
        <div className="empty-state">
          No matching items found. Try adjusting your search or filters.
        </div>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </>
  );

  if (user) {
    return <Layout>{content}</Layout>;
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-content">{content}</main>
    </div>
  );
}
