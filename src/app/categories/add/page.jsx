'use client'
import { useEffect, useState } from "react";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ id: null, name: "", status: "Active" });

  // ✅ Load categories
  const loadCategories = async () => {
    const data = await window.api.categories.getAll();
    setCategories(data);
  };

  useEffect(() => {
    setTimeout(() => {
      loadCategories();
    }, 500); // wait 0.5s to ensure IPC handlers are ready
  }, []);

  // ✅ Add / Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.id) {
      await window.api.categories.update(form);
    } else {
      await window.api.categories.add(form);
    }
    setForm({ id: null, name: "", status: "Active" });
    loadCategories();
  };

  // ✅ Delete
  const handleDelete = async (id) => {
    await window.api.categories.delete(id);
    loadCategories();
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-extrabold mb-6 text-gray-800">
        📂 Product Categories
      </h1>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-lg p-5 mb-6 flex items-center gap-4"
      >
        <input
          type="text"
          placeholder="Category Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="border border-gray-300 p-2 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />

        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="Active">✅ Active</option>
          <option value="Inactive">⛔ Inactive</option>
        </select>

        <button className="bg-blue-600 hover:bg-blue-700 transition text-white px-5 py-2 rounded-lg font-semibold">
          {form.id ? "Update" : "Add"}
        </button>
      </form>

      {/* Table */}
      <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-100 text-left text-gray-700">
              <th className="p-3 border">#</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Status</th>
              <th className="p-3 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.length > 0 ? (
              categories.map((c, index) => (
                <tr
                  key={c.id}
                  className="hover:bg-gray-100 transition border-b"
                >
                  <td className="p-3 border">{index + 1}</td>
                  <td className="p-3 border font-medium text-gray-800">{c.name}</td>
                  <td className="p-3 border">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        c.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3 border space-x-2">
                    <button
                      className="bg-yellow-500 hover:bg-yellow-600 transition text-white px-3 py-1 rounded-lg"
                      onClick={() => setForm(c)}
                    >
                      ✏ Edit
                    </button>
                    <button
                      className="bg-red-600 hover:bg-red-700 transition text-white px-3 py-1 rounded-lg"
                      onClick={() => handleDelete(c.id)}
                    >
                      🗑 Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center p-5 text-gray-500 italic"
                >
                  No categories found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}