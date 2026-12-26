import { useCallback, useState } from 'react';
import Header from './components/Header';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import './App.css';

const STORAGE_KEY = 'hostel_tracker_user';

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.name && parsed?.role) {
      return parsed;
    }
    localStorage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readStoredUser);
  const [authNotice, setAuthNotice] = useState('');

  function handleLogin(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setAuthNotice('');
    setUser(data);
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_KEY);
    setAuthNotice('');
    setUser(null);
  }

  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthNotice('Your session expired. Please log in again.');
    setUser(null);
  }, []);

  if (!user) {
    return <AuthPage onLogin={handleLogin} notice={authNotice} />;
  }

  return (
    <div className="app-shell">
      <Header user={user} onLogout={handleLogout} />
      <main className="container main-content">
        <DashboardPage user={user} onUnauthorized={handleUnauthorized} />
      </main>
    </div>
  );
}
