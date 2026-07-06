const express = require('express');
const router = express.Router();
const Employee = require('../models/employee');

router.get('/', (req, res) => {
  const analytics = Employee.getAnalytics();
  res.json(analytics);
});

router.get('/departments', (req, res) => {
  res.json(Employee.getDepartments());
});

router.get('/countries', (req, res) => {
  res.json(Employee.getCountries());
});

module.exports = router;
