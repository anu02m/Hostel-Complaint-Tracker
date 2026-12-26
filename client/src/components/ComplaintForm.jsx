import { useState } from 'react';

const CATEGORIES = ['Electrical', 'Plumbing', 'Internet', 'Cleaning', 'Other'];
const MAX_LENGTH = 500;

export default function ComplaintForm({ onSubmit, submitting }) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [room, setRoom] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onSubmit({
      category,
      room: room.trim(),
      description: description.trim(),
    });
    if (ok) {
      setCategory(CATEGORIES[0]);
      setRoom('');
      setDescription('');
    }
  }

  return (
    <section className="card form-card" aria-labelledby="new-complaint-heading">
      <div className="section-head">
        <h2 id="new-complaint-heading">Raise a complaint</h2>
        <p className="muted">Report an issue in your room or shared area.</p>
      </div>

      <form className="complaint-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label className="field">
            <span>Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={submitting}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Room number</span>
            <input
              type="text"
              placeholder="e.g. B-204"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              disabled={submitting}
              required
            />
          </label>
        </div>

        <label className="field">
          <span className="field-label-row">
            <span>Description</span>
            <small className="char-count">{description.length}/{MAX_LENGTH}</small>
          </span>
          <textarea
            rows={3}
            placeholder="Describe the problem clearly so maintenance can fix it faster."
            maxLength={MAX_LENGTH}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
            required
          />
        </label>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit complaint'}
          </button>
        </div>
      </form>
    </section>
  );
}
