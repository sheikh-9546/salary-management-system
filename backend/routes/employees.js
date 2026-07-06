const express = require('express');
const router = express.Router();
const Employee = require('../models/employee');

router.get('/search', (req, res) => {
  const { q, page, limit } = req.query;
  if (!q) {
    return res.status(400).json({ error: 'Search query (q) is required' });
  }
  const result = Employee.search(q, { page: Number(page) || 1, limit: Number(limit) || 20 });
  res.json(result);
});

router.get('/export', (req, res) => {
  const { country, department, role, status } = req.query;
  const employees = Employee.exportAll({ country, department, role, status });

  const headers = ['id', 'name', 'email', 'department', 'role', 'country', 'salary', 'currency', 'joined_date', 'status'];
  const csv = [
    headers.join(','),
    ...employees.map(emp =>
      headers.map(h => {
        const val = emp[h];
        return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
      }).join(',')
    )
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=employees.csv');
  res.send(csv);
});

router.post('/bulk-update', (req, res) => {
  const { percentage, country, department, role } = req.body;
  if (percentage === undefined || isNaN(percentage)) {
    return res.status(400).json({ error: 'percentage is required and must be a number' });
  }
  const result = Employee.bulkUpdateSalary({ percentage, country, department, role });
  res.json({ message: `Updated ${result.updated} employees`, ...result });
});

router.get('/', (req, res) => {
  const { page, limit, country, department, role, status, search } = req.query;
  const result = Employee.findAll({
    page: Number(page) || 1,
    limit: Number(limit) || 20,
    country,
    department,
    role,
    status,
    search
  });
  res.json(result);
});

router.get('/:id', (req, res) => {
  const employee = Employee.findById(Number(req.params.id));
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found' });
  }
  res.json(employee);
});

router.post('/', (req, res) => {
  const errors = Employee.validate(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const countryData = Employee.COUNTRIES.find(c => c.name === req.body.country);
  const employee = Employee.create({
    ...req.body,
    currency: req.body.currency || countryData?.currency || 'USD',
    salary: Number(req.body.salary)
  });
  res.status(201).json(employee);
});

router.put('/:id', (req, res) => {
  const errors = Employee.validate(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const updated = Employee.update(Number(req.params.id), {
    ...req.body,
    salary: req.body.salary !== undefined ? Number(req.body.salary) : undefined
  });
  if (!updated) {
    return res.status(404).json({ error: 'Employee not found' });
  }
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const deleted = Employee.remove(Number(req.params.id));
  if (!deleted) {
    return res.status(404).json({ error: 'Employee not found' });
  }
  res.json({ message: 'Employee deleted successfully' });
});

module.exports = router;
