const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'salary.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(100) UNIQUE NOT NULL,
    department  VARCHAR(50) NOT NULL,
    role        VARCHAR(50) NOT NULL,
    country     VARCHAR(50) NOT NULL,
    salary      DECIMAL(10,2) NOT NULL,
    currency    VARCHAR(10) NOT NULL,
    joined_date DATE NOT NULL,
    status      VARCHAR(20) DEFAULT 'active'
  );

  CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
  CREATE INDEX IF NOT EXISTS idx_employees_country ON employees(country);
  CREATE INDEX IF NOT EXISTS idx_employees_role ON employees(role);
  CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
  CREATE INDEX IF NOT EXISTS idx_employees_name ON employees(name);
`);

module.exports = db;
