export interface OrderItemRecord {
  id?: number | string;
  catalogProductId?: string;
  productName: string;
  sport?: string;
  sportSlug?: string;
  garmentType?: string;
  sleeveStyle?: string;
  collarStyle?: string;
  fabric?: string;
  colour?: string;
  secondary?: string;
  accent?: string;
  pattern?: string;
  size?: string;
  name?: string;
  number?: string;
  teamName?: string;
  clubName?: string;
  logoCount?: number;
  savedDesignId?: string | null;
  previewDataUrl?: string | null;
  backPreviewDataUrl?: string | null;
  quantity: number;
  baseUnitPrice?: number;
  customizationChargePerUnit?: number;
  unitPrice: number;
  totalPrice?: number;
}

export interface OrderHistoryEvent {
  stage: string;
  status: string;
  timestamp?: string | null;
  note?: string;
}

export interface CustomerOrderRecord {
  orderId: string;
  orderReference?: string;
  date: string;
  updatedAt?: string;
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  items: OrderItemRecord[];
  baseSubtotal?: number;
  customizationTotal?: number;
  subtotal: number;
  discount?: number;
  tax?: number;
  shipping: number;
  total: number;
  payment: string;
  paymentStatus: string;
  transactionId?: string | null;
  paymentDate?: string | null;
  status: string;
  courierPartner?: string | null;
  trackingNumber?: string | null;
  expectedDeliveryDate?: string | null;
  cancellationReason?: string | null;
  statusHistory?: OrderHistoryEvent[];
}

export const ORDER_TIMELINE_STAGES = [
  {
    key: "Order Placed",
    label: "Order Placed",
    description: "Order received by DISEK – Spized for India and assigned a production ID."
  },
  {
    key: "Payment Confirmed",
    label: "Payment Confirmed",
    description: "Order payment confirmation verified for production scheduling."
  },
  {
    key: "Design Under Review",
    label: "Design Under Review",
    description: "Artwork specialists check team name, jersey number, and crest placement."
  },
  {
    key: "Design Approved",
    label: "Design Approved",
    description: "Custom 3D kit specification approved for print."
  },
  {
    key: "Production Started",
    label: "Production Started",
    description: "Sublimation printing, fabric cutting, and athletic stitching underway."
  },
  {
    key: "Quality Check",
    label: "Quality Check",
    description: "Stitching strength, centimetre sizing, and colour fastness inspection."
  },
  {
    key: "Shipped",
    label: "Shipped",
    description: "Dispatched from workshop with courier tracking."
  },
  {
    key: "Out for Delivery",
    label: "Out for Delivery",
    description: "Courier partner is delivering your parcel to your Indian address."
  },
  {
    key: "Delivered",
    label: "Delivered",
    description: "Order delivered to recipient."
  }
] as const;

export type OrderStatusFilter =
  | "all"
  | "pending"
  | "confirmed"
  | "in_production"
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderSortKey = "newest" | "oldest" | "highest" | "lowest";

export function normalizeOrderFilterKey(status?: string | null): Exclude<OrderStatusFilter, "all"> {
  const s = String(status || "Order Placed").trim().toLowerCase();
  if (s === "cancelled" || s === "failed" || s === "payment failed") return "cancelled";
  if (s === "delivered") return "delivered";
  if (s === "shipped" || s === "out for delivery") return "shipped";
  if (
    s === "in production" ||
    s === "production started" ||
    s === "quality check" ||
    s === "quality checking"
  ) {
    return "in_production";
  }
  if (
    s === "confirmed" ||
    s === "payment confirmed" ||
    s === "design under review" ||
    s === "design approved"
  ) {
    return "confirmed";
  }
  return "pending";
}

export function computeCustomerOrderStats(orders: CustomerOrderRecord[]) {
  const stats = {
    total: orders.length,
    pending: 0,
    confirmed: 0,
    inProduction: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0
  };

  for (const order of orders) {
    const key = normalizeOrderFilterKey(order.status);
    if (key === "pending") stats.pending += 1;
    else if (key === "confirmed") stats.confirmed += 1;
    else if (key === "in_production") stats.inProduction += 1;
    else if (key === "shipped") stats.shipped += 1;
    else if (key === "delivered") stats.delivered += 1;
    else if (key === "cancelled") stats.cancelled += 1;
  }

  return stats;
}

export function filterAndSortCustomerOrders(
  orders: CustomerOrderRecord[],
  options: {
    query?: string;
    statusFilter?: OrderStatusFilter;
    sortBy?: OrderSortKey;
  } = {}
): CustomerOrderRecord[] {
  const query = String(options.query || "").trim().toLowerCase();
  const statusFilter = options.statusFilter || "all";
  const sortBy = options.sortBy || "newest";

  const filtered = orders.filter((order) => {
    if (statusFilter !== "all" && normalizeOrderFilterKey(order.status) !== statusFilter) {
      return false;
    }
    if (!query) return true;

    const haystacks = [
      order.orderId,
      order.orderReference,
      order.customer?.fullName,
      ...(order.items || []).flatMap((it) => [
        it.productName,
        it.sport,
        it.teamName,
        it.name,
        it.clubName
      ])
    ]
      .filter(Boolean)
      .map((s) => String(s).toLowerCase());

    return haystacks.some((text) => text.includes(query));
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === "oldest") {
      return new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime();
    }
    if (sortBy === "highest") {
      return Number(b.total || 0) - Number(a.total || 0);
    }
    if (sortBy === "lowest") {
      return Number(a.total || 0) - Number(b.total || 0);
    }
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
  });
}

export function paginateOrders<T>(items: T[], page: number, pageSize: number) {
  const safeSize = Math.max(1, Number(pageSize) || 5);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (currentPage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    totalItems,
    totalPages,
    currentPage,
    pageSize: safeSize
  };
}

export function canCancelCustomerOrder(order?: CustomerOrderRecord | null): boolean {
  if (!order) return false;
  return order.status === "Order Placed" || order.status === "Confirmed";
}

export function extractOrderBreakdown(order: CustomerOrderRecord) {
  const items = Array.isArray(order.items) ? order.items : [];
  let computedBase = 0;
  let computedCustomization = 0;

  for (const item of items) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const customPerUnit =
      item.customizationChargePerUnit !== undefined
        ? Number(item.customizationChargePerUnit)
        : (item.name ? 100 : 0) + (item.number ? 50 : 0);
    const unitPrice = Number(item.unitPrice) || 0;
    const baseUnit =
      item.baseUnitPrice !== undefined
        ? Number(item.baseUnitPrice)
        : Math.max(0, unitPrice - customPerUnit);

    computedBase += baseUnit * qty;
    computedCustomization += customPerUnit * qty;
  }

  const baseSubtotal =
    order.baseSubtotal !== undefined ? Number(order.baseSubtotal) : computedBase;
  const customizationCharges =
    order.customizationTotal !== undefined
      ? Number(order.customizationTotal)
      : computedCustomization;
  const subtotal =
    order.subtotal !== undefined ? Number(order.subtotal) : baseSubtotal + customizationCharges;
  const discount = Number(order.discount || 0);
  const tax = Number(order.tax || 0);
  const shipping = Number(order.shipping || 0);
  const total =
    order.total !== undefined ? Number(order.total) : subtotal - discount + tax + shipping;

  return {
    baseSubtotal,
    customizationCharges,
    subtotal,
    discount,
    tax,
    shipping,
    total
  };
}

function getReachedTimelineIndex(order: CustomerOrderRecord, history: OrderHistoryEvent[]): number {
  const status = String(order.status || "Order Placed");
  const isPaid = String(order.paymentStatus || "").toLowerCase().includes("paid");

  const stageNames = new Set(history.map((h) => String(h.stage || h.status || "")));

  if (status === "Delivered") return 8;
  if (stageNames.has("Out for Delivery") || status === "Out for Delivery") return 7;
  if (status === "Shipped" || stageNames.has("Shipped")) return 6;
  if (stageNames.has("Quality Check") || stageNames.has("Quality Checking")) return 5;
  if (status === "In Production" || stageNames.has("Production Started")) return 4;
  if (stageNames.has("Design Approved")) return 3;
  if (stageNames.has("Design Under Review")) return 2;
  if (status === "Confirmed") return 3;
  if (isPaid || stageNames.has("Payment Confirmed")) return 1;
  return 0;
}

export interface TimelineMilestone {
  key: string;
  label: string;
  description: string;
  state: "completed" | "current" | "upcoming";
  timestamp: string | null;
}

export function buildOrderTrackingTimeline(
  order: CustomerOrderRecord,
  historyOverride?: OrderHistoryEvent[]
): {
  isCancelled: boolean;
  isFailed: boolean;
  milestones: TimelineMilestone[];
  terminalEvent: OrderHistoryEvent | null;
} {
  const history = Array.isArray(historyOverride)
    ? historyOverride
    : Array.isArray(order.statusHistory)
      ? order.statusHistory
      : [];
  const statusLower = String(order.status || "").toLowerCase();
  const isCancelled = statusLower === "cancelled";
  const isFailed =
    statusLower === "failed" ||
    statusLower === "payment failed" ||
    String(order.paymentStatus || "").toLowerCase() === "failed";

  const timestampByStage = new Map<string, string>();
  for (const ev of history) {
    const k = String(ev.stage || ev.status || "").trim();
    if (k && ev.timestamp) {
      timestampByStage.set(k, ev.timestamp);
    }
  }
  if (!timestampByStage.has("Order Placed") && order.date) {
    timestampByStage.set("Order Placed", order.date);
  }

  if (isCancelled || isFailed) {
    const reachedBeforeCancel = history.reduce((maxIdx, ev) => {
      const idx = ORDER_TIMELINE_STAGES.findIndex(
        (s) => s.key === ev.stage || s.key === ev.status
      );
      return idx > maxIdx ? idx : maxIdx;
    }, 0);

    const terminalEvent =
      history.find((h) => /cancel|fail/i.test(`${h.stage} ${h.status}`)) || {
        stage: isCancelled ? "Cancelled" : "Payment Failed",
        status: order.status,
        timestamp: order.updatedAt || order.date || null,
        note:
          order.cancellationReason ||
          (isCancelled ? "Order was cancelled." : "Payment verification failed.")
      };

    return {
      isCancelled,
      isFailed,
      terminalEvent,
      milestones: ORDER_TIMELINE_STAGES.map((stage, idx) => ({
        key: stage.key,
        label: stage.label,
        description: stage.description,
        state: idx <= reachedBeforeCancel ? "completed" : "upcoming",
        timestamp: timestampByStage.get(stage.key) || null
      }))
    };
  }

  const reachedIndex = getReachedTimelineIndex(order, history);

  return {
    isCancelled: false,
    isFailed: false,
    terminalEvent: null,
    milestones: ORDER_TIMELINE_STAGES.map((stage, idx) => {
      let state: "completed" | "current" | "upcoming" = "upcoming";
      if (order.status === "Delivered") {
        state = "completed";
      } else if (idx < reachedIndex) {
        state = "completed";
      } else if (idx === reachedIndex) {
        state = "current";
      }

      const fallbackMap: Record<string, string> = {
        "Design Approved": "Confirmed",
        "Production Started": "In Production",
        "Quality Check": "Quality Checking"
      };
      const ts =
        timestampByStage.get(stage.key) ||
        (fallbackMap[stage.key] ? timestampByStage.get(fallbackMap[stage.key]) : undefined) ||
        null;

      return {
        key: stage.key,
        label: stage.label,
        description: stage.description,
        state,
        timestamp: ts
      };
    })
  };
}

export function formatSafePaymentSummary(order: CustomerOrderRecord) {
  const methodMap: Record<string, string> = {
    cod: "Cash on Delivery",
    demo: "Simulated Online / UPI (Demo)",
    upi: "UPI",
    card: "Card",
    netbanking: "NetBanking"
  };
  const methodKey = String(order.payment || "").toLowerCase();
  const methodLabel = methodMap[methodKey] || (order.payment ? String(order.payment) : "Standard");
  const rawTxn = order.transactionId ? String(order.transactionId).trim() : "";

  return {
    methodLabel,
    paymentStatus: order.paymentStatus || "Pending",
    transactionId: rawTxn && !/\d{12,19}/.test(rawTxn) ? rawTxn : "Not assigned",
    paymentDate: order.paymentDate || null,
    isConfirmedPaid: String(order.paymentStatus || "").toLowerCase() === "paid" ||
      String(order.paymentStatus || "").toLowerCase() === "demo paid"
  };
}
