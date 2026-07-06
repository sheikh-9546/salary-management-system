import { useState, useEffect } from 'react';
import { DEPARTMENTS, COUNTRIES, ROLES } from '../services/api';

const CURRENCY_MAP = {
  'United States': 'USD', 'United Kingdom': 'GBP', 'India': 'INR',
  'Germany': 'EUR', 'Canada': 'CAD', 'Australia': 'AUD',
  'Japan': 'JPY', 'Singapore': 'SGD'
};

export default function EmployeeForm({ employee, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: '', email: '', department: 'Engineering', role: 'Mid-Level',
    country: 'United States', salary: '', currency: 'USD',
    joined_date: new Date().toISOString().split('T')[0], status: 'active'
  });
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (employee) {
      setForm({
        name: employee.name,
        email: employee.email,
        department: employee.department,
        role: employee.role,
        country: employee.country,
        salary: employee.salary,
        currency: employee.currency,
        joined_date: employee.joined_date,
        status: employee.status
      });
    }
  }, [employee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'country') {
        updated.currency = CURRENCY_MAP[value] || 'USD';
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSaving(true);
    try {
      await onSave({ ...form, salary: Number(form.salary) });
    } catch (err) {
      setErrors(err.errors || [err.error || 'Failed to save employee']);
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name: 'name', label: 'Full Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'salary', label: 'Salary', type: 'number', required: true },
    { name: 'joined_date', label: 'Joined Date', type: 'date', required: true }
  ];

  const selects = [
    { name: 'department', label: 'Department', options: DEPARTMENTS },
    { name: 'role', label: 'Role', options: ROLES },
    { name: 'country', label: 'Country', options: COUNTRIES },
    { name: 'status', label: 'Status', options: ['active', 'inactive'] }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold">
            {employee ? 'Edit Employee' : 'Add Employee'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              {errors.map((err, i) => (
                <p key={i} className="text-red-600 text-sm">{err}</p>
              ))}
            </div>
          )}

          {fields.map(f => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {f.label} {f.required && <span className="text-red-500">*</span>}
              </label>
              <input
                type={f.type}
                name={f.name}
                value={form[f.name]}
                onChange={handleChange}
                required={f.required}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
            </div>
          ))}

          {selects.map(s => (
            <div key={s.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{s.label}</label>
              <select
                name={s.name}
                value={form[s.name]}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              >
                {s.options.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
            <input
              type="text"
              value={form.currency}
              readOnly
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 border border-gray-300 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
