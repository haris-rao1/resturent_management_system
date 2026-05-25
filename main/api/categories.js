// CommonJS style
const Database = require("better-sqlite3");

// Create / open SQLite database
const db = new Database("app.db");

// Ensure table exists
db.prepare(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    status TEXT NOT NULL
  )
`).run();

module.exports = {
  getAll: () => {
    return db.prepare("SELECT * FROM categories").all();
  },

  add: (category) => {
    const stmt = db.prepare("INSERT INTO categories (name, status) VALUES (?, ?)");
    stmt.run(category.name, category.status);
    return { success: true };
  },

  update: (category) => {
    const stmt = db.prepare("UPDATE categories SET name = ?, status = ? WHERE id = ?");
    stmt.run(category.name, category.status, category.id);
    return { success: true };
  },

  delete: (id) => {
    const stmt = db.prepare("DELETE FROM categories WHERE id = ?");
    stmt.run(id);
    return { success: true };
  },
};
