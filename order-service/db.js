const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'orders.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

module.exports = {
  createOrder: (user_id, product, quantity, price) => {
    const stmt = db.prepare('INSERT INTO orders (user_id, product, quantity, price) VALUES (?, ?, ?, ?)');
    const result = stmt.run(user_id, product, quantity, price);
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);
  },
  getOrder: (id) => db.prepare('SELECT * FROM orders WHERE id = ?').get(id),
  listOrders: (user_id) => {
    if (user_id && user_id !== 0)
      return db.prepare('SELECT * FROM orders WHERE user_id = ?').all(user_id);
    return db.prepare('SELECT * FROM orders').all();
  },
  updateStatus: (id, status) => {
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  },
  deleteOrder: (id) => {
    const result = db.prepare('DELETE FROM orders WHERE id = ?').run(id);
    return result.changes > 0;
  },
};