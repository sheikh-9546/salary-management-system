import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { analyticsApi, formatSalary } from '../services/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

function StatCard({ label, value, sub }) {
  return (
    <div className="bg-white rounded-xl border p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getAnalytics()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading analytics...</div>;
  }

  if (!data) {
    return <div className="text-center py-20 text-red-400">Failed to load analytics</div>;
  }

  const { summary, byCountry, byDepartment, topEarners } = data;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Salary insights across the organization</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Employees" value={summary.total_employees.toLocaleString()} />
        <StatCard label="Active Employees" value={summary.active_employees.toLocaleString()} />
        <StatCard
          label="Average Salary"
          value={formatSalary(summary.overall_avg_salary)}
          sub="Across active employees"
        />
        <StatCard
          label="Total Payroll"
          value={formatSalary(summary.overall_total_salary)}
          sub="Active employees only"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border p-5">
          <h2 className="text-lg font-semibold mb-4">Average Salary by Department</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byDepartment} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="department" width={90} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatSalary(v)} />
              <Bar dataKey="avg_salary" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="text-lg font-semibold mb-4">Employees by Country</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={byCountry}
                dataKey="employee_count"
                nameKey="country"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ country, employee_count }) => `${country}: ${employee_count}`}
              >
                {byCountry.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-5">
          <h2 className="text-lg font-semibold mb-4">Total Salary by Country</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byCountry}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="country" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
              <YAxis tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(v) => formatSalary(v)} />
              <Bar dataKey="total_salary" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="text-lg font-semibold mb-4">Top 10 Earners</h2>
          <div className="space-y-3">
            {topEarners.map((emp, i) => (
              <div key={emp.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-sm">{emp.name}</p>
                    <p className="text-xs text-gray-400">{emp.department} · {emp.role}</p>
                  </div>
                </div>
                <span className="font-semibold text-sm">{formatSalary(emp.salary, emp.currency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
