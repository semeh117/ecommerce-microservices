const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'users.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

module.exports = {
  createUser: (name, email) => {
    const stmt = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)');
    const result = stmt.run(name, email);
    return db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  },
  getUser: (id) => db.prepare('SELECT * FROM users WHERE id = ?').get(id),
  updateUser: (id, name, email) => {
    db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(name, email, id);
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },
  deleteUser: (id) => {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    return result.changes > 0;
  },
  listUsers: () => db.prepare('SELECT * FROM users').all(),
};