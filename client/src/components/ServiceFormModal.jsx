import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const INITIAL_FORM = {
  name: '',
  url: '',
  method: 'GET',
  expectedStatus: 200,
  timeoutMs: 3000,
};

export function ServiceFormModal({ isOpen, initialService, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (initialService) {
      setForm({
        name: initialService.name || '',
        url: initialService.url || '',
        method: initialService.method || 'GET',
        expectedStatus: initialService.expectedStatus ?? 200,
        timeoutMs: initialService.timeoutMs ?? 3000,
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setLocalError('');
  }, [initialService, isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    if (!form.name.trim() || !form.url.trim()) {
      setLocalError('Name and URL are required.');
      return;
    }

    try {
      await onSubmit({
        name: form.name.trim(),
        url: form.url.trim(),
        method: form.method,
        expectedStatus: Number(form.expectedStatus),
        timeoutMs: Number(form.timeoutMs),
      });
    } catch (err) {
      setLocalError(err.message);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialService ? 'Edit Endpoint' : 'Add Monitored Endpoint'}</h2>
          <button className="btn" type="button" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {localError && <div className="error-banner">{localError}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="service-name">Service Name</label>
            <input
              id="service-name"
              className="input"
              placeholder="e.g., Auth API Health"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="service-url">Endpoint URL</label>
            <input
              id="service-url"
              className="input"
              placeholder="https://httpbin.org/status/200"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="service-method">Method</label>
              <select
                id="service-method"
                className="select"
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
              >
                <option value="GET">GET</option>
                <option value="HEAD">HEAD</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="service-expected">Expected Status</label>
              <input
                id="service-expected"
                type="number"
                className="input"
                min={100}
                max={599}
                value={form.expectedStatus}
                onChange={(e) => setForm({ ...form, expectedStatus: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="service-timeout">Timeout (ms)</label>
            <input
              id="service-timeout"
              type="number"
              className="input"
              min={500}
              max={10000}
              step={250}
              value={form.timeoutMs}
              onChange={(e) => setForm({ ...form, timeoutMs: e.target.value })}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : initialService ? 'Save Changes' : 'Add Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
