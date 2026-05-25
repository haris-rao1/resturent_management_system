"use client";

import { useEffect, useState } from "react";
import ProductEditor from "@/components/product_editor";

export default function AddProductPage() {
  const [categories, setCategories] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const load = async () => {
      const data = await window.api.categories.getAll();
      setCategories(data || []);
    };

    load();
  }, []);

  const handleSubmit = async (product) => {
    await window.api.products.add(product);
    setRefreshKey((current) => current + 1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <div className="mb-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/70">Menu management</p>
        <h1 className="mt-2 text-3xl font-black text-white">Add Menu Item</h1>
        <p className="mt-2 text-sm text-slate-300">Create dishes with half/full pricing and structured option groups for add-ons or spice levels.</p>
      </div>

      <div key={refreshKey} className="rounded-3xl border border-white/10 bg-slate-950/85 p-6 shadow-2xl">
        <ProductEditor
          categories={categories}
          submitLabel="Save Menu Item"
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
