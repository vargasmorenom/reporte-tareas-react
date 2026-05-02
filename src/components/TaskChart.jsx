import { useState, useEffect } from 'react';

const STATUSES = [
  { key: 'pendiente',   label: 'Pendiente',   color: '#f59e0b', bg: '#fef3c7', text: '#92400e' },
  { key: 'en progreso', label: 'En Progreso',  color: '#4f46e5', bg: '#ede9fe', text: '#4c1d95' },
  { key: 'completado',  label: 'Completado',   color: '#10b981', bg: '#d1fae5', text: '#065f46' },
];

const CHART_H = 240;
const Y_TICKS = 5;

export default function TaskChart({ tasks }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setAnimated(true), 60);
    return () => clearTimeout(id);
  }, [tasks]);

  // reset animation when tasks change
  useEffect(() => { setAnimated(false); }, [tasks]);

  const counts = STATUSES.map(s => ({
    ...s,
    count: tasks.filter(t => t.status?.toLowerCase() === s.key).length,
  }));

  const total = tasks.length;
  const max   = Math.max(...counts.map(c => c.count), 1);

  const tickStep = Math.ceil(max / Y_TICKS);
  const ticks    = Array.from({ length: Y_TICKS + 1 }, (_, i) => i * tickStep);

  return (
    <div className="chart-page">
      <div className="chart-card">
        <div className="chart-header">
          <h2 className="chart-title">Distribución de tareas por estado</h2>
          {total > 0 && (
            <span className="chart-total">{total} tarea{total !== 1 ? 's' : ''} en total</span>
          )}
        </div>

        {total === 0 ? (
          <div className="state-container">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="56" height="56">
              <rect x="3" y="3" width="7" height="18" rx="1" />
              <rect x="14" y="8" width="7" height="13" rx="1" />
            </svg>
            <p>No hay tareas para graficar</p>
          </div>
        ) : (
          <div className="chart-body">
            {/* Y axis */}
            <div className="chart-y-axis">
              {[...ticks].reverse().map(v => (
                <span key={v} className="chart-tick">{v}</span>
              ))}
            </div>

            {/* Bars area */}
            <div className="chart-area">
              {/* Grid lines */}
              <div className="chart-grid">
                {ticks.map(v => (
                  <div key={v} className="chart-grid-line" />
                ))}
              </div>

              {/* Bars */}
              <div className="chart-bars">
                {counts.map(({ key, label, color, bg, text, count }) => {
                  const heightPct = (count / (max + tickStep * 0.1)) * 100;
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

                  return (
                    <div key={key} className="chart-col">
                      <span className="chart-count">{count}</span>
                      <div className="chart-bar-track">
                        <div
                          className="chart-bar"
                          style={{
                            background: color,
                            height: animated ? `${heightPct}%` : '0%',
                          }}
                        >
                          {animated && count > 0 && (
                            <span className="chart-bar-pct">{pct}%</span>
                          )}
                        </div>
                      </div>
                      <span className="chart-label-badge" style={{ background: bg, color: text }}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary cards */}
      {total > 0 && (
        <div className="chart-summary">
          {counts.map(({ key, label, color, bg, text, count }) => (
            <div key={key} className="chart-summary-card">
              <span className="chart-summary-dot" style={{ background: color }} />
              <div>
                <p className="chart-summary-label" style={{ color: text, background: bg }}>
                  {label}
                </p>
                <p className="chart-summary-value">{count} tarea{count !== 1 ? 's' : ''}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
