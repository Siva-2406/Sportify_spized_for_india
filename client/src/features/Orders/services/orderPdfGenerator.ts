import { jsPDF } from "jspdf";
import { BRAND } from "../../../constants/brand";
import { formatDateIN } from "../../../utils/formatters";
import {
  extractOrderBreakdown,
  formatSafePaymentSummary,
  type CustomerOrderRecord
} from "../utils/orderLogic";

function formatPdfINR(amount: number): string {
  const val = Number(amount) || 0;
  return `INR ${val.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export async function downloadOrderProofPdf(
  order: CustomerOrderRecord
): Promise<string> {
  const filename = `Sportify_Order_Proof_${order.orderId}.pdf`;
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 24) {
      doc.addPage();
      y = 18;
    }
  };

  // Tricolour top strip
  const segW = contentW / 3;
  doc.setFillColor(255, 103, 31);
  doc.rect(margin, y, segW, 2.2, "F");
  doc.setFillColor(226, 232, 240);
  doc.rect(margin + segW, y, segW, 2.2, "F");
  doc.setFillColor(4, 106, 56);
  doc.rect(margin + segW * 2, y, segW, 2.2, "F");
  y += 8;

  // Brand emblem + company title
  doc.setFillColor(255, 103, 31);
  doc.rect(margin, y, 9, 3, "F");
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(255, 255, 255);
  doc.rect(margin, y + 3, 9, 3, "FD");
  doc.setFillColor(4, 106, 56);
  doc.rect(margin, y + 6, 9, 3, "F");

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("DISEK INDIA", margin + 12, y + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("Custom Sportswear & 3D Kit Studio", margin + 12, y + 11.2);

  // Document title on right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(255, 103, 31);
  doc.text("ORDER CONFIRMATION / RECEIPT", pageWidth - margin, y + 6, {
    align: "right"
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Generated: ${formatDateIN(new Date().toISOString())}`, pageWidth - margin, y + 11.2, {
    align: "right"
  });

  y += 18;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  // Two-column Order Summary & Customer Details
  const colW = (contentW - 8) / 2;

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, colW, 38, 2, 2, "FD");
  doc.roundedRect(margin + colW + 8, y, colW, 38, 2, 2, "FD");

  // Left box: Order Details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("ORDER DETAILS", margin + 4, y + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Order ID: #${order.orderId}`, margin + 4, y + 13);
  doc.text(`Reference: ${order.orderReference || order.orderId}`, margin + 4, y + 18.5);
  doc.text(`Order Date: ${formatDateIN(order.date)}`, margin + 4, y + 24);
  doc.text(`Order Status: ${order.status || "Order Placed"}`, margin + 4, y + 29.5);
  doc.text(`Line Items: ${(order.items || []).length}`, margin + 4, y + 35);

  // Right box: Customer Details
  const rightX = margin + colW + 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("CUSTOMER DETAILS", rightX, y + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Name: ${order.customer?.fullName || "Customer"}`, rightX, y + 13);
  doc.text(`Email: ${order.customer?.email || "Not provided"}`, rightX, y + 18.5);
  doc.text(
    `Phone: ${order.customer?.phone ? `+91 ${order.customer.phone}` : "Not provided"}`,
    rightX,
    y + 24
  );
  const cityLine = [order.customer?.city, order.customer?.state, order.customer?.pincode]
    .filter(Boolean)
    .join(", ");
  doc.text(`Region: ${cityLine || "India"}`, rightX, y + 29.5);

  y += 45;

  // Delivery Information Banner
  ensureSpace(26);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, y, contentW, 22, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("DELIVERY INFORMATION", margin + 4, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  const fullAddr = [
    order.customer?.address,
    order.customer?.city,
    order.customer?.state,
    order.customer?.pincode ? `PIN ${order.customer.pincode}` : null
  ]
    .filter(Boolean)
    .join(", ");
  const addrLines = doc.splitTextToSize(`Shipping Address: ${fullAddr || "Not provided"}`, contentW - 8);
  doc.text(addrLines[0] || "", margin + 4, y + 11.5);
  doc.text(
    `Delivery Status: ${order.status}  |  Courier: ${order.courierPartner || "To be assigned"}  |  Tracking: ${order.trackingNumber || "Pending dispatch"}  |  ETA: ${order.expectedDeliveryDate ? formatDateIN(order.expectedDeliveryDate) : "TBD"}`,
    margin + 4,
    y + 17.5
  );

  y += 28;

  // Items Section Header
  ensureSpace(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text("CUSTOM SPORTSWEAR & ORDER ITEMS", margin, y);
  y += 4;

  const items = order.items || [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const hasImg =
      typeof item.previewDataUrl === "string" &&
      /^data:image\/(png|jpeg|jpg);base64,/i.test(item.previewDataUrl);
    const boxH = hasImg ? 32 : 24;
    ensureSpace(boxH + 4);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentW, boxH, 2, 2, "FD");

    let textStartX = margin + 4;
    if (hasImg && item.previewDataUrl) {
      try {
        const format = item.previewDataUrl.startsWith("data:image/jpeg") ? "JPEG" : "PNG";
        doc.addImage(item.previewDataUrl, format, margin + 3, y + 3, 24, 24);
        textStartX = margin + 31;
      } catch {
        textStartX = margin + 4;
      }
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `${i + 1}. ${item.productName || "Sportswear Kit"} (${item.sport || "Sportswear"})`,
      textStartX,
      y + 6.5
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Size: ${item.size || "M"}  |  Qty: ${item.quantity || 1}  |  Colour: ${item.colour || "Default"}  |  Pattern: ${item.pattern || "Solid"}  |  Fabric: ${item.fabric || "Standard"}`,
      textStartX,
      y + 12.2
    );

    const customLine = [
      item.teamName ? `Team: ${item.teamName}` : null,
      item.name ? `Player: ${item.name}` : null,
      item.number ? `Number: #${item.number}` : null,
      item.logoCount ? `Logos: ${item.logoCount}` : null
    ]
      .filter(Boolean)
      .join("  |  ");
    doc.text(customLine || "Standard garment specification (no custom print)", textStartX, y + 17.8);

    const lineTotal = (Number(item.unitPrice) || 0) * (Number(item.quantity) || 1);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(formatPdfINR(lineTotal), pageWidth - margin - 4, y + 6.5, {
      align: "right"
    });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`${formatPdfINR(item.unitPrice || 0)} / unit`, pageWidth - margin - 4, y + 12, {
      align: "right"
    });

    y += boxH + 4;
  }

  // Payment Breakdown Table
  const breakdown = extractOrderBreakdown(order);
  const payInfo = formatSafePaymentSummary(order);
  ensureSpace(64);
  y += 3;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text("PAYMENT BREAKDOWN", margin, y);
  y += 4;

  // Table header
  doc.setFillColor(13, 27, 42);
  doc.rect(margin, y, contentW, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Description", margin + 4, y + 5.3);
  doc.text("Amount (INR)", pageWidth - margin - 4, y + 5.3, { align: "right" });
  y += 8;

  const tableRows: Array<[string, string, boolean?]> = [
    ["Apparel Subtotal", formatPdfINR(breakdown.baseSubtotal)],
    ["Customization Charges (Name / Number Print)", formatPdfINR(breakdown.customizationCharges)],
    ["Discount", breakdown.discount > 0 ? `- ${formatPdfINR(breakdown.discount)}` : formatPdfINR(0)],
    ["GST / Tax (Not charged separately unless applicable)", formatPdfINR(breakdown.tax)],
    ["Delivery Charges", breakdown.shipping === 0 ? "FREE (INR 0.00)" : formatPdfINR(breakdown.shipping)],
    ["Final Amount", formatPdfINR(breakdown.total), true]
  ];

  for (const [desc, val, isFinal] of tableRows) {
    doc.setFillColor(isFinal ? 255 : 255, isFinal ? 247 : 255, isFinal ? 237 : 255);
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, contentW, 7.5, "FD");
    doc.setFont("helvetica", isFinal ? "bold" : "normal");
    doc.setFontSize(isFinal ? 9.5 : 8.8);
    doc.setTextColor(isFinal ? 15 : 51, isFinal ? 23 : 65, isFinal ? 42 : 85);
    doc.text(desc, margin + 4, y + 5);
    doc.setTextColor(isFinal ? 255 : 15, isFinal ? 103 : 23, isFinal ? 31 : 42);
    doc.text(val, pageWidth - margin - 4, y + 5, { align: "right" });
    y += 7.5;
  }

  y += 6;
  ensureSpace(28);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentW, 22, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("PAYMENT INFORMATION", margin + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Method: ${payInfo.methodLabel}   |   Payment Status: ${payInfo.paymentStatus}   |   Transaction Ref: ${payInfo.transactionId}`,
    margin + 4,
    y + 12
  );
  doc.text(
    payInfo.paymentDate
      ? `Recorded Payment Date: ${formatDateIN(payInfo.paymentDate)}`
      : "Notice: This document is an order confirmation proof. Payment has not yet settled on COD/pending orders.",
    margin + 4,
    y + 17.8
  );

  // Page footers across all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text("Thank you for shopping with DISEK – Spized for India!", margin, pageHeight - 10.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Support: ${BRAND.supportEmail} | ${BRAND.supportCity} | Page ${p} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 10.5,
      { align: "right" }
    );
  }

  doc.save(filename);
  return filename;
}
