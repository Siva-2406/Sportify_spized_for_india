function escapeCSV(value) {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection
  if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function exportOrdersCSV(orders) {
  const headers = [
    "Order ID",
    "Order Date",
    "Customer Name",
    "Products",
    "Total Quantity",
    "Subtotal (INR)",
    "Shipping (INR)",
    "Total (INR)",
    "Payment Method",
    "Payment Status",
    "Order Status"
  ];

  const rows = orders.map((order) => {
    const items = order.items || [];

    return [
      order.orderId,
      new Date(order.date).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata"
      }),
      order.customerName,
      items.map((item) => item.productName).join("; "),
      items.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0),
        0
      ),
      order.subtotal,
      order.shipping,
      order.total,
      order.payment,
      order.paymentStatus,
      order.status
    ];
  });

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `sportify-orders-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}