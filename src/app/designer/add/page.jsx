'use client'
import { useState } from "react";

export default function AddDesigner() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    feePercentage: "",
    openingBalance: 0,
    status: "Active",
  });

  // ✅ Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await window.api.designers.add(form);
      alert("Designer added successfully!");
      setForm({
        name: "",
        phone: "",
        feePercentage: "",
        openingBalance: 0,
        status: "Active",
      });
    } catch (err) {
      console.error("Error adding designer:", err);
      alert("Failed to add designer");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Add Designer</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Designer Name */}
          <div>
            <label className="block text-sm font-medium mb-1">Designer Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="border w-full p-2 rounded focus:ring focus:ring-green-200"
              placeholder="Enter designer name"
            />
          </div>

          {/* Phone / Mobile */}
          <div>
            <label className="block text-sm font-medium mb-1">Phone / Mobile</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="border w-full p-2 rounded focus:ring focus:ring-green-200"
              placeholder="Enter phone number"
            />
          </div>

          {/* Design Fee Percentage */}
          <div>
            <label className="block text-sm font-medium mb-1">Design Fee Percentage *</label>
            <div className="flex items-center">
              <input
                type="number"
                value={form.feePercentage}
                onChange={(e) => setForm({ ...form, feePercentage: e.target.value })}
                required
                className="border w-full p-2 rounded focus:ring focus:ring-green-200"
                placeholder="Enter fee %"
              />
              <span className="ml-2 font-medium">%</span>
            </div>
          </div>

          {/* Opening Balance */}
          <div>
            <label className="block text-sm font-medium mb-1">Opening Balance</label>
            <div className="flex items-center">
              <span className="mr-2">Rs.</span>
              <input
                type="number"
                value={form.openingBalance}
                onChange={(e) => setForm({ ...form, openingBalance: e.target.value })}
                className="border w-full p-2 rounded focus:ring focus:ring-green-200"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-1">Status *</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="border w-full p-2 rounded focus:ring focus:ring-green-200"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
