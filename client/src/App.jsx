import { useCallback, useEffect, useState } from 'react';
import { Activity, Plus, RefreshCw, Timer } from 'lucide-react';
import {
  createService,
  deleteService,
  fetchServices,
  runAllServiceChecks,
  runServiceCheck,
  updateService,
} from './api/servicesApi.js';
import { SummaryCards } from './components/SummaryCards.jsx';
import { ServiceList } from './components/ServiceList.jsx';
import { ServiceFormModal } from './components/ServiceFormModal.jsx';
import { HistoryModal } from './components/HistoryModal.jsx';

const DEMO_ENDPOINTS = [
  {
    name: 'JSONPlaceholder API',
    url: 'https://jsonplaceholder.typicode.com/todos/1',
    method: 'GET',
    expectedStatus: 200,
    timeoutMs: 3000,
  },
  {
    name: 'HTTPBin Healthy',
    url: 'https://httpbin.org/status/200',
    method: 'GET',
    expectedStatus: 200,
    timeoutMs: 3000,
  },
  {
    name: 'HTTPBin Failure (500)',
    url: 'https://httpbin.org/status/500',
    method: 'GET',
    expectedStatus: 200,
    timeoutMs: 3000,
  },
  {
    name: 'HTTPBin Slow Timeout',
    url: 'https://httpbin.org/delay/5',
    method: 'GET',
    expectedStatus: 200,
    timeoutMs: 2000,
  },
];

export default function App() {
  const [services, setServices] = useState([]);
  const [summary, setSummary] = useState({});
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkingIds, setCheckingIds] = useState({});
  const [checkingAll, setCheckingAll] = useState(false);
  const [autoCheck, setAutoCheck] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [historyService, setHistoryService] = useState(null);

  const loadServices = useCallback(async () => {
    setError('');
    try {
      const data = await fetchServices({ status: statusFilter, search });
      setServices(data.services || []);
      setSummary(data.summary || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleCheckAll = useCallback(async () => {
    setError('');
    setCheckingAll(true);
    try {
      await runAllServiceChecks();
      await loadServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingAll(false);
    }
  }, [loadServices]);

  useEffect(() => {
    if (!autoCheck) return;
    const timer = setInterval(() => {
      handleCheckAll();
    }, 30000);
    return () => clearInterval(timer);
  }, [autoCheck, handleCheckAll]);

  async function handleSaveService(payload) {
    setSubmitting(true);
    try {
      if (editingService) {
        await updateService(editingService._id, payload);
      } else {
        await createService(payload);
      }
      setFormOpen(false);
      setEditingService(null);
      await loadServices();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRunCheck(id) {
    setError('');
    setCheckingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await runServiceCheck(id);
      await loadServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingIds((prev) => ({ ...prev, [id]: false }));
    }
  }

  async function handleLoadDemo() {
    setError('');
    setSeeding(true);
    try {
      await Promise.all(DEMO_ENDPOINTS.map((ep) => createService(ep)));
      await runAllServiceChecks();
      await loadServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  }

  async function handleDelete(service) {
    if (!window.confirm(`Delete "${service.name}" and its check history?`)) return;
    setError('');
    try {
      await deleteService(service._id);
      await loadServices();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div className="title-group">
          <h1>
            <Activity size={26} color="#3b82f6" />
            ServicePulse
          </h1>
          <p>API &amp; Microservice Health, Latency &amp; Uptime Monitor</p>
        </div>

        <div className="actions-row">
          <button
            type="button"
            className={`btn ${autoCheck ? 'btn-active' : ''}`}
            disabled={services.length === 0}
            onClick={() => setAutoCheck((prev) => !prev)}
          >
            <Timer size={15} />
            {autoCheck ? 'Auto-Check: 30s ON' : 'Auto-Check: OFF'}
          </button>

          <button
            type="button"
            className="btn"
            disabled={checkingAll || services.length === 0}
            onClick={handleCheckAll}
          >
            <RefreshCw size={15} />
            {checkingAll ? 'Checking All...' : 'Check All'}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingService(null);
              setFormOpen(true);
            }}
          >
            <Plus size={16} />
            Add Service
          </button>
        </div>
      </header>

      <SummaryCards summary={summary} />

      <div className="toolbar">
        <input
          className="input input-search"
          placeholder="Search by service name or URL..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="UP">UP</option>
          <option value="DEGRADED">DEGRADED</option>
          <option value="DOWN">DOWN</option>
          <option value="PENDING">PENDING</option>
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <ServiceList
        services={services}
        loading={loading}
        checkingIds={checkingIds}
        onRunCheck={handleRunCheck}
        onEdit={(svc) => {
          setEditingService(svc);
          setFormOpen(true);
        }}
        onDelete={handleDelete}
        onViewHistory={(svc) => setHistoryService(svc)}
        onLoadDemo={!search && statusFilter === 'ALL' ? handleLoadDemo : null}
        seeding={seeding}
      />

      <ServiceFormModal
        isOpen={formOpen}
        initialService={editingService}
        submitting={submitting}
        onClose={() => {
          setFormOpen(false);
          setEditingService(null);
        }}
        onSubmit={handleSaveService}
      />

      <HistoryModal
        service={historyService}
        onClose={() => setHistoryService(null)}
      />
    </div>
  );
}
