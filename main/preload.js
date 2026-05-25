const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld("api", {
  categories: {
    getAll: () => ipcRenderer.invoke("categories:getAll"),
    add: (category) => ipcRenderer.invoke("categories:add", category),
    update: (category) => ipcRenderer.invoke("categories:update", category),
    delete: (id) => ipcRenderer.invoke("categories:delete", id),
  },
  products: {
    getAll: () => ipcRenderer.invoke("products:getAll"),
    add: (product) => ipcRenderer.invoke("products:add", product),
    update: (product) => ipcRenderer.invoke("products:update", product),
    delete: (id) => ipcRenderer.invoke("products:delete", id),
  },
  designers: {
    getAll: () => ipcRenderer.invoke("designers:getAll"),
    add: (designer) => ipcRenderer.invoke("designers:add", designer),
    update: (designer) => ipcRenderer.invoke("designers:update", designer),
    delete: (id) => ipcRenderer.invoke("designers:delete", id),
  },
  clients: {
    getAll: () => ipcRenderer.invoke("clients:getAll"),
    getById: (id) => ipcRenderer.invoke("clients:getById", id),
    add: (client) => ipcRenderer.invoke("clients:addClient", client),
    update: (client) => ipcRenderer.invoke("clients:updateClient", client),
    updatePayment: (client) => ipcRenderer.invoke("clients:updatePayment", client),
    delete: (id) => ipcRenderer.invoke("clients:deleteClient", id),
  },
  invoice: {
    getAll: () => ipcRenderer.invoke("invoice:getAll"),
    addInvoice: (invoice) => ipcRenderer.invoke("invoice:addInvoice", invoice),
    updateInvoice: (invoice) => ipcRenderer.invoke("invoice:updateInvoice", invoice),
    deleteInvoice: (id) => ipcRenderer.invoke("invoice:deleteInvoice", id),
    getNextBillNumber: (billDate) => ipcRenderer.invoke("invoice:getNextBillNumber", billDate),
  },
  dashboard: {
    getStats: () => ipcRenderer.invoke("dashboard:getStats"),
    getRecentInvoices: (limit) => ipcRenderer.invoke("dashboard:getRecentInvoices", limit),
    getTopClients: (limit) => ipcRenderer.invoke("dashboard:getTopClients", limit),
    getTopItems: (limit) => ipcRenderer.invoke("dashboard:getTopItems", limit),
  },
});

// Expose a generic API for sending and receiving messages
contextBridge.exposeInMainWorld("electronAPI", {
  on: (channel, callback) => {
    // Filter allowed channels if needed
    ipcRenderer.on(channel, callback);
  },
  send: (channel, args) => {
    // Filter allowed channels if needed
    ipcRenderer.send(channel, args);
  },
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  }
});