export default function Loading({ message = 'Loading...' }) {
  return (
    <div className="loading-box" role="status">
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
}
