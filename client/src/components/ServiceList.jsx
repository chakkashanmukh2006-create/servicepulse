import { Activity, Clock, Pencil, Play, Trash2 } from 'lucide-react';

export function ServiceList({
  services,
  loading,
  checkingIds,
  onRunCheck,
  onEdit,
  onDelete,
  onViewHistory,
  onLoadDemo,
  seeding,
}) {
  if (loading) {
    return <div className="card empty-state">Loading monitored endpoints...</div>;
  }

  if (!services.length) {
    return (
      <div className="card empty-state">
        <p style={{ marginTop: 0 }}>
          No endpoints match your filter. Click <strong>+ Add Service</strong> to monitor your first API.
        </p>
        {onLoadDemo && (
          <button
            type="button"
            className="btn"
            disabled={seeding}
            onClick={onLoadDemo}
          >
            {seeding ? 'Loading Demo Endpoints...' : 'Load Demo Endpoints'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Service</th>
            <th>Status</th>
            <th>Latency</th>
            <th>Last Checked</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {services.map((service) => {
            const isChecking = Boolean(checkingIds[service._id]);

            return (
              <tr key={service._id}>
                <td>
                  <div>
                    <strong>{service.name}</strong>
                  </div>
                  <div className="muted-url">
                    {service.method} • {service.url}
                  </div>
                </td>
                <td>
                  <span className={`badge badge-${service.status}`}>
                    <Activity size={12} />
                    {service.status}
                  </span>
                  {service.status === 'DOWN' && service.lastError && (
                    <div className="down-error" title={service.lastError}>
                      {service.lastError}
                    </div>
                  )}
                </td>
                <td>
                  {service.lastStatusCode && typeof service.lastLatencyMs === 'number'
                    ? `${service.lastStatusCode} • ${service.lastLatencyMs} ms`
                    : typeof service.lastLatencyMs === 'number'
                    ? `${service.lastLatencyMs} ms`
                    : '—'}
                </td>
                <td>
                  {service.lastCheckedAt
                    ? new Date(service.lastCheckedAt).toLocaleTimeString()
                    : 'Never'}
                </td>
                <td>
                  <div className="actions-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isChecking}
                      onClick={() => onRunCheck(service._id)}
                    >
                      <Play size={14} />
                      {isChecking ? 'Checking...' : 'Run Check'}
                    </button>

                    <button
                      type="button"
                      className="btn"
                      onClick={() => onViewHistory(service)}
                    >
                      <Clock size={14} />
                      History
                    </button>

                    <button
                      type="button"
                      className="btn"
                      onClick={() => onEdit(service)}
                      aria-label={`Edit ${service.name}`}
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => onDelete(service)}
                      aria-label={`Delete ${service.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
