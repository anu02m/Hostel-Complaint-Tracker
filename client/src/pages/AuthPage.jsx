import { useState } from 'react';
import { api } from '../api';

export default function AuthPage({ onLogin, notice }) {
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function switchMode() {
    setIsSignup((prev) => !prev);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const body = Object.fromEntries(new FormData(e.target));
      const data = await api(`/auth/${isSignup ? 'signup' : 'login'}`, {
        method: 'POST',
        body,
      });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="card auth-card">
        <div className="auth-brand">
          <span className="brand-mark brand-mark-lg" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4M9 10h.01M15 10h.01M9 14h.01M15 14h.01" />
            </svg>
          </span>
          <h1>Hostel Complaint Tracker</h1>
          <p className="muted">
            {isSignup
              ? 'Create a student account to report hostel issues.'
              : 'Sign in to raise and track maintenance complaints.'}
          </p>
        </div>

        {notice && (
          <div className="alert alert-info" role="status">
            {notice}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <label className="field">
              <span>Full name</span>
              <input
                name="name"
                type="text"
                placeholder="Enter your name"
                autoComplete="name"
                disabled={submitting}
                required
              />
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input
              name="email"
              type="email"
              placeholder="you@hostel.edu"
              autoComplete="email"
              disabled={submitting}
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              name="password"
              type="password"
              placeholder="At least 6 characters"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              minLength={6}
              disabled={submitting}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Please wait...' : isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>

        <div className="auth-switch">
          <span>{isSignup ? 'Already have an account?' : 'New student?'}</span>{' '}
          <button type="button" className="link-button" onClick={switchMode} disabled={submitting}>
            {isSignup ? 'Log in' : 'Sign up'}
          </button>
        </div>
      </div>
    </main>
  );
}
