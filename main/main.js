const { app, BrowserWindow,ipcMain } = require("electron");
const serve = require("electron-serve").default;  // ✅ fix
const path = require("path");


// APIs
const categoriesApi = require("./api/categories");
const productsApi = require("./api/product");
const designersApi = require("./api/designers");
const clientsApi = require("./api/clients");
const invoiceApi = require("./api/invoice");
const dashboardApi = require("./api/dashboard");


let loadURL;

if (app.isPackaged) {
  loadURL = serve({ directory: path.join(__dirname, "../out") });  // Changed from "../renderer/out"
}

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1180,
    minHeight: 780,
    title: "Restaurant POS",
    backgroundColor: "#0f172a",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  if (app.isPackaged) {
    console.log("Production mode");
    // Now call the function we stored earlier
    loadURL(win);
  } else {
    console.log("Development mode");
    win.loadURL("http://localhost:3000");
    win.webContents.openDevTools();
    win.webContents.on("did-fail-load", () => {
      win.webContents.reloadIgnoringCache();
    });
  }
};


// ---------------- IPC ROUTES ----------------

// Categories
ipcMain.handle("categories:getAll", () => categoriesApi.getAll());
ipcMain.handle("categories:add", (_, category) => categoriesApi.add(category));
ipcMain.handle("categories:update", (_, category) =>
  categoriesApi.update(category)
);
ipcMain.handle("categories:delete", (_, id) => categoriesApi.delete(id));

// Products
ipcMain.handle("products:getAll", () => productsApi.getAll());
ipcMain.handle("products:add", (_, product) => productsApi.add(product));
ipcMain.handle("products:update", (_, product) => productsApi.update(product));
ipcMain.handle("products:delete", (_, id) => productsApi.delete(id));

// Designers
ipcMain.handle("designers:getAll", () => designersApi.getAllDesigners());
ipcMain.handle("designers:add", (_, designer) =>
  designersApi.addDesigner(designer)
);
ipcMain.handle("designers:update", (_, designer) =>
  designersApi.updateDesigner(designer)
);
ipcMain.handle("designers:delete", (_, id) => designersApi.deleteDesigner(id));

// Clients
ipcMain.handle("clients:getAll", () => clientsApi.getAllClients());
ipcMain.handle("clients:getById", (_, id) => clientsApi.getClientById(id));
ipcMain.handle("clients:addClient", (_, client) =>
  clientsApi.addClient(client)
);
ipcMain.handle("clients:updateClient", (_, client) =>
  clientsApi.updateClient(client)
);
ipcMain.handle("clients:updatePayment", (_, client) =>
  clientsApi.updatePayment(client)
);
ipcMain.handle("clients:deleteClient", (_, id) => clientsApi.deleteClient(id));

// Invoice
ipcMain.handle("invoice:getAll", () => invoiceApi.getAllInvoices());
ipcMain.handle("invoice:addInvoice", (_, invoice) =>
  invoiceApi.addInvoice(invoice)
);
ipcMain.handle("invoice:updateInvoice", (_, invoice) =>
  invoiceApi.updateInvoice(invoice)
);
ipcMain.handle("invoice:deleteInvoice", (_, id) =>
  invoiceApi.deleteInvoice(id)
);
ipcMain.handle("invoice:getNextBillNumber", (_, billDate) =>
  invoiceApi.getNextBillNumber(billDate)
);

// Dashboard
ipcMain.handle("dashboard:getStats", () => dashboardApi.getStats());
ipcMain.handle("dashboard:getRecentInvoices", (_, limit) =>
  dashboardApi.getRecentInvoices(limit)
);
ipcMain.handle("dashboard:getTopClients", (_, limit) =>
  dashboardApi.getTopClients(limit)
);
ipcMain.handle("dashboard:getTopItems", (_, limit) =>
  dashboardApi.getTopItems(limit)
);

// ---------------- APP EVENTS ----------------


app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
