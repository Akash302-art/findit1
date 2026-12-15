import { useState } from 'react';
import { CATEGORIES } from '../constants/categories';
import ErrorMessage from './ErrorMessage';

export default function ReportForm({ type, onSubmit, submitting, serverError }) {
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [privateDetails, setPrivateDetails] = useState('');
  const [image, setImage] = useState(null);
  const [localError, setLocalError] = useState('');

  const isFound = type === 'found';

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!itemName.trim() || !description.trim() || !location.trim() || !date || !privateDetails.trim()) {
      setLocalError('Please fill in all required fields.');
      return;
    }

    const formData = new FormData();
    formData.append('itemName', itemName.trim());
    formData.append('category', category);
    formData.append('description', description.trim());
    formData.append('location', location.trim());
    formData.append('date', date);
    formData.append('type', type);
    formData.append('privateDetails', privateDetails.trim());
    if (image) {
      formData.append('image', image);
    }

    onSubmit(formData);
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <ErrorMessage message={localError || serverError} />

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="itemName">
            Item Name *
          </label>
          <input
            id="itemName"
            type="text"
            className="form-control"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="e.g. Black Sony Headphones"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="category">
            Category *
          </label>
          <select
            id="category"
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="location">
            Campus Location *
          </label>
          <input
            id="location"
            type="text"
            className="form-control"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Central Library 2nd Floor"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="date">
            Date {isFound ? 'Found' : 'Lost'} *
          </label>
          <input
            id="date"
            type="date"
            className="form-control"
            value={date}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group full">
          <label className="form-label" htmlFor="description">
            Public Description *
          </label>
          <textarea
            id="description"
            rows={3}
            className="form-control"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe color, brand, size, or general condition..."
            required
          />
        </div>

        <div className="form-group full">
          <label className="form-label" htmlFor="privateDetails">
            Private Identifying Details (Hidden from Public) *
          </label>
          <textarea
            id="privateDetails"
            rows={2}
            className="form-control"
            value={privateDetails}
            onChange={(e) => setPrivateDetails(e.target.value)}
            placeholder="Unique marks, serial digits, contents, or sticker used to verify rightful owner..."
            required
          />
          <span className="form-hint">
            Never shown on public browse/details pages. Used to verify ownership claims.
          </span>
        </div>

        <div className="form-group full">
          <label className="form-label" htmlFor="image">
            Item Photo (Optional, JPG/PNG/WEBP up to 5MB)
          </label>
          <input
            id="image"
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            className="form-control"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
          />
        </div>
      </div>

      <button
        type="submit"
        className={`btn ${isFound ? 'btn-found' : 'btn-lost'}`}
        disabled={submitting}
      >
        {submitting
          ? 'Submitting...'
          : isFound
            ? 'Submit Found Report'
            : 'Submit Lost Report'}
      </button>
    </form>
  );
}
