const { faker } = require('@faker-js/faker');
const db = require('./db/database');
const { DEPARTMENTS, COUNTRIES, ROLES } = require('./models/employee');

const TOTAL = Number(process.env.SEED_COUNT) || 10000;

function salaryForRole(role, country) {
  const base = {
    'Intern': [25000, 45000],
    'Junior': [40000, 65000],
    'Associate': [50000, 75000],
    'Mid-Level': [60000, 90000],
    'Specialist': [65000, 95000],
    'Senior': [80000, 120000],
    'Lead': [95000, 140000],
    'Manager': [100000, 160000],
    'Director': [130000, 200000],
    'VP': [180000, 350000]
  };

  const [min, max] = base[role] || [50000, 100000];
  const multiplier = {
    'India': 0.3, 'United Kingdom': 0.85, 'Germany': 0.9,
    'Canada': 0.95, 'Australia': 1.0, 'Japan': 1.1,
    'Singapore': 1.15, 'United States': 1.0
  };
  const m = multiplier[country] || 1;
  return Math.round(faker.number.float({ min: min * m, max: max * m, fractionDigits: 2 }) * 100) / 100;
}

function seed() {
  const existing = db.prepare('SELECT COUNT(*) as count FROM employees').get();
  if (existing.count >= TOTAL) {
    console.log(`Database already has ${existing.count} employees. Skipping seed.`);
    console.log('To re-seed, delete salary.db and run again.');
    return;
  }

  if (existing.count > 0) {
    console.log(`Clearing ${existing.count} existing records...`);
    db.prepare('DELETE FROM employees').run();
  }

  console.log(`Seeding ${TOTAL} employees...`);
  const start = Date.now();

  const insert = db.prepare(`
    INSERT INTO employees (name, email, department, role, country, salary, currency, joined_date, status)
    VALUES (@name, @email, @department, @role, @country, @salary, @currency, @joined_date, @status)
  `);

  const insertMany = db.transaction((employees) => {
    for (const emp of employees) {
      insert.run(emp);
    }
  });

  const batchSize = 500;
  for (let i = 0; i < TOTAL; i += batchSize) {
    const batch = [];
    for (let j = 0; j < batchSize && i + j < TOTAL; j++) {
      const country = faker.helpers.arrayElement(COUNTRIES);
      const role = faker.helpers.arrayElement(ROLES);
      const idx = i + j;
      batch.push({
        name: faker.person.fullName(),
        email: `emp${idx}.${faker.internet.email().toLowerCase()}`,
        department: faker.helpers.arrayElement(DEPARTMENTS),
        role,
        country: country.name,
        salary: salaryForRole(role, country.name),
        currency: country.currency,
        joined_date: faker.date.between({ from: '2015-01-01', to: '2025-12-31' }).toISOString().split('T')[0],
        status: faker.helpers.weightedArrayElement([
          { weight: 9, value: 'active' },
          { weight: 1, value: 'inactive' }
        ])
      });
    }
    insertMany(batch);
    process.stdout.write(`\r  Progress: ${Math.min(i + batchSize, TOTAL)}/${TOTAL}`);
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\nSeeded ${TOTAL} employees in ${elapsed}s`);

  const stats = db.prepare(`
    SELECT COUNT(*) as total,
      COUNT(DISTINCT country) as countries,
      COUNT(DISTINCT department) as departments
    FROM employees
  `).get();
  console.log(`Stats: ${stats.total} employees, ${stats.countries} countries, ${stats.departments} departments`);
}

seed();
