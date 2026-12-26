export default function Header({ user, onLogout }) {
  const roleLabel = user.role === 'warden' ? 'Warden' : 'Student';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4M9 10h.01M15 10h.01M9 14h.01M15 14h.01" />
            </svg>
          </span>
          <div>
            <span className="brand-title">Hostel Complaint Tracker</span>
            <span className="brand-subtitle">Maintenance Portal</span>
          </div>
        </div>

        <div className="header-user">
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span className={`role-badge role-${user.role}`}>{roleLabel}</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
