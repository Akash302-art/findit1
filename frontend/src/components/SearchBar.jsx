import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search items by name...' }) {
  return (
    <div className="search-bar">
      <Search size={17} color="#5b6182" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}
