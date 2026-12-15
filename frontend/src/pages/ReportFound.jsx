import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ReportForm from '../components/ReportForm';
import api from '../api/axios';

export default function ReportFound() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (formData) => {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/items/${res.data.item._id}/matches`, {
        state: { message: res.data.message },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit found item report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Report Found Item</h1>
          <p className="page-subtitle">
            Help return a found item to its owner. Keep identifying details private for verification.
          </p>
        </div>
      </div>

      <ReportForm
        type="found"
        onSubmit={handleSubmit}
        submitting={submitting}
        serverError={error}
      />
    </Layout>
  );
}
