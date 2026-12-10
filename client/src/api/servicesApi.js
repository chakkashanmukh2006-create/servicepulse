const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const details = Array.isArray(data.details) ? `: ${data.details.join(', ')}` : '';
    throw new Error((data.error || `Request failed (${res.status})`) + details);
  }

  return data;
}

export function fetchServices({ status = 'ALL', search = '' } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'ALL') params.set('status', status);
  if (search.trim()) params.set('search', search.trim());
  const query = params.toString();
  return request(`/services${query ? `?${query}` : ''}`);
}

export function createService(payload) {
  return request('/services', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateService(id, payload) {
  return request(`/services/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteService(id) {
  return request(`/services/${id}`, {
    method: 'DELETE',
  });
}

export function runServiceCheck(id) {
  return request(`/services/${id}/check`, {
    method: 'POST',
  });
}

export function runAllServiceChecks() {
  return request('/services/check-all', {
    method: 'POST',
  });
}

export function fetchServiceLogs(id) {
  return request(`/services/${id}/logs`);
}
