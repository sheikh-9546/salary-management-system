const db = require('../db/database');

const DEPARTMENTS = [
  'Engineering', 'Marketing', 'Sales', 'HR', 'Finance',
  'Operations', 'Legal', 'Product', 'Design', 'Support'
];

const COUNTRIES = [
  { name: 'United States', currency: 'USD' },
  { name: 'United Kingdom', currency: 'GBP' },
  { name: 'India', currency: 'INR' },
  { name: 'Germany', currency: 'EUR' },
  { name: 'Canada', currency: 'CAD' },
  { name: 'Australia', currency: 'AUD' },
  { name: 'Japan', currency: 'JPY' },
  { name: 'Singapore', currency: 'SGD' }
];

const ROLES = [
  'Junior', 'Mid-Level', 'Senior', 'Lead', 'Manager',
  'Director', 'VP', 'Intern', 'Associate', 'Specialist'
];

function buildWhereClause(filters) {
  const conditions = [];
  const params = [];

  if (filters.country) {
    conditions.push('country = ?');
    params.push(filters.country);
  }
  if (filters.department) {
    conditions.push('department = ?');
    params.push(filters.department);
  }
  if (filters.role) {
    conditions.push('role = ?');
    params.push(filters.role);
  }
  if (filters.status) {
    conditions.push('status = ?');
    params.push(filters.status);
  }
  if (filters.search) {
    conditions.push('(name LIKE ? OR email LIKE ?)');
    const term = `%${filters.search}%`;
    params.push(term, term);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, params };
}

function findAll({ page = 1, limit = 20, country, department, role, status, search } = {}) {
  const offset = (page - 1) * limit;
  const { where, params } = buildWhereClause({ country, department, role, status, search });

  const countStmt = db.prepare(`SELECT COUNT(*) as total FROM employees ${where}`);
  const { total } = countStmt.get(...params);

  const stmt = db.prepare(`
    SELECT * FROM employees ${where}
    ORDER BY id ASC
    LIMIT ? OFFSET ?
  `);
  const employees = stmt.all(...params, limit, offset);

  return {
    data: employees,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

function findById(id) {
  return db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
}

function create(employee) {
  const stmt = db.prepare(`
    INSERT INTO employees (name, email, department, role, country, salary, currency, joined_date, status)
    VALUES (@name, @email, @department, @role, @country, @salary, @currency, @joined_date, @status)
  `);
  const result = stmt.run({
    name: employee.name,
    email: employee.email,
    department: employee.department,
    role: employee.role,
    country: employee.country,
    salary: employee.salary,
    currency: employee.currency,
    joined_date: employee.joined_date,
    status: employee.status || 'active'
  });
  return findById(result.lastInsertRowid);
}

function update(id, employee) {
  const existing = findById(id);
  if (!existing) return null;

  const stmt = db.prepare(`
    UPDATE employees SET
      name = @name, email = @email, department = @department,
      role = @role, country = @country, salary = @salary,
      currency = @currency, joined_date = @joined_date, status = @status
    WHERE id = @id
  `);
  stmt.run({
    id,
    name: employee.name ?? existing.name,
    email: employee.email ?? existing.email,
    department: employee.department ?? existing.department,
    role: employee.role ?? existing.role,
    country: employee.country ?? existing.country,
    salary: employee.salary ?? existing.salary,
    currency: employee.currency ?? existing.currency,
    joined_date: employee.joined_date ?? existing.joined_date,
    status: employee.status ?? existing.status
  });
  return findById(id);
}

function remove(id) {
  const existing = findById(id);
  if (!existing) return false;
  db.prepare('DELETE FROM employees WHERE id = ?').run(id);
  return true;
}

function search(query, { page = 1, limit = 20 } = {}) {
  return findAll({ page, limit, search: query });
}

function getDepartments() {
  return db.prepare(`
    SELECT department, COUNT(*) as count
    FROM employees GROUP BY department ORDER BY department
  `).all();
}

function getCountries() {
  return db.prepare(`
    SELECT country, currency, COUNT(*) as count
    FROM employees GROUP BY country, currency ORDER BY country
  `).all();
}

function getAnalytics() {
  const byCountry = db.prepare(`
    SELECT country, currency,
      COUNT(*) as employee_count,
      ROUND(AVG(salary), 2) as avg_salary,
      ROUND(SUM(salary), 2) as total_salary,
      ROUND(MIN(salary), 2) as min_salary,
      ROUND(MAX(salary), 2) as max_salary
    FROM employees WHERE status = 'active'
    GROUP BY country, currency ORDER BY total_salary DESC
  `).all();

  const byDepartment = db.prepare(`
    SELECT department,
      COUNT(*) as employee_count,
      ROUND(AVG(salary), 2) as avg_salary,
      ROUND(SUM(salary), 2) as total_salary
    FROM employees WHERE status = 'active'
    GROUP BY department ORDER BY avg_salary DESC
  `).all();

  const topEarners = db.prepare(`
    SELECT id, name, department, role, country, salary, currency
    FROM employees WHERE status = 'active'
    ORDER BY salary DESC LIMIT 10
  `).all();

  const summary = db.prepare(`
    SELECT
      COUNT(*) as total_employees,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_employees,
      ROUND(AVG(CASE WHEN status = 'active' THEN salary END), 2) as overall_avg_salary,
      ROUND(SUM(CASE WHEN status = 'active' THEN salary ELSE 0 END), 2) as overall_total_salary
    FROM employees
  `).get();

  return { summary, byCountry, byDepartment, topEarners };
}

function bulkUpdateSalary({ percentage, country, department, role }) {
  const { where, params } = buildWhereClause({ country, department, role });
  const multiplier = 1 + percentage / 100;
  const activeFilter = where ? `${where} AND status = 'active'` : "WHERE status = 'active'";

  const stmt = db.prepare(`
    UPDATE employees SET salary = ROUND(salary * ?, 2)
    ${activeFilter}
  `);

  const result = stmt.run(multiplier, ...params);
  return { updated: result.changes };
}

function exportAll(filters = {}) {
  const { where, params } = buildWhereClause(filters);
  return db.prepare(`SELECT * FROM employees ${where} ORDER BY id`).all(...params);
}

function validate(employee, isUpdate = false) {
  const errors = [];
  const required = ['name', 'email', 'department', 'role', 'country', 'salary', 'currency', 'joined_date'];

  if (!isUpdate) {
    for (const field of required) {
      if (!employee[field] && employee[field] !== 0) {
        errors.push(`${field} is required`);
      }
    }
  }

  if (employee.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employee.email)) {
    errors.push('Invalid email format');
  }
  if (employee.salary !== undefined && (isNaN(employee.salary) || employee.salary < 0)) {
    errors.push('Salary must be a positive number');
  }
  if (employee.department && !DEPARTMENTS.includes(employee.department)) {
    errors.push(`Invalid department. Must be one of: ${DEPARTMENTS.join(', ')}`);
  }
  if (employee.country) {
    const validCountry = COUNTRIES.find(c => c.name === employee.country);
    if (!validCountry) {
      errors.push(`Invalid country. Must be one of: ${COUNTRIES.map(c => c.name).join(', ')}`);
    }
  }

  return errors;
}

module.exports = {
  DEPARTMENTS,
  COUNTRIES,
  ROLES,
  findAll,
  findById,
  create,
  update,
  remove,
  search,
  getDepartments,
  getCountries,
  getAnalytics,
  bulkUpdateSalary,
  exportAll,
  validate
};
