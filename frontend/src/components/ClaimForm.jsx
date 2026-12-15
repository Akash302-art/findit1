import { useState } from 'react';
import ErrorMessage from './ErrorMessage';

export default function ClaimForm({ onSubmit, submitting, serverError }) {
  const [reason, setReason] = useState('');
  const [ownershipDetails, setOwnershipDetails] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!reason.trim() || !ownershipDetails.trim()) {
      setLocalError('Please provide both your reason and private identifying details.');
      return;
    }

    onSubmit({
      reason: reason.trim(),
      ownershipDetails: ownershipDetails.trim(),
    });
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3 style={{ marginBottom: '0.75rem' }}>Submit Ownership Claim</h3>
      <ErrorMessage message={localError || serverError} />

      <div className="form-group">
        <label className="form-label" htmlFor="claimReason">
          Reason for Claim *
        </label>
        <input
          id="claimReason"
          type="text"
          className="form-control"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. I left this item in the library study hall yesterday"
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="ownershipDetails">
          Private Identifying Details *
        </label>
        <textarea
          id="ownershipDetails"
          rows={3}
          className="form-control"
          value={ownershipDetails}
          onChange={(e) => setOwnershipDetails(e.target.value)}
          placeholder="Describe unique marks, contents, serial number, wallpaper, or stickers only the owner knows..."
          required
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Submitting Claim...' : 'Submit Claim for Review'}
      </button>
    </form>
  );
}
