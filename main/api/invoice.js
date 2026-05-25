const Database = require("better-sqlite3");
const db = new Database("app.db");

const ensureColumn = (tableName, columnName, definition) => {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!columns.some((column) => column.name === columnName)) {
    db.prepare(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`).run();
  }
};

db.prepare(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    billNumber INTEGER NOT NULL DEFAULT 0,
    billDate TEXT NOT NULL,
    customerName TEXT DEFAULT '',
    tableName TEXT DEFAULT '',
    orderType TEXT DEFAULT 'Dine In',
    paymentMethod TEXT DEFAULT 'Cash',
    status TEXT DEFAULT 'Completed',
    notes TEXT,
    subtotal REAL DEFAULT 0,
    discount REAL DEFAULT 0,
    total REAL,
    paidAmount REAL,
    isPaid INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId INTEGER,
    productId TEXT,
    productName TEXT,
    variant TEXT DEFAULT '',
    optionSummary TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    price REAL,
    quantity INTEGER,
    selectedOptions TEXT DEFAULT '[]',
    total REAL,
    FOREIGN KEY(orderId) REFERENCES orders(id) ON DELETE CASCADE
  )
`).run();

ensureColumn("orders", "billNumber", "INTEGER NOT NULL DEFAULT 0");
ensureColumn("orders", "billDate", "TEXT NOT NULL DEFAULT ''");
ensureColumn("orders", "customerName", "TEXT DEFAULT ''");
ensureColumn("orders", "tableName", "TEXT DEFAULT ''");
ensureColumn("orders", "orderType", "TEXT DEFAULT 'Dine In'");
ensureColumn("orders", "paymentMethod", "TEXT DEFAULT 'Cash'");
ensureColumn("orders", "status", "TEXT DEFAULT 'Completed'");
ensureColumn("orders", "subtotal", "REAL DEFAULT 0");
ensureColumn("orders", "discount", "REAL DEFAULT 0");

ensureColumn("order_items", "variant", "TEXT DEFAULT ''");
ensureColumn("order_items", "optionSummary", "TEXT DEFAULT ''");
ensureColumn("order_items", "notes", "TEXT DEFAULT ''");
ensureColumn("order_items", "selectedOptions", "TEXT DEFAULT '[]'");

const todayString = () => new Date().toISOString().split("T")[0];

const parseItems = (items) => {
  if (Array.isArray(items)) {
    return items;
  }

  if (typeof items === "string" && items.trim()) {
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

const safeNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const nextBillNumberForDate = (billDate) => {
  const result = db
    .prepare("SELECT COALESCE(MAX(billNumber), 0) AS maxBill FROM orders WHERE billDate = ?")
    .get(billDate);

  return (result?.maxBill || 0) + 1;
};

function getAllInvoices() {
  const orders = db.prepare("SELECT * FROM orders ORDER BY billDate DESC, billNumber DESC, createdAt DESC").all();
  const items = db.prepare("SELECT * FROM order_items").all();

  return orders.map((order) => ({
    ...order,
    items: items.filter((item) => item.orderId === order.id).map((item) => ({
      ...item,
      selectedOptions: parseItems(item.selectedOptions),
    })),
  }));
}

const addInvoice = (invoice) => {
  const items = parseItems(invoice.items);
  const billDate = invoice.billDate || invoice.date || todayString();
  const billNumber = safeNumber(invoice.billNumber, nextBillNumberForDate(billDate));
  const subtotal = safeNumber(
    invoice.subtotal,
    items.reduce((sum, item) => sum + safeNumber(item.total), 0)
  );
  const discount = safeNumber(invoice.discount, 0);
  const total = safeNumber(invoice.total, Math.max(subtotal - discount, 0));
  const paidAmount = safeNumber(invoice.paidAmount, total);
  const isPaid = invoice.isPaid !== undefined ? (invoice.isPaid ? 1 : 0) : paidAmount >= total ? 1 : 0;
  const status = invoice.status || (isPaid ? "Paid" : "Pending");

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      billNumber,
      billDate,
      customerName,
      tableName,
      orderType,
      paymentMethod,
      status,
      notes,
      subtotal,
      discount,
      total,
      paidAmount,
      isPaid
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertItem = db.prepare(`
    INSERT INTO order_items (
      orderId,
      productId,
      productName,
      variant,
      optionSummary,
      notes,
      price,
      quantity,
      selectedOptions,
      total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction((payload) => {
    const orderResult = insertOrder.run(
      billNumber,
      billDate,
      payload.customerName || payload.clientName || "",
      payload.tableName || "",
      payload.orderType || "Dine In",
      payload.paymentMethod || "Cash",
      status,
      payload.notes || "",
      subtotal,
      discount,
      total,
      paidAmount,
      isPaid
    );

    for (const item of items) {
      const selectedOptions = parseItems(item.selectedOptions || item.options || []);
      const optionSummary = item.optionSummary || selectedOptions.map((option) => option.label).filter(Boolean).join(", ");

      insertItem.run(
        orderResult.lastInsertRowid,
        item.productId ?? null,
        item.productName || item.name || "",
        item.variant || item.size || "",
        optionSummary,
        item.notes || "",
        safeNumber(item.unitPrice ?? item.price ?? item.rate ?? 0),
        safeNumber(item.quantity ?? item.qty ?? 1, 1),
        JSON.stringify(selectedOptions),
        safeNumber(item.total)
      );
    }

    return {
      orderId: orderResult.lastInsertRowid,
      billNumber,
      billDate,
      total,
    };
  });

  return { success: true, ...transaction(invoice) };
};

function updateInvoice(invoice) {
  const items = parseItems(invoice.items);

  if (!invoice.id) {
    return { success: false, error: "Order id is required" };
  }

  const existingOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(invoice.id);
  if (!existingOrder) {
    return { success: false, error: "Order not found" };
  }

  const billDate = invoice.billDate || invoice.date || existingOrder.billDate;
  const subtotal = safeNumber(
    invoice.subtotal,
    items.reduce((sum, item) => sum + safeNumber(item.total), 0)
  );
  const discount = safeNumber(invoice.discount, existingOrder.discount || 0);
  const total = safeNumber(invoice.total, Math.max(subtotal - discount, 0));
  const paidAmount = safeNumber(invoice.paidAmount, existingOrder.paidAmount || total);
  const isPaid = invoice.isPaid !== undefined ? (invoice.isPaid ? 1 : 0) : paidAmount >= total ? 1 : 0;
  const status = invoice.status || existingOrder.status || (isPaid ? "Paid" : "Pending");

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE orders
      SET billDate = ?,
          customerName = ?,
          tableName = ?,
          orderType = ?,
          paymentMethod = ?,
          status = ?,
          notes = ?,
          subtotal = ?,
          discount = ?,
          total = ?,
          paidAmount = ?,
          isPaid = ?,
          updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      billDate,
      invoice.customerName || invoice.clientName || existingOrder.customerName || "",
      invoice.tableName || existingOrder.tableName || "",
      invoice.orderType || existingOrder.orderType || "Dine In",
      invoice.paymentMethod || existingOrder.paymentMethod || "Cash",
      status,
      invoice.notes || existingOrder.notes || "",
      subtotal,
      discount,
      total,
      paidAmount,
      isPaid,
      invoice.id
    );

    db.prepare("DELETE FROM order_items WHERE orderId = ?").run(invoice.id);

    const stmt = db.prepare(`
      INSERT INTO order_items (
        orderId,
        productId,
        productName,
        variant,
        optionSummary,
        notes,
        price,
        quantity,
        selectedOptions,
        total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of items) {
      const selectedOptions = parseItems(item.selectedOptions || item.options || []);
      stmt.run(
        invoice.id,
        item.productId ?? null,
        item.productName || item.name || "",
        item.variant || item.size || "",
        item.optionSummary || selectedOptions.map((option) => option.label).filter(Boolean).join(", "),
        item.notes || "",
        safeNumber(item.unitPrice ?? item.price ?? item.rate ?? 0),
        safeNumber(item.quantity ?? item.qty ?? 1, 1),
        JSON.stringify(selectedOptions),
        safeNumber(item.total)
      );
    }
  });

  tx();

  return { success: true, total, billDate };
}

function deleteInvoice(id) {
  const deleteItems = db.prepare(`DELETE FROM order_items WHERE orderId = ?`);
  const deleteInvoice = db.prepare(`DELETE FROM orders WHERE id = ?`);

  const transaction = db.transaction((invoiceId) => {
    deleteItems.run(invoiceId);
    deleteInvoice.run(invoiceId);
  });

  return transaction(id);
}

function getNextBillNumber(billDate = todayString()) {
  return { billDate, billNumber: nextBillNumberForDate(billDate) };
}


module.exports = {
  getAllInvoices,
  addInvoice,
  updateInvoice,
  deleteInvoice,
  getNextBillNumber,
};