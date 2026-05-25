const Database = require("better-sqlite3");

// Create / open SQLite database
const db = new Database("app.db");


db.prepare(`
  CREATE TABLE IF NOT EXISTS designers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    feePercentage REAL NOT NULL,
    openingBalance REAL DEFAULT 0,
    status TEXT DEFAULT 'Active'
  )
`).run();



function getAllDesigners() {
  return db.prepare("SELECT * FROM designers").all();
}


function addDesigner(designer) {
  return db
    .prepare(
      `INSERT INTO designers (name, phone, feePercentage, openingBalance, status) 
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      designer.name,
      designer.phone || "",
      designer.feePercentage,
      designer.openingBalance || 0,
      designer.status
    );
}

function updateDesigner(designer) {
  return db
    .prepare(
      `UPDATE designers 
       SET name = ?, phone = ?, feePercentage = ?, openingBalance = ?, status = ? 
       WHERE id = ?`
    )
    .run(
      designer.name,
      designer.phone || "",
      designer.feePercentage,
      designer.openingBalance || 0,
      designer.status,
      designer.id
    );
}


function deleteDesigner(id) {
  return db.prepare("DELETE FROM designers WHERE id = ?").run(id);
}


module.exports = {
  getAllDesigners,
  addDesigner,
  updateDesigner,
  deleteDesigner,
};