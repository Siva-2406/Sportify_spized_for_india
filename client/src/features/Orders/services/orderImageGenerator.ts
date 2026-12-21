import { BRAND } from "../../../constants/brand";
import { formatDateIN, formatINR } from "../../../utils/formatters";
import {
  extractOrderBreakdown,
  formatSafePaymentSummary,
  type CustomerOrderRecord,
  type OrderItemRecord
} from "../utils/orderLogic";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function loadSafeDataImage(dataUrl?: string | null): Promise<HTMLImageElement | null> {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function drawFallbackJerseyPreview(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  item?: OrderItemRecord
) {
  const body = item?.colour || "#06038D";
  const accent = item?.secondary || "#FF671F";
  const trim = item?.accent || "#046A38";

  ctx.save();
  ctx.translate(x, y);
  const s = size / 200;
  ctx.scale(s, s);

  // Clean jersey silhouette
  ctx.beginPath();
  ctx.moveTo(64, 24);
  ctx.lineTo(24, 44);
  ctx.lineTo(8, 92);
  ctx.lineTo(40, 108);
  ctx.lineTo(52, 84);
  ctx.lineTo(52, 184);
  ctx.lineTo(148, 184);
  ctx.lineTo(148, 84);
  ctx.lineTo(160, 108);
  ctx.lineTo(192, 92);
  ctx.lineTo(176, 44);
  ctx.lineTo(136, 24);
  ctx.quadraticCurveTo(100, 48, 64, 24);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#1E293B";
  ctx.stroke();

  // Sash stripe
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(200, 152);
  ctx.lineTo(200, 174);
  ctx.lineTo(0, 114);
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.lineTo(200, 178);
  ctx.lineTo(200, 190);
  ctx.lineTo(0, 130);
  ctx.closePath();
  ctx.fillStyle = trim;
  ctx.fill();
  ctx.restore();

  // Collar
  ctx.beginPath();
  ctx.moveTo(64, 24);
  ctx.quadraticCurveTo(100, 52, 136, 24);
  ctx.lineWidth = 6;
  ctx.strokeStyle = accent;
  ctx.stroke();

  if (item?.teamName || item?.name) {
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.font = "700 13px sans-serif";
    ctx.textAlign = "center";
    const label = String(item.teamName || item.name).toUpperCase().slice(0, 14);
    ctx.strokeText(label, 100, 82);
    ctx.fillText(label, 100, 82);
  }

  if (item?.number) {
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3;
    ctx.font = "800 40px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText(String(item.number).slice(0, 3), 100, 136);
    ctx.fillText(String(item.number).slice(0, 3), 100, 136);
  }

  ctx.restore();
}

export async function generateOrderSummaryPngBlob(
  order: CustomerOrderRecord
): Promise<Blob> {
  const width = 1080;
  const primaryItem = order.items?.[0];
  const extraCount = Math.max(0, (order.items?.length || 1) - 1);
  const hasDeliveryAddress = Boolean(order.customer?.address);
  const height = hasDeliveryAddress ? 1360 : 1240;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D rendering is not available in this browser.");
  }

  // Outer light neutral backdrop
  ctx.fillStyle = "#F1F5F9";
  ctx.fillRect(0, 0, width, height);

  // Main rounded white receipt card
  const cardX = 48;
  const cardY = 44;
  const cardW = width - 96;
  const cardH = height - 88;
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.12)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  roundRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tricolour top header strip clipped to card top
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.clip();
  const barW = cardW / 3;
  ctx.fillStyle = "#FF671F";
  ctx.fillRect(cardX, cardY, barW, 10);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(cardX + barW, cardY, barW, 10);
  ctx.fillStyle = "#046A38";
  ctx.fillRect(cardX + barW * 2, cardY, barW, 10);
  ctx.fillStyle = "#E2E8F0";
  ctx.fillRect(cardX, cardY + 10, cardW, 1);
  ctx.restore();

  const innerX = cardX + 48;
  const innerW = cardW - 96;
  let y = cardY + 56;

  // Brand emblem + title row
  roundRect(ctx, innerX, y, 42, 42, 9);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, innerX, y, 42, 42, 9);
  ctx.clip();
  ctx.fillStyle = "#FF671F";
  ctx.fillRect(innerX, y, 42, 14);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(innerX, y + 14, 42, 14);
  ctx.fillStyle = "#046A38";
  ctx.fillRect(innerX, y + 28, 42, 14);
  ctx.beginPath();
  ctx.arc(innerX + 21, y + 21, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#06038D";
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#0F172A";
  ctx.font = "800 30px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SPORTIFY", innerX + 56, y + 31);
  ctx.fillStyle = "#046A38";
  ctx.font = "800 18px sans-serif";
  ctx.fillText("INDIA", innerX + 206, y + 31);

  // Status pill on right
  const statusLabel = String(order.status || "Order Placed").toUpperCase();
  ctx.font = "700 16px sans-serif";
  const pillW = Math.max(170, ctx.measureText(statusLabel).width + 40);
  roundRect(ctx, innerX + innerW - pillW, y + 4, pillW, 34, 999);
  ctx.fillStyle = order.status === "Cancelled" ? "#FEE2E2" : "#ECFDF5";
  ctx.fill();
  ctx.fillStyle = order.status === "Cancelled" ? "#B91C1C" : "#046A38";
  ctx.textAlign = "center";
  ctx.fillText(statusLabel, innerX + innerW - pillW / 2, y + 27);

  y += 82;
  ctx.textAlign = "left";
  ctx.fillStyle = "#FF671F";
  ctx.font = "700 15px sans-serif";
  ctx.fillText("ORDER CONFIRMATION", innerX, y);

  y += 38;
  ctx.fillStyle = "#0F172A";
  ctx.font = "800 34px monospace";
  ctx.fillText(`#${order.orderId}`, innerX, y);

  y += 30;
  ctx.fillStyle = "#475569";
  ctx.font = "500 18px sans-serif";
  ctx.fillText(
    `Placed on ${formatDateIN(order.date)}  ·  Customer: ${order.customer?.fullName || "Sportify Customer"}`,
    innerX,
    y
  );

  y += 36;

  // Product Highlight Box
  roundRect(ctx, innerX, y, innerW, 292, 18);
  ctx.fillStyle = "#F8FAFC";
  ctx.fill();
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Preview image box
  const imgBoxX = innerX + 24;
  const imgBoxY = y + 26;
  const imgBoxSize = 240;
  roundRect(ctx, imgBoxX, imgBoxY, imgBoxSize, imgBoxSize, 14);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E2E8F0";
  ctx.stroke();

  const loadedPreview = await loadSafeDataImage(primaryItem?.previewDataUrl);
  if (loadedPreview) {
    ctx.drawImage(loadedPreview, imgBoxX + 12, imgBoxY + 12, imgBoxSize - 24, imgBoxSize - 24);
  } else {
    drawFallbackJerseyPreview(ctx, imgBoxX + 20, imgBoxY + 20, imgBoxSize - 40, primaryItem);
  }

  // Product info right side
  const infoX = imgBoxX + imgBoxSize + 30;
  let infoY = y + 52;
  ctx.fillStyle = "#046A38";
  ctx.font = "700 15px sans-serif";
  ctx.fillText(
    `${String(primaryItem?.sport || "Custom Sportswear").toUpperCase()}${extraCount > 0 ? `  (+${extraCount} MORE ITEM${extraCount > 1 ? "S" : ""})` : ""}`,
    infoX,
    infoY
  );

  infoY += 34;
  ctx.fillStyle = "#0F172A";
  ctx.font = "800 26px sans-serif";
  ctx.fillText(
    String(primaryItem?.productName || "Custom Sportswear Kit").slice(0, 32),
    infoX,
    infoY
  );

  infoY += 34;
  ctx.fillStyle = "#334155";
  ctx.font = "600 18px sans-serif";
  ctx.fillText(
    `Size: ${primaryItem?.size || "M"}   ·   Qty: ${primaryItem?.quantity || 1}   ·   Pattern: ${primaryItem?.pattern || "Custom"}`,
    infoX,
    infoY
  );

  if (primaryItem?.teamName || primaryItem?.name || primaryItem?.number) {
    infoY += 32;
    ctx.fillStyle = "#0F172A";
    ctx.font = "600 18px sans-serif";
    const parts = [
      primaryItem.teamName ? `Team: ${primaryItem.teamName}` : null,
      primaryItem.name ? `Player: ${primaryItem.name}` : null,
      primaryItem.number ? `#${primaryItem.number}` : null
    ].filter(Boolean);
    ctx.fillText(parts.join("  ·  ").slice(0, 44), infoX, infoY);
  }

  if (primaryItem?.fabric) {
    infoY += 30;
    ctx.fillStyle = "#475569";
    ctx.font = "500 17px sans-serif";
    ctx.fillText(`Fabric: ${primaryItem.fabric}   ·   Base + Print: ${formatINR(primaryItem.unitPrice || 0)}`, infoX, infoY);
  }

  y += 324;

  // Payment Breakdown Card
  const breakdown = extractOrderBreakdown(order);
  const payInfo = formatSafePaymentSummary(order);

  roundRect(ctx, innerX, y, innerW, 278, 18);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#E2E8F0";
  ctx.stroke();

  let py = y + 38;
  ctx.fillStyle = "#0F172A";
  ctx.font = "800 20px sans-serif";
  ctx.fillText("Payment & Price Breakdown", innerX + 24, py);
  ctx.textAlign = "right";
  ctx.fillStyle = payInfo.isConfirmedPaid ? "#046A38" : "#B45309";
  ctx.font = "700 16px sans-serif";
  ctx.fillText(`Payment: ${payInfo.paymentStatus}`, innerX + innerW - 24, py);
  ctx.textAlign = "left";

  const rows: Array<[string, string, boolean?]> = [
    ["Apparel Subtotal", formatINR(breakdown.baseSubtotal)],
    ["Customization Charges", formatINR(breakdown.customizationCharges)],
    ["Delivery Charges", breakdown.shipping === 0 ? "FREE" : formatINR(breakdown.shipping)],
    ["Discount", breakdown.discount > 0 ? `- ${formatINR(breakdown.discount)}` : "₹0"],
    ["Final Paid / Payable Amount", formatINR(breakdown.total), true]
  ];

  py += 20;
  for (const [label, value, isTotal] of rows) {
    py += 38;
    if (isTotal) {
      ctx.strokeStyle = "#CBD5E1";
      ctx.beginPath();
      ctx.moveTo(innerX + 24, py - 24);
      ctx.lineTo(innerX + innerW - 24, py - 24);
      ctx.stroke();
    }
    ctx.fillStyle = isTotal ? "#0F172A" : "#475569";
    ctx.font = isTotal ? "800 22px sans-serif" : "500 18px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, innerX + 24, py);

    ctx.fillStyle = isTotal ? "#FF671F" : "#0F172A";
    ctx.font = isTotal ? "800 24px sans-serif" : "600 18px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(value, innerX + innerW - 24, py);
  }
  ctx.textAlign = "left";

  y += 306;

  // Delivery Information
  if (hasDeliveryAddress) {
    roundRect(ctx, innerX, y, innerW, 134, 16);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.stroke();

    ctx.fillStyle = "#0F172A";
    ctx.font = "700 18px sans-serif";
    ctx.fillText("Delivery Information", innerX + 24, y + 36);

    ctx.fillStyle = "#334155";
    ctx.font = "500 17px sans-serif";
    const addr = `${order.customer?.address || ""}, ${order.customer?.city || ""}, ${order.customer?.state || ""} - ${order.customer?.pincode || ""}`;
    ctx.fillText(addr.slice(0, 74), innerX + 24, y + 70);

    const eta = order.expectedDeliveryDate
      ? `Estimated Delivery: ${formatDateIN(order.expectedDeliveryDate)}`
      : `Method: ${payInfo.methodLabel}`;
    ctx.fillStyle = "#046A38";
    ctx.font = "600 16px sans-serif";
    ctx.fillText(
      `${eta}${order.trackingNumber ? `  ·  Tracking: ${order.trackingNumber}` : ""}`,
      innerX + 24,
      y + 104
    );
  }

  // Footer
  const footerY = cardY + cardH - 54;
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(innerX, footerY - 30);
  ctx.lineTo(innerX + innerW, footerY - 30);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#0F172A";
  ctx.font = "700 20px sans-serif";
  ctx.fillText("Thank you for choosing DISEK – Spized for India!", width / 2, footerY);
  ctx.fillStyle = "#64748B";
  ctx.font = "500 15px sans-serif";
  ctx.fillText(`${BRAND.supportEmail}  ·  ${BRAND.supportCity}`, width / 2, footerY + 26);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Unable to encode order image."));
          return;
        }
        resolve(blob);
      },
      "image/png",
      1
    );
  });
}

export async function shareOrDownloadOrderImage(
  order: CustomerOrderRecord
): Promise<{ mode: "shared" | "downloaded" | "cancelled"; filename: string }> {
  const filename = `Sportify_Order_${order.orderId}.png`;
  const blob = await generateOrderSummaryPngBlob(order);
  const file = new File([blob], filename, { type: "image/png" });

  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: `DISEK – Spized for India Order #${order.orderId}`,
        text: `Order confirmation for #${order.orderId} (${formatINR(order.total)})`,
        files: [file]
      });
      return { mode: "shared", filename };
    } catch (err: any) {
      if (err?.name === "AbortError") {
        return { mode: "cancelled", filename };
      }
      // Fall through to local download on unsupported desktop/iframe share failure
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { mode: "downloaded", filename };
}
