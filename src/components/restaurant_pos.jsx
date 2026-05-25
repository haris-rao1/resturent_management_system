"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer, Search, Plus, Minus, X } from "lucide-react";
import { PrintInvoice } from "@/components/print_invoice";

const todayString = () => new Date().toISOString().split("T")[0];

const defaultDraft = () => ({
  variant: "Full",
  quantity: 1,
  notes: "",
  groups: {},
});

const formatCurrency = (value) => `Rs. ${Number(value || 0).toFixed(0)}`;

const buildOptionSummary = (groups = {}, options = []) => {
  const pieces = [];

  for (const group of options) {
    const selected = groups[group.name] || [];
    if (selected.length) {
      pieces.push(`${group.name}: ${selected.join(", ")}`);
    }
  }

  return pieces.join(" | ");
};

const getVariantPrice = (product, variant) => {
  const fullPrice = Number(product.fullPrice || product.price || 0);
  const halfPrice = Number(product.halfPrice || 0);

  if (variant === "Half") {
    if (halfPrice > 0) {
      return halfPrice;
    }

    return fullPrice > 0 ? Math.max(Math.round(fullPrice / 2), 1) : 0;
  }

  return fullPrice > 0 ? fullPrice : halfPrice;
};

const getSelectedOptions = (draft, product) => {
  const options = [];

  for (const group of product.options || []) {
    const selectedValues = draft.groups[group.name] || [];

    for (const choice of group.choices || []) {
      if (selectedValues.includes(choice.label)) {
        options.push({
          group: group.name,
          label: choice.label,
          priceDelta: Number(choice.priceDelta || 0),
        });
      }
    }
  }

  return options;
};

const mergeCartItem = (cart, nextItem) => {
  const existingIndex = cart.findIndex((item) => item.key === nextItem.key);
  if (existingIndex === -1) {
    return [...cart, nextItem];
  }

  const updated = [...cart];
  const existing = updated[existingIndex];
  const quantity = existing.quantity + nextItem.quantity;
  updated[existingIndex] = {
    ...existing,
    quantity,
    total: quantity * existing.unitPrice,
  };
  return updated;
};

export default function RestaurantPos({ title = "Restaurant POS", showHeader = true }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [cart, setCart] = useState([]);
  const [draft, setDraft] = useState(defaultDraft());
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [billInfo, setBillInfo] = useState({ billDate: todayString(), billNumber: 1 });
  const [form, setForm] = useState({
    customerName: "",
    tableName: "",
    orderType: "Dine In",
    paymentMethod: "Cash",
    notes: "",
    discount: 0,
    paidAmount: 0,
    status: "Paid",
  });
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState("");

  useEffect(() => {
    const load = async () => {
      const [productData, categoryData, billData] = await Promise.all([
        window.api.products.getAll(),
        window.api.categories.getAll(),
        window.api.invoice.getNextBillNumber(todayString()),
      ]);

      setProducts(productData || []);
      setCategories(categoryData || []);
      setBillInfo(billData || { billDate: todayString(), billNumber: 1 });
    };

    load();
  }, []);

  const visibleProducts = useMemo(() => {
    return (products || []).filter((product) => {
      if ((product.status || "Active") !== "Active") {
        return false;
      }

      const matchesCategory = categoryFilter === "all" || String(product.categoryId) === categoryFilter;
      const matchesSearch =
        search.trim() === "" ||
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        (product.description || "").toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, categoryFilter, search]);

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const discount = Number(form.discount || 0);
  const total = Math.max(subtotal - discount, 0);
  const paidAmount = Number(form.paidAmount || 0);
  const balance = Math.max(total - paidAmount, 0);

  useEffect(() => {
    if (form.status === "Paid") {
      setForm((current) => ({ ...current, paidAmount: total }));
    }
  }, [form.status, total]);

  const addDefaultItem = (product) => {
    const unitPrice = getVariantPrice(product, "Full");
    const nextItem = {
      key: `${product.id}-Full-none`,
      productId: product.id,
      productName: product.name,
      variant: "Full",
      optionSummary: "",
      selectedOptions: [],
      quantity: 1,
      unitPrice,
      total: unitPrice,
      notes: "",
    };

    setCart((current) => mergeCartItem(current, nextItem));
  };

  const openCustomizer = (product) => {
    setSelectedProduct(product);
    setDraft(defaultDraft());
  };

  const confirmSelection = () => {
    if (!selectedProduct) {
      return;
    }

    const selectedOptions = getSelectedOptions(draft, selectedProduct);
    const optionSummary = buildOptionSummary(draft.groups, selectedProduct.options || []);
    const optionDelta = selectedOptions.reduce((sum, item) => sum + Number(item.priceDelta || 0), 0);
    const unitPrice = getVariantPrice(selectedProduct, draft.variant) + optionDelta;
    const quantity = Number(draft.quantity || 1);
    const key = `${selectedProduct.id}-${draft.variant}-${optionSummary}-${draft.notes}`;

    setCart((current) =>
      mergeCartItem(current, {
        key,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        variant: draft.variant,
        optionSummary,
        selectedOptions,
        quantity,
        unitPrice,
        total: unitPrice * quantity,
        notes: draft.notes,
      })
    );

    setSelectedProduct(null);
    setDraft(defaultDraft());
  };

  const toggleMultiChoice = (groupName, choiceLabel) => {
    setDraft((current) => {
      const group = current.groups[groupName] || [];
      const nextValues = group.includes(choiceLabel)
        ? group.filter((value) => value !== choiceLabel)
        : [...group, choiceLabel];

      return {
        ...current,
        groups: {
          ...current.groups,
          [groupName]: nextValues,
        },
      };
    });
  };

  const toggleSingleChoice = (groupName, choiceLabel) => {
    setDraft((current) => ({
      ...current,
      groups: {
        ...current.groups,
        [groupName]: [choiceLabel],
      },
    }));
  };

  const updateCartQuantity = (index, delta) => {
    setCart((current) =>
      current
        .map((item, itemIndex) => {
          if (itemIndex !== index) {
            return item;
          }

          const quantity = Math.max(item.quantity + delta, 1);
          return { ...item, quantity, total: quantity * item.unitPrice };
        })
        .filter(Boolean)
    );
  };

  const removeCartItem = (index) => {
    setCart((current) => current.filter((_, itemIndex) => itemIndex !== index));
  };

  const saveBill = async () => {
    if (!cart.length || saving) {
      return;
    }

    setSaving(true);
    try {
      const payload = {
        billDate: billInfo.billDate || todayString(),
        billNumber: billInfo.billNumber,
        customerName: form.customerName,
        tableName: form.tableName,
        orderType: form.orderType,
        paymentMethod: form.paymentMethod,
        notes: form.notes,
        subtotal,
        discount,
        total,
        paidAmount: form.status === "Paid" ? total : paidAmount,
        isPaid: form.status === "Paid",
        status: form.status,
        items: cart.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          variant: item.variant,
          optionSummary: item.optionSummary,
          selectedOptions: item.selectedOptions,
          notes: item.notes,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.total,
        })),
      };

      const result = await window.api.invoice.addInvoice(payload);
      const savedOrder = {
        ...payload,
        id: result.orderId,
        billNumber: result.billNumber,
        billDate: result.billDate,
        total: result.total,
        subtotal,
        discount,
        paidAmount: payload.paidAmount,
        restaurantName: "Restaurant POS",
      };

      PrintInvoice(savedOrder);
      setSavedToast(`Saved bill #${result.billNumber}`);
      setCart([]);
      setSelectedProduct(null);
      setDraft(defaultDraft());
      setForm((current) => ({
        ...current,
        customerName: "",
        tableName: "",
        notes: "",
        discount: 0,
        paidAmount: 0,
      }));
      const nextBill = await window.api.invoice.getNextBillNumber(todayString());
      setBillInfo(nextBill);
    } finally {
      setSaving(false);
      setTimeout(() => setSavedToast(""), 3000);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8">
      {showHeader && (
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/80">Restaurant billing workspace</p>
            <h1 className="mt-2 text-3xl font-black text-white md:text-5xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">Tap a menu item to add it to the bill, choose half or full portions, attach extras, and print a thermal receipt immediately after saving.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm md:min-w-[280px]">
            <div className="rounded-2xl bg-slate-950/80 p-4 ring-1 ring-white/10">
              <div className="text-slate-400">Bill Date</div>
              <div className="mt-1 text-xl font-bold text-white">{billInfo.billDate}</div>
            </div>
            <div className="rounded-2xl bg-slate-950/80 p-4 ring-1 ring-white/10">
              <div className="text-slate-400">Bill No.</div>
              <div className="mt-1 text-xl font-bold text-white">{billInfo.billNumber}</div>
            </div>
          </div>
        </div>
      )}

      {savedToast && (
        <div className="mb-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {savedToast}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
        <section className="rounded-3xl border border-white/10 bg-slate-950/85 p-4 shadow-2xl">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search dishes, meals or specials"
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/30 focus:bg-white/10"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.map((product) => (
              <div
                key={product.id}
                role="button"
                tabIndex={0}
                onClick={() => addDefaultItem(product)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    addDefaultItem(product);
                  }
                }}
                className="group rounded-3xl border border-white/10 bg-gradient-to-br from-white/8 to-white/4 p-4 text-left transition hover:-translate-y-1 hover:border-cyan-300/30 hover:shadow-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-cyan-200/70">
                      {categories.find((category) => String(category.id) === String(product.categoryId))?.name || "Menu"}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-white">{product.name}</h3>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="rounded-2xl bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-300/20">
                      Tap to add
                    </div>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        openCustomizer(product);
                      }}
                      className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      Customize
                    </button>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 min-h-[40px] text-sm text-slate-300">
                  {product.description || "Freshly prepared menu item ready to add to the bill."}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-200">
                  <div className="rounded-2xl bg-slate-950/60 p-3">
                    <div className="text-slate-400">Half</div>
                    <div className="mt-1 font-semibold">{formatCurrency(product.halfPrice || Math.max(Number(product.fullPrice || product.price || 0) / 2, 0))}</div>
                  </div>
                  <div className="rounded-2xl bg-slate-950/60 p-3">
                    <div className="text-slate-400">Full</div>
                    <div className="mt-1 font-semibold">{formatCurrency(product.fullPrice || product.price || 0)}</div>
                  </div>
                </div>

                {!!(product.options || []).length && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.options.slice(0, 3).map((group) => (
                      <span key={group.name} className="rounded-full bg-white/8 px-3 py-1 text-xs text-slate-200 ring-1 ring-white/10">
                        {group.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {visibleProducts.length === 0 && (
            <div className="rounded-3xl border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
              No active menu items match the current search.
            </div>
          )}
        </section>

        <aside className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Current bill</p>
              <h2 className="text-2xl font-black text-white">#{billInfo.billNumber}</h2>
            </div>
            <div className="rounded-2xl bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-300/20">
              {cart.length} items
            </div>
          </div>

          <div className="space-y-3">
            <input
              value={form.customerName}
              onChange={(event) => setForm((current) => ({ ...current, customerName: event.target.value }))}
              placeholder="Customer name"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={form.tableName}
                onChange={(event) => setForm((current) => ({ ...current, tableName: event.target.value }))}
                placeholder="Table"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              />
              <select
                value={form.orderType}
                onChange={(event) => setForm((current) => ({ ...current, orderType: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
              >
                <option value="Dine In">Dine In</option>
                <option value="Take Away">Take Away</option>
                <option value="Delivery">Delivery</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.paymentMethod}
                onChange={(event) => setForm((current) => ({ ...current, paymentMethod: event.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="UPI">UPI</option>
                <option value="Credit">Credit</option>
              </select>
              <select
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value, paidAmount: event.target.value === "Paid" ? total : current.paidAmount }))}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <textarea
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              placeholder="Kitchen note or special instruction"
              className="min-h-[88px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="mt-4 max-h-[360px] space-y-3 overflow-y-auto pr-1">
            {cart.map((item, index) => (
              <div key={item.key} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white">{item.productName}</div>
                    <div className="text-xs text-slate-400">
                      {item.variant}
                      {item.optionSummary ? ` • ${item.optionSummary}` : ""}
                    </div>
                  </div>
                  <button type="button" onClick={() => removeCartItem(index)} className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white">
                    <X size={16} />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-sm text-slate-200">
                  <div className="inline-flex items-center rounded-full border border-white/10 bg-slate-950/60">
                    <button type="button" onClick={() => updateCartQuantity(index, -1)} className="px-3 py-2 text-slate-200">
                      <Minus size={14} />
                    </button>
                    <span className="min-w-10 px-2 text-center">{item.quantity}</span>
                    <button type="button" onClick={() => updateCartQuantity(index, 1)} className="px-3 py-2 text-slate-200">
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-slate-400">Unit</div>
                    <div className="font-semibold">{formatCurrency(item.unitPrice)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Total</div>
                    <div className="font-semibold text-cyan-100">{formatCurrency(item.total)}</div>
                  </div>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-sm text-slate-400">
                Tap a product to start building the bill.
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Discount</span>
              <input
                type="number"
                min="0"
                value={form.discount}
                onChange={(event) => setForm((current) => ({ ...current, discount: event.target.value }))}
                className="w-28 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-right text-sm text-white outline-none"
              />
            </div>
            <div className="flex items-center justify-between text-lg font-bold text-white">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Paid</span>
              <input
                type="number"
                min="0"
                value={form.paidAmount}
                onChange={(event) => setForm((current) => ({ ...current, paidAmount: event.target.value }))}
                className="w-28 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-right text-sm text-white outline-none"
              />
            </div>
            <div className="flex items-center justify-between text-cyan-100">
              <span>Balance</span>
              <span>{formatCurrency(balance)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={saveBill}
            disabled={!cart.length || saving}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-4 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer size={18} />
            {saving ? "Saving bill..." : "Save and Print Receipt"}
          </button>
        </aside>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-slate-950 p-5 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/70">Customize item</p>
                <h3 className="mt-1 text-2xl font-black">{selectedProduct.name}</h3>
                <p className="text-sm text-slate-300">Choose the portion and any extras before adding to the bill.</p>
              </div>
              <button type="button" onClick={() => setSelectedProduct(null)} className="rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-[0.8fr_1.2fr]">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-slate-200">Portion</p>
                <div className="mt-3 space-y-2">
                  {[
                    { label: "Half", value: "Half" },
                    { label: "Full", value: "Full" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDraft((current) => ({ ...current, variant: option.value }))}
                      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${draft.variant === option.value ? "border-cyan-300/40 bg-cyan-400/15" : "border-white/10 bg-slate-950/40"}`}
                    >
                      <span>{option.label}</span>
                      <span className="text-sm text-slate-300">{formatCurrency(getVariantPrice(selectedProduct, option.value))}</span>
                    </button>
                  ))}
                </div>

                <label className="mt-4 block text-sm font-semibold text-slate-200">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={draft.quantity}
                  onChange={(event) => setDraft((current) => ({ ...current, quantity: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none"
                />

                <label className="mt-4 block text-sm font-semibold text-slate-200">Item note</label>
                <textarea
                  value={draft.notes}
                  onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))}
                  className="mt-2 min-h-[88px] w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none"
                />
              </div>

              <div className="space-y-4">
                {(selectedProduct.options || []).length === 0 && (
                  <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-6 text-slate-300">
                    This item does not have additional extras. Use the portion selector and save to add it to the bill.
                  </div>
                )}

                {(selectedProduct.options || []).map((group) => (
                  <div key={group.name} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-bold">{group.name}</h4>
                        <p className="text-sm text-slate-400">{group.type === "multi" ? "Multiple choices allowed" : "Select one choice"}</p>
                      </div>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-200">
                        {group.type || "single"}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-2 md:grid-cols-2">
                      {(group.choices || []).map((choice) => {
                        const selectedValues = draft.groups[group.name] || [];
                        const isSelected = selectedValues.includes(choice.label);

                        return (
                          <button
                            key={choice.label}
                            type="button"
                            onClick={() =>
                              group.type === "multi"
                                ? toggleMultiChoice(group.name, choice.label)
                                : toggleSingleChoice(group.name, choice.label)
                            }
                            className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${isSelected ? "border-emerald-300/40 bg-emerald-400/15" : "border-white/10 bg-slate-950/40"}`}
                          >
                            <span>{choice.label}</span>
                            <span className="text-sm text-slate-300">{Number(choice.priceDelta || 0) > 0 ? `+${formatCurrency(choice.priceDelta)}` : "Free"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmSelection}
                className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950"
              >
                Add to bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}