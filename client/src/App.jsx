import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:5000/api';
const CATEGORIES = ['Electrical', 'Plumbing', 'Internet', 'Cleaning', 'Other'];
const NEXT = { Open: 'In Progress', 'In Progress': 'Resolved' };

async function api(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function AuthForm({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const body = Object.fromEntries(new FormData(e.target));
      onLogin(await api(`/auth/${signup ? 'signup' : 'login'}`, { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{signup ? 'Sign up' : 'Log in'}</h2>
      {signup && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={6} required />
      <button>{signup ? 'Create account' : 'Log in'}</button>
      <button type="button" onClick={() => setSignup(!signup)}>
        {signup ? 'I have an account' : 'New student? Sign up'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

function Dashboard({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token, role } = user;

  async function load() {
    try {
      setItems(await api('/complaints', { token }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function send(path, method, body, form) {
    setError('');
    try {
      await api(path, { token, method, body });
      form?.reset();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function create(e) {
    e.preventDefault();
    send('/complaints', 'POST', Object.fromEntries(new FormData(e.target)), e.target);
  }

  const shown = items.filter((c) => filter === 'All' || c.status === filter);

  return (
    <>
      <p>{user.name} ({role}) <button onClick={onLogout}>Log out</button></p>

      {role === 'student' && (
        <form onSubmit={create}>
          <select name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <input name="room" placeholder="Room number" required />
          <textarea name="description" placeholder="Describe the problem" maxLength={500} required />
          <button>Submit complaint</button>
        </form>
      )}

      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        {['All', 'Open', 'In Progress', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
      </select>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !shown.length && <p>No complaints found.</p>}

      {shown.map((c) => (
        <article key={c._id}>
          <strong>{c.category}, room {c.room}</strong> [{c.status}]
          <p>{c.description}</p>
          <small>{c.student?.name}</small>
          {role === 'warden' && NEXT[c.status] && (
            <button onClick={() => send(`/complaints/${c._id}/status`, 'PATCH', { status: NEXT[c.status] })}>
              Mark {NEXT[c.status]}
            </button>
          )}
        </article>
      ))}
    </>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  return (
    <main>
      <h1>Hostel Complaint Tracker</h1>
      {user ? <Dashboard user={user} onLogout={() => setUser(null)} /> : <AuthForm onLogin={setUser} />}
    </main>
  );
}