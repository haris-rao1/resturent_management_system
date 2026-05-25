const Database = require("better-sqlite3");
const db = new Database("app.db");

function getStats() {
  const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get().count;
  const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get().count;
  const totalCategories = db.prepare("SELECT COUNT(*) as count FROM categories").get().count;

  const totalRevenue = db.prepare("SELECT SUM(total) as sum FROM orders WHERE isPaid = 1").get().sum || 0;
  const totalPending = db.prepare("SELECT SUM(total - paidAmount) as sum FROM orders WHERE isPaid = 0").get().sum || 0;
  const today = new Date().toISOString().split("T")[0];
  const todayOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE billDate = ?").get(today).count;
  const todayRevenue = db.prepare("SELECT SUM(total) as sum FROM orders WHERE billDate = ?").get(today).sum || 0;

  return {
    totalOrders,
    totalProducts,
    totalCategories,
    totalRevenue,
    totalPending,
    todayOrders,
    todayRevenue,
  };
}

function getRecentInvoices(limit = 5) {
  const orders = db.prepare("SELECT * FROM orders ORDER BY createdAt DESC LIMIT ?").all(limit);
  const items = db.prepare("SELECT * FROM order_items").all();

  return orders.map((order) => ({
    ...order,
    items: items.filter((item) => item.orderId === order.id),
  }));
}

function getTopClients(limit = 5) {
  return db.prepare(`
    SELECT customerName AS name, COUNT(*) AS totalOrders, SUM(total) as totalSpent
    FROM orders
    GROUP BY customerName
    ORDER BY totalSpent DESC
    LIMIT ?
  `).all(limit);
}

function getTopItems(limit = 5) {
  return db.prepare(`
    SELECT productName, SUM(quantity) as sold, SUM(total) as revenue
    FROM order_items
    GROUP BY productName
    ORDER BY sold DESC
    LIMIT ?
  `).all(limit);
}

module.exports = {
  getStats,
  getRecentInvoices,
  getTopClients,
  getTopItems,
};