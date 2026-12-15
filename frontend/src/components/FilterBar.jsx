import SearchBar from './SearchBar';
import { CATEGORIES } from '../constants/categories';

export default function FilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  location,
  onLocationChange,
  type,
  onTypeChange,
  onReset,
}) {
  return (
    <div className="filter-bar">
      <SearchBar value={search} onChange={onSearchChange} />

      <select
        className="filter-select"
        value={type}
        onChange={(e) => onTypeChange(e.target.value)}
        aria-label="Filter by lost or found"
      >
        <option value="">All Types</option>
        <option value="lost">Lost Only</option>
        <option value="found">Found Only</option>
      </select>

      <select
        className="filter-select"
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Filter by category"
      >
        <option value="All">All Categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <input
        type="text"
        className="filter-input"
        value={location}
        onChange={(e) => onLocationChange(e.target.value)}
        placeholder="Filter by location..."
        aria-label="Filter by location"
      />

      {onReset && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onReset}>
          Reset
        </button>
      )}
    </div>
  );
}
