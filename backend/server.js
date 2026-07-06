const express = require('express');
const cors = require('cors');
const employeeRoutes = require('./routes/employees');
const analyticsRoutes = require('./routes/analytics');

require('./db/database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/employees', employeeRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/departments', (req, res) => {
  const Employee = require('./models/employee');
  res.json(Employee.getDepartments());
});
app.use('/api/countries', (req, res) => {
  const Employee = require('./models/employee');
  res.json(Employee.getCountries());
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
