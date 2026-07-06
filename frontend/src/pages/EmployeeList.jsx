import { useState, useEffect, useCallback } from 'react';
import { employeeApi, DEPARTMENTS, COUNTRIES, ROLES, formatSalary } from '../services/api';
import EmployeeForm from '../components/EmployeeForm';
import Pagination from '../components/Pagination';
import BulkUpdateModal from '../components/BulkUpdateModal';

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ country: '', department: '', role: '', status: '' });
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showBulkUpdate, setShowBulkUpdate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20, ...filters };
      if (search) params.search = search;
      const result = await employeeApi.getAll(params);
      setEmployees(result.data);
      setPagination(result.pagination);
    } catch {
      showToast('Failed to load employees', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, filters, search]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEmployees();
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleSave = async (data) => {
    if (editingEmployee) {
      await employeeApi.update(editingEmployee.id, data);
      showToast('Employee updated successfully');
    } else {
      await employeeApi.create(data);
      showToast('Employee created successfully');
    }
    setShowForm(false);
    setEditingEmployee(null);
    fetchEmployees();
  };

  const handleDelete = async (id) => {
    await employeeApi.delete(id);
    setDeleteConfirm(null);
    showToast('Employee deleted');
    fetchEmployees();
  };

  const handleBulkUpdate = async (data) => {
    const result = await employeeApi.bulkUpdate(data);
    setShowBulkUpdate(false);
    showToast(`Updated ${result.updated} employees`);
    fetchEmployees();
  };

  const handleExport = () => {
    employeeApi.exportCsv(filters);
    showToast('Export started');
  };

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white ${
          toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="text-gray-500 text-sm mt-1">
            {pagination ? `${pagination.total.toLocaleString()} total employees` : 'Loading...'}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
            Export CSV
          </button>
          <button onClick={() => setShowBulkUpdate(true)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
            Bulk Update
          </button>
          <button
            onClick={() => { setEditingEmployee(null); setShowForm(true); }}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700"
          >
            + Add Employee
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border mb-6">
        <div className="p-4 border-b space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
            />
            <button type="submit" className="px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200">
              Search
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'country', label: 'Country', options: COUNTRIES },
              { name: 'department', label: 'Department', options: DEPARTMENTS },
              { name: 'role', label: 'Role', options: ROLES }
            ].map(f => (
              <select
                key={f.name}
                value={filters[f.name]}
                onChange={(e) => handleFilterChange(f.name, e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="">All {f.label}s</option>
                {f.options.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ))}
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Country</th>
                <th className="px-4 py-3 text-right">Salary</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">Loading employees...</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">No employees found</td></tr>
              ) : employees.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{emp.name}</div>
                    <div className="text-gray-400 text-xs">{emp.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{emp.department}</td>
                  <td className="px-4 py-3 text-gray-600">{emp.role}</td>
                  <td className="px-4 py-3 text-gray-600">{emp.country}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatSalary(emp.salary, emp.currency)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      emp.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => { setEditingEmployee(emp); setShowForm(true); }}
                      className="text-primary-600 hover:text-primary-700 font-medium mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(emp)}
                      className="text-red-500 hover:text-red-600 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && <Pagination pagination={pagination} onPageChange={setPage} />}
      </div>

      {showForm && (
        <EmployeeForm
          employee={editingEmployee}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingEmployee(null); }}
        />
      )}

      {showBulkUpdate && (
        <BulkUpdateModal
          onApply={handleBulkUpdate}
          onCancel={() => setShowBulkUpdate(false)}
        />
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-2">Delete Employee?</h3>
            <p className="text-gray-600 text-sm mb-6">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg font-medium hover:bg-red-600"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-300 py-2 rounded-lg font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
