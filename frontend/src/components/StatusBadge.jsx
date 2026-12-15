const STATUS_CLASS_MAP = {
  Found: 'badge-found',
  Approved: 'badge-approved',
  Returned: 'badge-returned',
  Lost: 'badge-lost',
  'Claim Pending': 'badge-pending',
  Pending: 'badge-pending',
  Claimed: 'badge-claimed',
  Rejected: 'badge-rejected',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_CLASS_MAP[status] || 'badge-pending';
  return <span className={`badge ${cls}`}>{status}</span>;
}
