// db/clients.js
const Database = require("better-sqlite3");
const db = new Database("app.db");

// Create table if not exists
db.prepare(
  `
  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    openingBalance REAL DEFAULT 0,
    status TEXT DEFAULT 'Active',
    productPrices TEXT DEFAULT '{}',
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
  )
`
).run();

function getAllClients() {
  return db.prepare("SELECT * FROM clients").all();
}

function addClient(client) {
  return db
    .prepare(
      `INSERT INTO clients (name, phone, email, address, openingBalance, status) 
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      client.name,
      client.phone || "",
      client.email || "",
      client.address || "",
      client.openingBalance || 0,
      client.status || "Active"
    );
}

function updateClient(client) {
  return db
    .prepare(
      `UPDATE clients 
       SET name=?, phone=?, email=?, address=?, openingBalance=?, status=? 
       WHERE id=?`
    )
    .run(
      client.name,
      client.phone || "",
      client.email || "",
      client.address || "",
      client.openingBalance || 0,
      client.status,
      client.id
    );
}

function deleteClient(id) {
  return db.prepare("DELETE FROM clients WHERE id=?").run(id);
}

function getClientById(id) {
  const client = db.prepare("SELECT * FROM clients WHERE id = ?").get(id);

  if (client) {
    // Get all unpaid invoices of this client
    const unpaidInvoices = db
      .prepare("SELECT * FROM invoices WHERE clientId = ? AND isPaid = 0")
      .all(id);

    // For each invoice, get its items
    for (let invoice of unpaidInvoices) {
      invoice.items = db
        .prepare("SELECT * FROM invoice_items WHERE invoiceId = ?")
        .all(invoice.id);
    }

    client.unpaidInvoices = unpaidInvoices;
  }

  return client;
}

function updatePayment({ clientId, paidAmount }) {
  console.log("Updating payment for client ID:", clientId, "with amount:", paidAmount);
  const client = db.prepare("SELECT * FROM clients WHERE id = ?").get(clientId);
  if (!client) {
    throw new Error("Client not found");
  }

  let remainingAmount = paidAmount;

  // Apply payment to unpaid invoices
  const unpaidInvoices = db
    .prepare("SELECT * FROM invoices WHERE clientId = ? AND isPaid = 0 ORDER BY date")
    .all(clientId);

  for (let invoice of unpaidInvoices) {
    if (remainingAmount <= 0) break;

    const invoiceTotal = invoice.total; // ✅ changed from totalAmount to total
    const alreadyPaid = invoice.paidAmount || 0;
    const balance = invoiceTotal - alreadyPaid;

    if (remainingAmount >= balance) {
      // Full payment → mark invoice as paid
      db.prepare(
        "UPDATE invoices SET paidAmount = ?, isPaid = 1 WHERE id = ?"
      ).run(invoiceTotal, invoice.id);

      remainingAmount -= balance;
    } else {
      // Partial payment
      db.prepare(
        "UPDATE invoices SET paidAmount = paidAmount + ? WHERE id = ?"
      ).run(remainingAmount, invoice.id);

      remainingAmount = 0;
    }
  }

  // ✅ Subtract from client.openingBalance
  db.prepare(
    "UPDATE clients SET openingBalance = openingBalance - ? WHERE id = ?"
  ).run(paidAmount, clientId);

  return { message: "Payment processed successfully" };
}


module.exports = {
  getAllClients,
  addClient,
  updateClient,
  deleteClient,
  getClientById,
  updatePayment,
};
