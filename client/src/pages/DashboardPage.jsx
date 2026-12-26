import { useEffect, useState } from 'react';
import { api } from '../api';
import ComplaintCard from '../components/ComplaintCard';
import ComplaintForm from '../components/ComplaintForm';
import SummaryCards from '../components/SummaryCards';

const STATUS_FILTERS = ['All', 'Open', 'In Progress', 'Resolved'];

export default function DashboardPage({ user, onUnauthorized }) {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const { token, role } = user;
  const isWarden = role === 'warden';

  useEffect(() => {
    let active = true;
    api('/complaints', { token, onUnauthorized })
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, onUnauthorized]);

  async function refreshComplaints() {
    setError('');
    setLoading(true);
    try {
      const data = await api('/complaints', { token, onUnauthorized });
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(payload) {
    setError('');
    setSubmitting(true);
    try {
      await api('/complaints', { token, method: 'POST', body: payload, onUnauthorized });
      const data = await api('/complaints', { token, onUnauthorized });
      setItems(data);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAdvanceStatus(id, nextStatus) {
    setError('');
    setUpdatingId(id);
    try {
      await api(`/complaints/${id}/status`, {
        token,
        method: 'PATCH',
        body: { status: nextStatus },
        onUnauthorized,
      });
      const data = await api('/complaints', { token, onUnauthorized });
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesQuery =
      !query ||
      item.room.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const hasFilters = statusFilter !== 'All' || query.length > 0;

  return (
    <div className="dashboard">
      <div className="page-intro">
        <h1>{isWarden ? 'All Complaints' : 'My Complaints'}</h1>
        <p className="muted">
          {isWarden
            ? 'Review student reports and update maintenance progress.'
            : 'Track the status of your room and hostel maintenance requests.'}
        </p>
      </div>

      <SummaryCards complaints={items} />

      {!isWarden && <ComplaintForm onSubmit={handleCreate} submitting={submitting} />}

      <section className="list-section" aria-label="Complaints list">
        <div className="toolbar">
          <input
            type="search"
            className="search-input"
            placeholder="Search by room or description..."
            aria-label="Search by room or description"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="filter-select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All statuses' : status}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="alert alert-error alert-with-action" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshComplaints}>
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="state-box" role="status">
            <span className="spinner" aria-hidden="true" />
            <p>Loading complaints...</p>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="state-box state-empty">
            <h3>No complaints yet</h3>
            <p className="muted">
              {isWarden
                ? 'Student maintenance requests will appear here once submitted.'
                : 'Use the form above to report your first hostel issue.'}
            </p>
          </div>
        )}

        {!loading && items.length > 0 && filtered.length === 0 && (
          <div className="state-box state-empty">
            <h3>No matching complaints</h3>
            <p className="muted">Try a different search term or status filter.</p>
            {hasFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="complaints-list">
            {filtered.map((complaint) => (
              <ComplaintCard
                key={complaint._id}
                complaint={complaint}
                isWarden={isWarden}
                onAdvanceStatus={handleAdvanceStatus}
                updating={updatingId === complaint._id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
