export function SummaryCards({ summary }) {
  const { total = 0, up = 0, degraded = 0, down = 0, avgLatencyMs = null } = summary || {};

  return (
    <div className="summary-grid">
      <div className="card">
        <div className="summary-label">Total Endpoints</div>
        <div className="summary-value">{total}</div>
      </div>

      <div className="card">
        <div className="summary-label">Healthy (UP)</div>
        <div className="summary-value" style={{ color: 'var(--up)' }}>
          {up}
        </div>
      </div>

      <div className="card">
        <div className="summary-label">Degraded / Down</div>
        <div
          className="summary-value"
          style={{ color: down > 0 ? 'var(--down)' : degraded > 0 ? 'var(--degraded)' : 'var(--text)' }}
        >
          {degraded + down}
        </div>
      </div>

      <div className="card">
        <div className="summary-label">Avg Latency</div>
        <div className="summary-value">
          {avgLatencyMs !== null ? `${avgLatencyMs} ms` : '—'}
        </div>
      </div>
    </div>
  );
}
