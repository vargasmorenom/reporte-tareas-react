const STATUSES = ['todos', 'pendiente', 'en progreso', 'completado'];

export default function TaskFilters({ search, onSearchChange, status, onStatusChange }) {
  return (
    <div className="filters">
      <div className="search-box">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Buscar por número o título..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="search-input"
        />
        {search && (
          <button className="clear-btn" onClick={() => onSearchChange('')}>✕</button>
        )}
      </div>
      <div className="status-filters">
        {STATUSES.map(s => (
          <button
            key={s}
            className={`filter-btn ${status === s ? 'active' : ''} status-${s.replace(' ', '-')}`}
            onClick={() => onStatusChange(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
