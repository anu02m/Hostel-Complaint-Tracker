const STATUS_CARDS = [
  { key: 'Open', className: 'summary-open' },
  { key: 'In Progress', className: 'summary-progress' },
  { key: 'Resolved', className: 'summary-resolved' },
];

export default function SummaryCards({ complaints }) {
  const counts = complaints.reduce(
    (acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    },
    { Open: 0, 'In Progress': 0, Resolved: 0 },
  );

  return (
    <section className="summary-grid" aria-label="Complaint summary">
      {STATUS_CARDS.map(({ key, className }) => (
        <div key={key} className={`summary-card ${className}`}>
          <span className="summary-label">
            <span className="status-dot" aria-hidden="true" />
            {key}
          </span>
          <strong className="summary-count">{counts[key]}</strong>
        </div>
      ))}
    </section>
  );
}
