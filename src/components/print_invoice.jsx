export const PrintInvoice = (invoice) => {
  const invoiceData = invoice.invoice || invoice;

  let items = [];
  try {
    items =
      typeof invoiceData.items === "string"
        ? JSON.parse(invoiceData.items)
        : invoiceData.items || [];
  } catch (err) {
    console.error("Invalid invoice.items JSON:", err);
    items = [];
  }

  const subtotal =
    invoiceData.subtotal ||
    items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);
  const discount = parseFloat(invoiceData.discount) || 0;
  const grandTotal = invoiceData.total || Math.max(subtotal - discount, 0);
  const paidAmount = parseFloat(invoiceData.paidAmount) || grandTotal;
  const changeAmount = Math.max(paidAmount - grandTotal, 0);

  const escapeHtml = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  const printWindow = window.open("", "_blank", "width=900,height=650");

const html = `
<html>
  <head>
    <title>Thermal Bill</title>
    <style>
      @page {
        size: 80mm auto;
        margin: 0;
      }
      body {
        padding: 12px;
        background: white;
        max-width: 80mm;
        margin: 0 auto;
        color: #111827;
        font-family: Arial, sans-serif;
        font-size: 12px;
      }
      h2 {
        font-size: 18px;
        font-weight: 700;
        margin: 0 0 6px;
        text-align: center;
      }
      .meta {
        text-align: center;
        margin-bottom: 10px;
        line-height: 1.4;
      }
      .divider {
        border-top: 1px dashed #111827;
        margin: 8px 0;
      }
      .row {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        margin: 2px 0;
      }
      .strong {
        font-weight: 600;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 6px 0 8px;
        font-size: 11px;
      }
      th {
        text-align: left;
        border-bottom: 1px solid #111827;
        padding: 4px 0;
        font-size: 10px;
      }
      td {
        padding: 3px 0;
        vertical-align: top;
      }
      .summary {
        margin-top: 8px;
      }
      .summary .row {
        margin: 4px 0;
      }
      .center {
        text-align: center;
      }
      .small {
        font-size: 10px;
      }
      .item-name {
        font-weight: 700;
        margin-bottom: 1px;
      }
      .item-meta {
        font-size: 10px;
        color: #374151;
      }
    </style>
  </head>
  <body>
    <h2>${escapeHtml(invoiceData.restaurantName || "Restaurant Bill")}</h2>
    <div class="meta small">
      <div>${escapeHtml(invoiceData.address || "")}</div>
      <div>${escapeHtml(invoiceData.phone || "")}</div>
    </div>

    <div class="divider"></div>

    <div class="row"><span class="strong">Bill #</span><span>${escapeHtml(invoiceData.billNumber || invoiceData.id || "")}</span></div>
    <div class="row"><span class="strong">Date</span><span>${escapeHtml(invoiceData.billDate || invoiceData.date || "")}</span></div>
    <div class="row"><span class="strong">Type</span><span>${escapeHtml(invoiceData.orderType || "Dine In")}</span></div>
    <div class="row"><span class="strong">Table</span><span>${escapeHtml(invoiceData.tableName || "-")}</span></div>
    <div class="row"><span class="strong">Customer</span><span>${escapeHtml(invoiceData.customerName || invoiceData.clientName || "Walk-in")}</span></div>
    <div class="row"><span class="strong">Payment</span><span>${escapeHtml(invoiceData.paymentMethod || "Cash")}</span></div>

    <div class="divider"></div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th style="text-align:right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${items
          .map(
            (item) => `
          <tr>
            <td>
              <div class="item-name">${escapeHtml(item.productName || item.name || "")}</div>
              <div class="item-meta">${escapeHtml(item.variant || item.size || "")}${item.optionSummary ? ` · ${escapeHtml(item.optionSummary)}` : ""}</div>
            </td>
            <td>${escapeHtml(item.quantity || item.qty || "")}</td>
            <td style="text-align:right">${escapeHtml(item.total || "")}</td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>

    ${invoiceData.notes ? `<div class="small"><span class="strong">Notes:</span> ${escapeHtml(invoiceData.notes)}</div>` : ""}

    <div class="divider"></div>

    <div class="summary">
      <div class="row"><span>Subtotal</span><span>${escapeHtml(subtotal)}</span></div>
      <div class="row"><span>Discount</span><span>${escapeHtml(discount)}</span></div>
      <div class="row strong"><span>Total</span><span>${escapeHtml(grandTotal)}</span></div>
      <div class="row"><span>Paid</span><span>${escapeHtml(paidAmount)}</span></div>
      <div class="row"><span>Change</span><span>${escapeHtml(changeAmount)}</span></div>
    </div>

    <div class="divider"></div>

    <div class="center small">Thank you for dining with us.</div>
    <div class="center small">Please visit again.</div>

    <script>
      window.onload = function() {
        setTimeout(() => window.print(), 250);
      }
    </script>
  </body>
</html>
`;

printWindow.document.open();
printWindow.document.write(html);
printWindow.document.close();
printWindow.focus();
}