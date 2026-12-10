import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { fetchServiceLogs } from '../api/servicesApi.js';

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
            <div className="info-bar">
              <span>Recent Uptime: </span>
              <strong>
                {uptimePercent !== null ? `${uptimePercent}%` : 'No checks yet'}
              </strong>
              <span> ({logs.length} checks)</span>
              <span className="muted-url"> • Expected Status: {service.expectedStatus}, Timeout: {service.timeoutMs} ms</span>
            </div>

            {logs.length === 0 ? (
              <div className="empty-state">No check logs recorded yet. Click Run Check first.</div>
            ) : (
              <>
                <div
                  className="latency-chart"
                  aria-label="Recent check latency bars"
                >
                  {[...logs].reverse().map((log) => {
                    const maxLatency = Math.max(
                      ...logs.map((item) => item.latencyMs || 0),
                      200
                    );
                    const heightPct = Math.max(
                      14,
                      Math.round(((log.latencyMs || 0) / maxLatency) * 100)
                    );

                    return (
                      <div
                        key={log._id}
                        className={`latency-bar latency-bar-${log.status}`}
                        style={{ height: `${heightPct}%` }}
                        title={`${log.status} • ${log.latencyMs} ms at ${new Date(
                          log.checkedAt
                        ).toLocaleTimeString()}`}
                      />
                    );
                  })}
                </div>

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
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
