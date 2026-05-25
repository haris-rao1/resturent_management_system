"use client";
import { useState } from "react";

export default function AddClientPage() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    openingBalance: 0,
    status: "Active",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await window.api.clients.add(formData); // ✅ call backend via preload
      alert("Client added successfully!");
      setFormData({
        name: "",
        phone: "",
        email: "",
        address: "",
        openingBalance: 0,
        status: "Active",
      });
    } catch (err) {
      console.error(err);
      alert("Failed to add client");
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white shadow-lg rounded-xl p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Add New Client</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">
            Client Name *
          </label>
          <input
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className="w-full border p-2 rounded focus:ring-2 focus:ring-green-400"
            required
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">Phone</label>
          <input
            name="phone"
            type="text"
            value={formData.phone}
            onChange={handleChange}
            className="w-full border p-2 rounded focus:ring-2 focus:ring-green-400"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">Email</label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full border p-2 rounded focus:ring-2 focus:ring-green-400"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="w-full border p-2 rounded focus:ring-2 focus:ring-green-400"
            rows="3"
          />
        </div>

        {/* Opening Balance */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">
            Opening Balance
          </label>
          <input
            name="openingBalance"
            type="number"
            value={formData.openingBalance}
            onChange={handleChange}
            className="w-full border p-2 rounded focus:ring-2 focus:ring-green-400"
          />
        </div>

        {/* Status */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">Status *</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full border p-2 rounded focus:ring-2 focus:ring-green-400"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-green-500 text-white py-2 rounded font-semibold hover:bg-green-600"
        >
          Submit
        </button>
      </form>
    </div>
  );
}
