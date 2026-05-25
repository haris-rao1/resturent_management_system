"use client";

import { useEffect, useState } from "react";

const formatCurrency = (value) => `Rs. ${Number(value || 0).toFixed(0)}`;

export default function DashboardPage() {
  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [topItems, setTopItems] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [statsData, recentData, topItemsData] = await Promise.all([
        window.api.dashboard.getStats(),
        window.api.dashboard.getRecentInvoices(6),
        window.api.dashboard.getTopItems(6),
      ]);

      setStats(statsData || {});
      setRecentOrders(recentData || []);
      setTopItems(topItemsData || []);
    };

    load();
  }, []);

  const statCards = [
    { label: "Orders", value: stats.totalOrders || 0 },
    { label: "Today Orders", value: stats.todayOrders || 0 },
    { label: "Revenue", value: formatCurrency(stats.totalRevenue) },
    { label: "Today Revenue", value: formatCurrency(stats.todayRevenue) },
    { label: "Products", value: stats.totalProducts || 0 },
    { label: "Categories", value: stats.totalCategories || 0 },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/70">Restaurant overview</p>
        <h1 className="mt-2 text-3xl font-black text-white">Daily performance dashboard</h1>
        <p className="mt-2 text-sm text-slate-300">Track orders, revenue, and best-selling dishes from the same data used by the billing screen.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-3xl border border-white/10 bg-slate-950/85 p-5 shadow-2xl">
            <div className="text-sm text-slate-400">{card.label}</div>
            <div className="mt-2 text-3xl font-black text-white">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-5 shadow-2xl">
          <h2 className="text-xl font-bold text-white">Recent Orders</h2>
          <div className="mt-4 overflow-x-auto rounded-3xl border border-white/10">
            <table className="min-w-full text-sm text-slate-200">
              <thead className="bg-white/5 text-left text-slate-300">
                <tr>
                  <th className="px-4 py-3">Bill #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-t border-white/5">
                    <td className="px-4 py-3 font-semibold text-white">{order.billNumber}</td>
                    <td className="px-4 py-3">{order.customerName || "Walk-in"}</td>
                    <td className="px-4 py-3">{order.billDate}</td>
                    <td className="px-4 py-3">{order.status}</td>
                    <td className="px-4 py-3">{formatCurrency(order.total)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-5 shadow-2xl">
          <h2 className="text-xl font-bold text-white">Top Selling Items</h2>
          <div className="mt-4 space-y-3">
            {topItems.map((item) => (
              <div key={item.productName} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white">{item.productName || "Unnamed item"}</div>
                    <div className="text-sm text-slate-400">Sold {item.sold || 0} times</div>
                  </div>
                  <div className="text-right text-sm text-cyan-100">{formatCurrency(item.revenue)}</div>
                </div>
              </div>
            ))}
            {topItems.length === 0 && <div className="text-sm text-slate-400">No sales data yet.</div>}
          </div>
        </section>
      </div>
    </div>
  );
}
