import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { fetchServiceLogs } from '../api/servicesApi.js';

/**
 * TODO(Code0 - Task 3):
 * Enhance this modal with Code0:
 * - Display a clean summary bar (Uptime %, total checks shown, expected status, timeout)
 * - Render a clean table of the last 20 logs (Timestamp, Status badge, HTTP Code, Latency, Error Message)
 * - Handle loading and error states cleanly.
 */
export function HistoryModal({ service, onClose }) {
  const [logs, setLogs] = useState([]);
  const [uptimePercent, setUptimePercent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!service) return;

    let cancelled = false;
    setLoading(true);
    setError('');

    fetchServiceLogs(service._id)
      .then((data) => {
        if (cancelled) return;
        setLogs(data.logs || []);
        setUptimePercent(data.uptimePercent);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [service]);

  if (!service) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{service.name} — Check History</h2>
            <div className="muted-url">{service.url}</div>
          </div>
          <button className="btn" type="button" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="empty-state">Loading check history...</div>
        ) : (
          <div>
            <p style={{ marginTop: 0, color: 'var(--muted)' }}>
              Recent Uptime:{' '}
              <strong style={{ color: 'var(--text)' }}>
                {uptimePercent !== null ? `${uptimePercent}%` : 'No checks yet'}
              </strong>{' '}
              ({logs.length} checks)
            </p>

            {logs.length === 0 ? (
              <div className="empty-state">No check logs recorded yet. Click Run Check first.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Code</th>
                      <th>Latency</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log._id}>
                        <td>{new Date(log.checkedAt).toLocaleTimeString()}</td>
                        <td>
                          <span className={`badge badge-${log.status}`}>{log.status}</span>
                        </td>
                        <td>{log.statusCode ?? '—'}</td>
                        <td>{log.latencyMs} ms</td>
                        <td className="muted-url">{log.errorMessage || 'OK'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
