const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw error;
  }
  if (res.headers.get('content-type')?.includes('text/csv')) {
    return res;
  }
  return res.json();
}

export const employeeApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/employees?${query}`);
  },
  getById: (id) => request(`/employees/${id}`),
  create: (data) => request('/employees', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
  search: (q, params = {}) => {
    const query = new URLSearchParams({ q, ...params }).toString();
    return request(`/employees/search?${query}`);
  },
  bulkUpdate: (data) => request('/employees/bulk-update', { method: 'POST', body: JSON.stringify(data) }),
  exportCsv: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/employees/export?${query}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employees.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
};

export const analyticsApi = {
  getAnalytics: () => request('/analytics'),
  getDepartments: () => request('/departments'),
  getCountries: () => request('/countries')
};

export const DEPARTMENTS = [
  'Engineering', 'Marketing', 'Sales', 'HR', 'Finance',
  'Operations', 'Legal', 'Product', 'Design', 'Support'
];

export const COUNTRIES = [
  'United States', 'United Kingdom', 'India', 'Germany',
  'Canada', 'Australia', 'Japan', 'Singapore'
];

export const ROLES = [
  'Junior', 'Mid-Level', 'Senior', 'Lead', 'Manager',
  'Director', 'VP', 'Intern', 'Associate', 'Specialist'
];

export function formatSalary(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}
