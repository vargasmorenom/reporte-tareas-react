import { Outlet, NavLink } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { useTasksContext } from '../context/TasksContext';

export default function AppLayout() {
  const { user, logout } = useAuthContext();
  const { tasks } = useTasksContext();

  const stats = {
    total: tasks.length,
    pendiente: tasks.filter(t => t.status?.toLowerCase() === 'pendiente').length,
    'en-progreso': tasks.filter(t => t.status?.toLowerCase() === 'en progreso').length,
    completado: tasks.filter(t => t.status?.toLowerCase() === 'completado').length,
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Gestión de Tareas</h1>
            <p>Bienvenido, {user?.name || user?.email}</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-ghost" onClick={logout} title="Cerrar sesión">
              Salir
            </button>
          </div>
        </div>

        <div className="stats-bar">
          <div className="stat">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat stat-pendiente">
            <span className="stat-value">{stats.pendiente}</span>
            <span className="stat-label">Pendientes</span>
          </div>
          <div className="stat stat-en-progreso">
            <span className="stat-value">{stats['en-progreso']}</span>
            <span className="stat-label">En Progreso</span>
          </div>
          <div className="stat stat-completado">
            <span className="stat-value">{stats.completado}</span>
            <span className="stat-label">Completadas</span>
          </div>
        </div>

        <nav className="app-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-tab${isActive ? ' active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <line x1="9" y1="12" x2="15" y2="12" />
              <line x1="9" y1="16" x2="12" y2="16" />
            </svg>
            Tareas
          </NavLink>
          <NavLink
            to="/chart"
            className={({ isActive }) => `nav-tab${isActive ? ' active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <rect x="3" y="3" width="5" height="18" rx="1" />
              <rect x="10" y="8" width="5" height="13" rx="1" />
              <rect x="17" y="5" width="5" height="16" rx="1" />
            </svg>
            Gráfico
          </NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
