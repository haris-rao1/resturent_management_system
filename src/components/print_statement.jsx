"use client";
import { useEffect, useState } from "react";

export default function PrintStatement({ id, triggerPrint }) {
  const [clientData, setClientData] = useState(null);

  // Fetch client + unpaid invoices
  useEffect(() => {
    if (!id || !triggerPrint) return;
    const fetchData = async () => {
      const data = await window.api.clients.getById(id);
      setClientData(data);
    };
    fetchData();
  }, [id, triggerPrint]);

  // Trigger print once data is ready
  useEffect(() => {
    if (!clientData || !triggerPrint) return;

    const printWindow = window.open("", "_blank", "width=900,height=650");

    const invoicesHTML = (clientData.unpaidInvoices || [])
      .map(
        (inv) => `
        <div style="margin-top: 2rem;">
          <h3>Invoice #${inv.id} - ${inv.date}</h3>
          <p><strong>Paid:</strong> ${inv.paidAmount || 0} |
             <strong>Total:</strong> ${inv.total} |
             <strong>Balance:</strong> ${(inv.total || 0) - (inv.paidAmount || 0)}
          </p>
          <table style="width:100%; border-collapse: collapse; margin-top: 0.5rem;" border="1">
            <thead style="background:#e5e7eb;">
              <tr>
                <th>Product</th><th>Material</th><th>Design</th>
                <th>Qty</th><th>Price</th><th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${(inv.items || [])
                .map(
                  (item) => `
                <tr>
                  <td>${item.productName || ""}</td>
                  <td>${item.material || ""}</td>
                  <td>${item.design || ""}</td>
                  <td>${item.quantity || ""}</td>
                  <td>${item.price || ""}</td>
                  <td>${item.total || ""}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`
      )
      .join("");

    const html = `
    <html>
      <head><title>Chishti Flex Printers</title></head>
      <body style="font-family: Arial, sans-serif; padding:2rem;">
        <h2 style="text-align:center;">Chishti Flex Printers</h2>
        <div style="margin-bottom:1.5rem;">
          <p><b>Client:</b> ${clientData.clientName}</p>
          <p><b>Client ID:</b> ${clientData.id}</p>
          <p><b>Date:</b> ${new Date().toLocaleDateString()}</p>
        </div>

        <p><b>Balance:</b> ${clientData.openingBalance || 0}</p>
        ${invoicesHTML}

        <h3 style="margin-top:2rem; text-align:right;">
          Total Pending Balance: ${clientData.openingBalance}
        </h3>

        <script>
          window.onload = function() {
            setTimeout(() => window.print(), 500);
          }
        </script>
      </body>
    </html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
  }, [clientData, triggerPrint]);

  return null; // this component only prints, nothing to render
}
