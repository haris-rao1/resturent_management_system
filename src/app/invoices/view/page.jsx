"use client";

import { useEffect, useMemo, useState } from "react";
import { PrintInvoice } from "@/components/print_invoice";

const formatCurrency = (value) => `Rs. ${Number(value || 0).toFixed(0)}`;

export default function ViewOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewingOrder, setViewingOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [editForm, setEditForm] = useState(null);

  const fetchOrders = async () => {
    const data = await window.api.invoice.getAll();
    setOrders(data || []);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        search.trim() === "" ||
        String(order.billNumber).includes(search) ||
        (order.customerName || "").toLowerCase().includes(search.toLowerCase()) ||
        (order.tableName || "").toLowerCase().includes(search.toLowerCase()) ||
        (order.billDate || "").includes(search);

      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this bill?")) {
      return;
    }

    await window.api.invoice.deleteInvoice(id);
    fetchOrders();
  };

  const handleEdit = (order) => {
    setEditingOrder(order);
    setEditForm({
      ...order,
      items: order.items || [],
      paidAmount: order.paidAmount || 0,
    });
  };

  const handleUpdate = async () => {
    if (!editForm) {
      return;
    }

    await window.api.invoice.updateInvoice({
      ...editForm,
      items: editForm.items,
      paidAmount: Number(editForm.paidAmount || 0),
      total: Number(editForm.total || 0),
      discount: Number(editForm.discount || 0),
      isPaid: editForm.status === "Paid" || Number(editForm.paidAmount || 0) >= Number(editForm.total || 0),
    });

    setEditingOrder(null);
    setEditForm(null);
    fetchOrders();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/70">Bill history</p>
        <h1 className="mt-2 text-3xl font-black text-white">All Bills</h1>
        <p className="mt-2 text-sm text-slate-300">Search and print bills, review what was ordered, and update order status or payment when needed.</p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/85 p-5 shadow-2xl">
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search bill number, customer, table or date"
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          >
            <option value="all">All statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-white/10">
          <table className="min-w-full text-sm text-slate-200">
            <thead className="bg-white/5 text-left text-slate-300">
              <tr>
                <th className="px-4 py-3">Bill #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Table</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-t border-white/5 hover:bg-white/5">
                  <td className="px-4 py-4 font-semibold text-white">{order.billNumber}</td>
                  <td className="px-4 py-4">{order.customerName || "Walk-in"}</td>
                  <td className="px-4 py-4">{order.tableName || "-"}</td>
                  <td className="px-4 py-4">{order.billDate}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${order.status === "Paid" ? "bg-emerald-400/15 text-emerald-100" : "bg-amber-400/15 text-amber-100"}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">{formatCurrency(order.total)}</td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingOrder(order)}
                        className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => PrintInvoice(order)}
                        className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-100"
                      >
                        Print
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(order)}
                        className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(order.id)}
                        className="rounded-2xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No bills found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/70">Bill detail</p>
                <h2 className="mt-2 text-2xl font-black text-white">Bill #{viewingOrder.billNumber}</h2>
                <p className="text-sm text-slate-400">{viewingOrder.billDate} · {viewingOrder.customerName || "Walk-in"}</p>
              </div>
              <button type="button" onClick={() => setViewingOrder(null)} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white">
                Close
              </button>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                <div className="text-slate-400">Order type</div>
                <div className="mt-1 font-semibold text-white">{viewingOrder.orderType}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                <div className="text-slate-400">Payment</div>
                <div className="mt-1 font-semibold text-white">{viewingOrder.paymentMethod}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                <div className="text-slate-400">Status</div>
                <div className="mt-1 font-semibold text-white">{viewingOrder.status}</div>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto rounded-3xl border border-white/10">
              <table className="min-w-full text-sm text-slate-200">
                <thead className="bg-white/5 text-left text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Variant</th>
                    <th className="px-4 py-3">Options</th>
                    <th className="px-4 py-3">Qty</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {viewingOrder.items?.map((item, index) => (
                    <tr key={`${item.id || index}`} className="border-t border-white/5">
                      <td className="px-4 py-3 text-white">{item.productName}</td>
                      <td className="px-4 py-3">{item.variant || "-"}</td>
                      <td className="px-4 py-3">{item.optionSummary || "-"}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3">{formatCurrency(item.price)}</td>
                      <td className="px-4 py-3">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3 text-sm text-slate-200">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">Subtotal: {formatCurrency(viewingOrder.subtotal || viewingOrder.total)}</div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">Discount: {formatCurrency(viewingOrder.discount)}</div>
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-3 font-bold text-cyan-100">Total: {formatCurrency(viewingOrder.total)}</div>
            </div>
          </div>
        </div>
      )}

      {editingOrder && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/70">Edit bill</p>
                <h2 className="mt-2 text-2xl font-black text-white">Bill #{editForm.billNumber}</h2>
              </div>
              <button type="button" onClick={() => { setEditingOrder(null); setEditForm(null); }} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white">
                Close
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <input
                value={editForm.customerName || ""}
                onChange={(event) => setEditForm((current) => ({ ...current, customerName: event.target.value }))}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                placeholder="Customer name"
              />
              <input
                value={editForm.tableName || ""}
                onChange={(event) => setEditForm((current) => ({ ...current, tableName: event.target.value }))}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                placeholder="Table"
              />
              <select
                value={editForm.status || "Pending"}
                onChange={(event) => setEditForm((current) => ({ ...current, status: event.target.value }))}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
              <select
                value={editForm.paymentMethod || "Cash"}
                onChange={(event) => setEditForm((current) => ({ ...current, paymentMethod: event.target.value }))}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="UPI">UPI</option>
                <option value="Credit">Credit</option>
              </select>
              <textarea
                value={editForm.notes || ""}
                onChange={(event) => setEditForm((current) => ({ ...current, notes: event.target.value }))}
                className="min-h-[110px] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none md:col-span-2"
                placeholder="Internal notes"
              />
            </div>

            <div className="mt-5 overflow-x-auto rounded-3xl border border-white/10">
              <table className="min-w-full text-sm text-slate-200">
                <thead className="bg-white/5 text-left text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Qty</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {editForm.items?.map((item, index) => (
                    <tr key={`${item.id || index}`} className="border-t border-white/5">
                      <td className="px-4 py-3 text-white">{item.productName}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3">{formatCurrency(item.price)}</td>
                      <td className="px-4 py-3">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex flex-col gap-3 md:flex-row md:justify-end">
              <button type="button" onClick={() => { setEditingOrder(null); setEditForm(null); }} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white">
                Cancel
              </button>
              <button type="button" onClick={handleUpdate} className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
