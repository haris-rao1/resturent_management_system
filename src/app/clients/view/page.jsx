'use client'
import { useEffect, useState } from "react";
import PrintStatement from "@/components/print_statement";

export default function ViewClients() {
  const [clients, setClients] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [printId, setPrintId] = useState(null);
  const [triggerPrint, setTriggerPrint] = useState(false);

  // Edit modal state
  const [editingClient, setEditingClient] = useState(null);
  // Payment modal state
  const [editingPayment, setEditingPayment] = useState(null);
  const [paymentFormData, setPaymentFormData] = useState({
    clientId: "",
    clientName: "",
    paidAmount: "",
  });
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    phone: "",
    email: "",
    address: "",
    openingBalance: 0,
    status: "Active",
  });

  // Load clients
  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const result = await window.api.clients.getAll();
      console.log(result)
      setClients(result);
      setFiltered(result);
    } catch (err) {
      console.error("Error loading clients:", err);
    }
  };

  // Apply filters
  useEffect(() => {
    let data = clients;

    if (search.trim() !== "") {
      const s = search.toLowerCase();
      data = data.filter(
        (c) =>
          c.name.toLowerCase().includes(s) ||
          (c.phone && c.phone.includes(s)) ||
          (c.email && c.email.toLowerCase().includes(s)) ||
          (c.address && c.address.toLowerCase().includes(s))
      );
    }

    if (statusFilter !== "All") {
      data = data.filter((c) => c.status === statusFilter);
    }

    setFiltered(data);
  }, [search, statusFilter, clients]);

  // Delete client
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this client?")) return;
    try {
      await window.api.clients.delete(id);
      fetchClients();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  // Open edit modal
  const handleEdit = (client) => {
    setEditingClient(client.id);
    setFormData({ ...client });
  };

  // Save edit
  const handleUpdate = async () => {
    try {
      await window.api.clients.update(formData);
      setEditingClient(null);
      fetchClients();
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  // Reset triggerPrint after printing
 useEffect(() => {
  if (triggerPrint) {
    const timer = setTimeout(() => {
      setTriggerPrint(false);
      setPrintId(null); // <-- reset printId too!
    }, 500);
    return () => clearTimeout(timer);
  }
}, [triggerPrint]);


// Open payment modal
const handlePayment = (client) => {
  setEditingPayment(client);
  setPaymentFormData({
    clientId: client.id || "",
    clientName: client.name || "",
    paidAmount: 0,
  });
};

// Update payment
const handlePaymentUpdate = async () => {
  try {
    console.log("Submitting payment update:", paymentFormData);
    await window.api.clients.updatePayment({
      clientId: paymentFormData.clientId,
      paidAmount: parseInt(paymentFormData.paidAmount) || 0,
    });
    alert("Payment updated!");
    setEditingPayment(null);
    fetchClients(); // Refresh client list after payment
  } catch (err) {
    console.error("Failed to update payment:", err);
    alert("Failed to update payment!");
  }
};



  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Manage Clients</h1>

      {/* Search + Filter */}
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search Name, Mobile, Email, Address"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded p-2 flex-1"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded p-2"
        >
          <option value="All">All</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Clients Table */}
      <table className="w-full border-collapse border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">ID</th>
            <th className="border p-2">Name</th>
            <th className="border p-2">Phone</th>
            <th className="border p-2">Email</th>
            <th className="border p-2">Address</th>
            <th className="border p-2">Balance</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="border p-2">{c.id}</td>
                <td className="border p-2">{c.name}</td>
                <td className="border p-2">{c.phone}</td>
                <td className="border p-2">{c.email}</td>
                <td className="border p-2">{c.address}</td>
                <td className="border p-2">
                  Rs.{c.openingBalance.toLocaleString()}
                </td>
                <td className="border p-2">
                  <span
                    className={`px-2 py-1 rounded text-white text-sm ${
                      c.status === "Active" ? "bg-green-500" : "bg-red-500"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="border p-2 space-x-2">
                  <button
                    onClick={() => handleEdit(c)}
                    className="px-3 py-1 bg-blue-500 hover:bg-blue-600  text-white rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setPrintId(c.id);
                      setTriggerPrint(true);
                    }}
                    className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded"
                  >
                    Print Statement
                  </button>
                  <button
                    onClick={() => handlePayment(c)}
                    className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded"
                  >
                    Pay Balance
                  </button>
                   <button
                    onClick={() => handleDelete(c)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" className="text-center p-4">
                No clients found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Edit Modal */}
      {editingClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Edit Client</h2>
            <input
              type="text"
              placeholder="Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="border p-2 mb-2 w-full"
            />
            <input
              type="text"
              placeholder="Phone"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="border p-2 mb-2 w-full"
            />
            <input
              type="text"
              placeholder="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="border p-2 mb-2 w-full"
            />
            <input
              type="text"
              placeholder="Address"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="border p-2 mb-2 w-full"
            />
            <input
              type="number"
              placeholder="Opening Balance"
              value={formData.openingBalance}
              onChange={(e) =>
                setFormData({ ...formData, openingBalance: e.target.value })
              }
              className="border p-2 mb-2 w-full"
            />
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="border p-2 mb-4 w-full"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingClient(null)}
                className="px-4 py-2 bg-gray-400 rounded text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 bg-green-500 rounded text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {editingPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-4">Enter Paid Amount</h3>
            <label className="block mb-2">Client ID</label>
            <input
              type="number"
              readOnly
              value={paymentFormData.clientId}
              className="w-full p-2 border rounded mb-4"
            />
            <label className="block mb-2">Client Name</label>
            <input
              type="text"
              readOnly
              value={paymentFormData.clientName}
              onChange={(e) =>
                setPaymentFormData({ ...paymentFormData, clientName: e.target.value })
              }
              className="w-full p-2 border rounded mb-4"
            />
            <label className="block mb-2">Paid Amount</label>
            <input
              type="number"
              value={paymentFormData.paidAmount}
              onChange={(e) =>
                setPaymentFormData({ ...paymentFormData, paidAmount: e.target.value })
              }
              className="w-full p-2 border rounded mb-4"
              min={0}
            />
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingPayment(null)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handlePaymentUpdate}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Statement */}
      <PrintStatement id={printId} triggerPrint={triggerPrint} />
    </div>
  );
}