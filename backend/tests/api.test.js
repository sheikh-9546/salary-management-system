const request = require('supertest');
const path = require('path');
const fs = require('fs');

process.env.DB_PATH = path.join(__dirname, 'test.db');
process.env.NODE_ENV = 'test';

if (fs.existsSync(process.env.DB_PATH)) {
  fs.unlinkSync(process.env.DB_PATH);
}

const app = require('../server');
const db = require('../db/database');

let createdEmployeeId;

beforeAll(() => {
  db.prepare(`
    INSERT INTO employees (name, email, department, role, country, salary, currency, joined_date, status)
    VALUES ('Test User', 'test@acme.com', 'Engineering', 'Senior', 'United States', 95000, 'USD', '2020-01-15', 'active')
  `).run();
});

afterAll(() => {
  db.close();
  if (fs.existsSync(process.env.DB_PATH)) {
    fs.unlinkSync(process.env.DB_PATH);
  }
});

describe('Health Check', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /api/employees', () => {
  test('returns paginated employee list', async () => {
    const res = await request(app).get('/api/employees');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.pagination).toHaveProperty('total');
    expect(res.body.pagination).toHaveProperty('page');
    expect(res.body.pagination).toHaveProperty('totalPages');
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('filters by department', async () => {
    const res = await request(app).get('/api/employees?department=Engineering');
    expect(res.status).toBe(200);
    res.body.data.forEach(emp => {
      expect(emp.department).toBe('Engineering');
    });
  });

  test('filters by country', async () => {
    const res = await request(app).get('/api/employees?country=United States');
    expect(res.status).toBe(200);
    res.body.data.forEach(emp => {
      expect(emp.country).toBe('United States');
    });
  });
});

describe('POST /api/employees', () => {
  test('creates a new employee', async () => {
    const newEmployee = {
      name: 'Jane Doe',
      email: 'jane.doe@acme.com',
      department: 'Marketing',
      role: 'Manager',
      country: 'United Kingdom',
      salary: 85000,
      currency: 'GBP',
      joined_date: '2022-06-01',
      status: 'active'
    };

    const res = await request(app).post('/api/employees').send(newEmployee);
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Jane Doe');
    expect(res.body.id).toBeDefined();
    createdEmployeeId = res.body.id;
  });

  test('rejects missing required fields', async () => {
    const res = await request(app).post('/api/employees').send({ name: 'Incomplete' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeInstanceOf(Array);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('rejects invalid email', async () => {
    const res = await request(app).post('/api/employees').send({
      name: 'Bad Email',
      email: 'not-an-email',
      department: 'HR',
      role: 'Junior',
      country: 'India',
      salary: 50000,
      currency: 'INR',
      joined_date: '2023-01-01'
    });
    expect(res.status).toBe(400);
    expect(res.body.errors).toContain('Invalid email format');
  });
});

describe('GET /api/employees/:id', () => {
  test('returns single employee', async () => {
    const res = await request(app).get('/api/employees/1');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Test User');
  });

  test('returns 404 for non-existent employee', async () => {
    const res = await request(app).get('/api/employees/99999');
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/employees/:id', () => {
  test('updates employee correctly', async () => {
    const res = await request(app)
      .put(`/api/employees/${createdEmployeeId}`)
      .send({ salary: 90000 });
    expect(res.status).toBe(200);
    expect(res.body.salary).toBe(90000);
  });

  test('returns 404 for non-existent employee', async () => {
    const res = await request(app)
      .put('/api/employees/99999')
      .send({ salary: 100000 });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/employees/:id', () => {
  test('deletes employee', async () => {
    const res = await request(app).delete(`/api/employees/${createdEmployeeId}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toContain('deleted');

    const check = await request(app).get(`/api/employees/${createdEmployeeId}`);
    expect(check.status).toBe(404);
  });

  test('returns 404 for non-existent employee', async () => {
    const res = await request(app).delete('/api/employees/99999');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/employees/search', () => {
  test('returns search results', async () => {
    const res = await request(app).get('/api/employees/search?q=Test');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('requires search query', async () => {
    const res = await request(app).get('/api/employees/search');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/analytics', () => {
  test('returns correct analytics structure', async () => {
    const res = await request(app).get('/api/analytics');
    expect(res.status).toBe(200);
    expect(res.body.summary).toHaveProperty('total_employees');
    expect(res.body.byCountry).toBeInstanceOf(Array);
    expect(res.body.byDepartment).toBeInstanceOf(Array);
    expect(res.body.topEarners).toBeInstanceOf(Array);
    expect(res.body.summary.total_employees).toBeGreaterThan(0);
  });

  test('top earners are sorted by salary descending', async () => {
    const res = await request(app).get('/api/analytics');
    const earners = res.body.topEarners;
    for (let i = 1; i < earners.length; i++) {
      expect(earners[i - 1].salary).toBeGreaterThanOrEqual(earners[i].salary);
    }
  });
});

describe('GET /api/departments and /api/countries', () => {
  test('returns departments list', async () => {
    const res = await request(app).get('/api/departments');
    expect(res.status).toBe(200);
    expect(res.body).toBeInstanceOf(Array);
    expect(res.body[0]).toHaveProperty('department');
  });

  test('returns countries list', async () => {
    const res = await request(app).get('/api/countries');
    expect(res.status).toBe(200);
    expect(res.body).toBeInstanceOf(Array);
    expect(res.body[0]).toHaveProperty('country');
  });
});

describe('POST /api/employees/bulk-update', () => {
  test('applies percentage increase', async () => {
    const before = await request(app).get('/api/employees?department=Engineering&limit=1');
    const originalSalary = before.body.data[0].salary;

    const res = await request(app)
      .post('/api/employees/bulk-update')
      .send({ percentage: 10, department: 'Engineering' });
    expect(res.status).toBe(200);
    expect(res.body.updated).toBeGreaterThan(0);

    const after = await request(app).get(`/api/employees/${before.body.data[0].id}`);
    expect(after.body.salary).toBeCloseTo(originalSalary * 1.1, 0);
  });

  test('rejects missing percentage', async () => {
    const res = await request(app).post('/api/employees/bulk-update').send({});
    expect(res.status).toBe(400);
  });
});
