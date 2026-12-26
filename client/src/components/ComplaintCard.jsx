const NEXT_STATUS = {
  Open: 'In Progress',
  'In Progress': 'Resolved',
};

const STATUS_CLASS = {
  Open: 'status-open',
  'In Progress': 'status-progress',
  Resolved: 'status-resolved',
};

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatDate(value) {
  if (!value) return 'Unknown date';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown date' : DATE_FORMAT.format(date);
}

export default function ComplaintCard({ complaint, isWarden, onAdvanceStatus, updating }) {
  const nextStatus = NEXT_STATUS[complaint.status];
  const statusClass = STATUS_CLASS[complaint.status] || '';

  return (
    <article className="card complaint-card">
      <div className="complaint-top">
        <div className="complaint-meta">
          <span className="category-tag">{complaint.category}</span>
          <span className="room-label">Room {complaint.room}</span>
        </div>
        <span className={`status-badge ${statusClass}`}>
          <span className="status-dot" aria-hidden="true" />
          {complaint.status}
        </span>
      </div>

      <p className="complaint-description">{complaint.description}</p>

      <div className="complaint-footer">
        <div className="complaint-details">
          <span>Raised {formatDate(complaint.createdAt)}</span>
          {isWarden && complaint.student?.name && (
            <>
              <span className="meta-sep" aria-hidden="true">•</span>
              <span>By {complaint.student.name}</span>
            </>
          )}
        </div>

        {isWarden && nextStatus && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={updating}
            onClick={() => onAdvanceStatus(complaint._id, nextStatus)}
          >
            {updating ? 'Updating...' : `Mark ${nextStatus}`}
          </button>
        )}
      </div>
    </article>
  );
}
