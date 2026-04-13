export default function Sidebar({ user, view, setView, onLogout }) {
  return (
    <aside className="sidebar glass">
      <div className="sidebar-brand">
        <span className="brand-icon"></span>
        <span className="brand-name">HealthGuard</span>
      </div>

      <nav className="sidebar-nav">
        <button
          className={`nav-item ${view === 'dashboard' ? 'active' : ''}`}
          onClick={() => setView('dashboard')}
        >
          Dashboard
        </button>

        {user?.role === 'user' && (
          <button
            className={`nav-item ${view === 'upload' ? 'active' : ''}`}
            onClick={() => setView('upload')}
          >
            Upload Record
          </button>
        )}

        {user?.role === 'admin' && (
          <button
            className={`nav-item ${view === 'audit' ? 'active' : ''}`}
            onClick={() => setView('audit')}
          >
            Audit Logs
          </button>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <p className="user-name">{user?.name}</p>
            <p className="user-role">{user?.role === 'admin' ? 'Admin' : 'User'}</p>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout}>Logout</button>
      </div>
    </aside>
  );
}
