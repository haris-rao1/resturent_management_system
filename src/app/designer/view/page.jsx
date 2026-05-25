'use client'
import { useEffect, useState } from "react";

export default function ViewDesigners() {
  const [designers, setDesigners] = useState([]);
  const [editingDesigner, setEditingDesigner] = useState(null);
  const [form, setForm] = useState({});

  // ✅ Load designers from DB
  const loadDesigners = async () => {
    const data = await window.api.designers.getAll();
    setDesigners(data);
  };

  useEffect(() => {
    loadDesigners();
  }, []);

  // ✅ Delete designer
  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this designer?")) {
      await window.api.designers.delete(id);
      loadDesigners();
    }
  };

  // ✅ Start editing
  const handleEdit = (designer) => {
    setEditingDesigner(designer.id);
    setForm({ ...designer });
  };

  // ✅ Cancel editing
  const handleCancel = () => {
    setEditingDesigner(null);
    setForm({});
  };

  // ✅ Save update
  const handleSave = async () => {
    await window.api.designers.update(form);
    setEditingDesigner(null);
    loadDesigners();
  };

  // ✅ Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ View statement
  const handleStatement = (designerId) => {
    window.location.href = `/designers/statement?id=${designerId}`;
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Manage Designers</h1>

      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 rounded-lg">
          <thead>
            <tr className="bg-green-600 text-white">
              <th className="p-2">Designer ID</th>
              <th className="p-2">Name</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Design Fee %</th>
              <th className="p-2">Balance</th>
              <th className="p-2">Status</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {designers.map((d) => (
              <tr key={d.id} className="border-b text-center hover:bg-gray-50">
                <td className="p-2">{d.id}</td>

                {/* Editable row if this is being edited */}
                {editingDesigner === d.id ? (
                  <>
                    <td className="p-2">
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        className="border p-1 rounded w-full"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        className="border p-1 rounded w-full"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        name="feePercentage"
                        value={form.feePercentage}
                        onChange={handleChange}
                        className="border p-1 rounded w-full"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        name="openingBalance"
                        value={form.openingBalance}
                        onChange={handleChange}
                        className="border p-1 rounded w-full"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        className="border p-1 rounded w-full"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </td>
                    <td className="p-2 space-x-2">
                      <button
                        onClick={handleSave}
                        className="bg-green-600 px-3 py-1 rounded text-white"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancel}
                        className="bg-gray-500 px-3 py-1 rounded text-white"
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="p-2">{d.name}</td>
                    <td className="p-2">{d.phone || "-"}</td>
                    <td className="p-2">{d.feePercentage}%</td>
                    <td className="p-2">Rs.{d.openingBalance}</td>
                    <td className="p-2">
                      <span
                        className={`px-3 py-1 rounded text-white ${
                          d.status === "Active" ? "bg-green-600" : "bg-red-500"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="p-2 space-x-2">
                      <button
                        onClick={() => handleEdit(d)}
                        className="bg-yellow-400 px-3 py-1 rounded text-black"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleStatement(d.id)}
                        className="bg-blue-500 px-3 py-1 rounded text-white"
                      >
                        Statement
                      </button>
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="bg-red-600 px-3 py-1 rounded text-white"
                      >
                        Delete
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {designers.length === 0 && (
              <tr>
                <td colSpan="7" className="p-4 text-center text-gray-500">
                  No designers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
