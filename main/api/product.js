const Database = require("better-sqlite3");

const db = new Database("app.db");

const ensureColumn = (tableName, columnName, definition) => {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!columns.some((column) => column.name === columnName)) {
    db.prepare(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`).run();
  }
};

db.prepare(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    categoryId INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    unit TEXT NOT NULL DEFAULT 'plate',
    requireMeasurements TEXT NOT NULL DEFAULT 'No',
    price REAL NOT NULL DEFAULT 0,
    halfPrice REAL NOT NULL DEFAULT 0,
    fullPrice REAL NOT NULL DEFAULT 0,
    options TEXT DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'Active',
    FOREIGN KEY (categoryId) REFERENCES categories(id)
  )
`).run();

ensureColumn("products", "description", "TEXT DEFAULT ''");
ensureColumn("products", "halfPrice", "REAL NOT NULL DEFAULT 0");
ensureColumn("products", "fullPrice", "REAL NOT NULL DEFAULT 0");
ensureColumn("products", "options", "TEXT DEFAULT '[]'");

const normalizeOptions = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

const toNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const hydrateProduct = (product) => ({
  ...product,
  options: normalizeOptions(product.options),
  halfPrice: toNumber(product.halfPrice, 0),
  fullPrice: toNumber(product.fullPrice, toNumber(product.price, 0)),
});

module.exports = {
  getAll: () => {
    return db.prepare("SELECT * FROM products ORDER BY categoryId, name").all().map(hydrateProduct);
  },

  add: (product) => {
    const stmt = db.prepare(`
      INSERT INTO products (
        categoryId,
        name,
        description,
        unit,
        requireMeasurements,
        price,
        halfPrice,
        fullPrice,
        options,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const fullPrice = toNumber(product.fullPrice, toNumber(product.price, 0));
    const halfPrice = toNumber(product.halfPrice, 0);

    stmt.run(
      product.categoryId,
      product.name,
      product.description || "",
      product.unit || "plate",
      product.requireMeasurements || "No",
      fullPrice,
      halfPrice,
      fullPrice,
      JSON.stringify(normalizeOptions(product.options)),
      product.status || "Active"
    );
    return { success: true };
  },

  update: (product) => {
    const stmt = db.prepare(`
      UPDATE products
      SET categoryId = ?,
          name = ?,
          description = ?,
          unit = ?,
          requireMeasurements = ?,
          price = ?,
          halfPrice = ?,
          fullPrice = ?,
          options = ?,
          status = ?
      WHERE id = ?
    `);

    const fullPrice = toNumber(product.fullPrice, toNumber(product.price, 0));
    const halfPrice = toNumber(product.halfPrice, 0);

    stmt.run(
      product.categoryId,
      product.name,
      product.description || "",
      product.unit || "plate",
      product.requireMeasurements || "No",
      fullPrice,
      halfPrice,
      fullPrice,
      JSON.stringify(normalizeOptions(product.options)),
      product.status || "Active",
      product.id
    );
    return { success: true };
  },

  delete: (id) => {
    const stmt = db.prepare("DELETE FROM products WHERE id = ?");
    stmt.run(id);
    return { success: true };
  },
};