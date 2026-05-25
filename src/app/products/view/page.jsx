"use client";

import { useEffect, useMemo, useState } from "react";
import ProductEditor from "@/components/product_editor";

export default function ViewProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState(null);

  const loadData = async () => {
    const [productData, categoryData] = await Promise.all([
      window.api.products.getAll(),
      window.api.categories.getAll(),
    ]);

    setProducts(productData || []);
    setCategories(categoryData || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        search.trim() === "" ||
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        (product.description || "").toLowerCase().includes(search.toLowerCase());

      const matchesCategory = categoryFilter === "all" || String(product.categoryId) === categoryFilter;
      const matchesStatus = statusFilter === "all" || product.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this menu item?")) {
      return;
    }

    await window.api.products.delete(id);
    loadData();
  };

  const handleSave = async (product) => {
    await window.api.products.update(product);
    setEditingProduct(null);
    loadData();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/70">Menu inventory</p>
        <h1 className="mt-2 text-3xl font-black text-white">View and Manage Menu Items</h1>
        <p className="mt-2 text-sm text-slate-300">Review active menu items, edit prices or options, and keep the restaurant menu in sync with the POS screen.</p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/85 p-5 shadow-2xl">
        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by item name or description"
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          />
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
          >
            <option value="all">All status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-white/10">
          <table className="min-w-full border-collapse text-sm text-slate-200">
            <thead className="bg-white/5 text-left text-slate-300">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Half</th>
                <th className="px-4 py-3">Full</th>
                <th className="px-4 py-3">Options</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-t border-white/5 hover:bg-white/5">
                  <td className="px-4 py-4 font-semibold text-white">
                    {product.name}
                    <div className="mt-1 text-xs font-normal text-slate-400">{product.description || "No description added"}</div>
                  </td>
                  <td className="px-4 py-4">{categories.find((category) => String(category.id) === String(product.categoryId))?.name || "-"}</td>
                  <td className="px-4 py-4">Rs. {Number(product.halfPrice || 0).toFixed(0)}</td>
                  <td className="px-4 py-4">Rs. {Number(product.fullPrice || product.price || 0).toFixed(0)}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      {(product.options || []).length === 0 ? (
                        <span className="text-slate-500">No extras</span>
                      ) : (
                        product.options.map((group) => (
                          <span key={group.name} className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100 ring-1 ring-cyan-300/20">
                            {group.name}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${product.status === "Active" ? "bg-emerald-400/15 text-emerald-100" : "bg-red-400/15 text-red-100"}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        className="rounded-2xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No menu items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-2xl">
            <div className="mb-4">
              <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/70">Edit menu item</p>
              <h2 className="mt-2 text-2xl font-black text-white">{editingProduct.name}</h2>
            </div>

            <ProductEditor
              initialValue={editingProduct}
              categories={categories}
              submitLabel="Update Menu Item"
              onSubmit={handleSave}
              onCancel={() => setEditingProduct(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}