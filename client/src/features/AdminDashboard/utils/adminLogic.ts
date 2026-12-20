export type UserRole = "customer" | "admin" | "super_admin";

export interface BackendApiContract {
  id: string;
  method: "GET" | "POST" | "PATCH" | "DELETE";
  endpoint: string;
  purpose: string;
  status: "live" | "required";
  auth: "Public" | "Customer" | "Admin" | "Super Admin";
  notes: string;
}

export const BACKEND_LIVE_ORDER_STATUSES = [
  "Order Placed",
  "Confirmed",
  "In Production",
  "Shipped",
  "Delivered",
  "Cancelled"
] as const;

export const EXTENDED_ORDER_WORKFLOW_STAGES = [
  "Order Placed",
  "Design Under Review",
  "Design Approved",
  "Payment Confirmed",
  "In Production",
  "Quality Checking",
  "Shipped",
  "Delivered",
  "Cancelled"
] as const;

export type BackendOrderStatus = (typeof BACKEND_LIVE_ORDER_STATUSES)[number];
export type ExtendedOrderStage = (typeof EXTENDED_ORDER_WORKFLOW_STAGES)[number];

/**
 * Maps extended 9-stage production workflow labels to the 6 statuses accepted
 * by the existing untouched backend PATCH /api/admin/orders/:orderId/status endpoint.
 */
export function mapWorkflowStageToBackendStatus(stage: string): BackendOrderStatus {
  switch (stage) {
    case "Order Placed":
      return "Order Placed";
    case "Design Under Review":
    case "Design Approved":
    case "Payment Confirmed":
    case "Confirmed":
      return "Confirmed";
    case "In Production":
    case "Quality Checking":
      return "In Production";
    case "Shipped":
      return "Shipped";
    case "Delivered":
      return "Delivered";
    case "Cancelled":
      return "Cancelled";
    default:
      return "Order Placed";
  }
}

export function isAdminRole(role?: string | null): boolean {
  return role === "admin" || role === "super_admin";
}

export function isSuperAdminRole(role?: string | null): boolean {
  return role === "super_admin";
}

/**
 * Neutralizes CSV spreadsheet formula injection (=, +, -, @, tab, CR) and quotes RFC 4180 cells.
 */
export function sanitizeCsvCell(raw: unknown): string {
  const str = raw === null || raw === undefined ? "" : String(raw);
  const needsFormulaGuard =
    /^\s*[=+\-@]|^[\t\r\n]/.test(str);
  const safe = needsFormulaGuard ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildOrdersCsv(orders: Array<Record<string, any>>): string {
  const headers = [
    "Order ID",
    "Customer Name",
    "Customer Email",
    "City",
    "State",
    "Items Count",
    "Total (INR)",
    "Payment Status",
    "Status",
    "Date"
  ];
  const rows = orders.map((order) => [
    order.orderId || "",
    order.customerName || order.customer?.fullName || "",
    order.customerEmail || "",
    order.customer?.city || "",
    order.customer?.state || "",
    Array.isArray(order.items) ? order.items.length : 0,
    Number(order.total || 0).toFixed(2),
    order.paymentStatus || order.payment || "",
    order.status || "",
    order.date || ""
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(","))
    .join("\n");
}

export function buildCustomersCsv(customers: Array<Record<string, any>>): string {
  const headers = [
    "Customer ID",
    "Full Name",
    "Email",
    "City",
    "State",
    "Orders Count",
    "Total Spend (INR)",
    "Account Status",
    "Source"
  ];
  const rows = customers.map((c) => [
    c.id || "",
    c.name || "",
    c.email || "",
    c.city || "",
    c.state || "",
    Number(c.ordersCount || 0),
    Number(c.totalSpend || 0).toFixed(2),
    c.status || "Active",
    c.source || "Backend Orders"
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(","))
    .join("\n");
}

export interface CustomerSummaryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  ordersCount: number;
  totalSpend: number;
  lastOrderDate: string;
  status: "Active" | "Inactive";
  source: "Backend Orders" | "Preview Sample";
  orders: Array<Record<string, any>>;
}

export function deriveCustomersFromOrders(orders: Array<Record<string, any>>): CustomerSummaryRow[] {
  const byEmail = new Map<string, CustomerSummaryRow>();

  for (const order of orders) {
    const email = String(order.customerEmail || order.customer?.email || "").trim().toLowerCase();
    const key = email || `guest-${order.userId || order.orderId}`;
    const existing = byEmail.get(key);
    const total = Number(order.total || 0);
    const date = String(order.date || "");

    if (!existing) {
      byEmail.set(key, {
        id: String(order.userId || key),
        name: order.customerName || order.customer?.fullName || "Customer",
        email: order.customerEmail || "hidden@sportify.in",
        phone: order.customer?.phone ? `+91 ${order.customer.phone}` : "Not provided",
        city: order.customer?.city || "—",
        state: order.customer?.state || "—",
        ordersCount: 1,
        totalSpend: total,
        lastOrderDate: date,
        status: "Active",
        source: "Backend Orders",
        orders: [order]
      });
    } else {
      existing.ordersCount += 1;
      existing.totalSpend += total;
      if (date > existing.lastOrderDate) {
        existing.lastOrderDate = date;
      }
      existing.orders.push(order);
    }
  }

  return Array.from(byEmail.values()).sort((a, b) => b.totalSpend - a.totalSpend);
}

export interface DashboardAnalyticsSnapshot {
  monthlyRevenue: Array<{ label: string; revenue: number; orders: number }>;
  dailyOrders: Array<{ label: string; orders: number }>;
  statusBreakdown: Array<{ status: string; count: number; pct: number }>;
  sportBreakdown: Array<{ sport: string; revenue: number; kits: number }>;
  garmentBreakdown: Array<{ garment: string; count: number }>;
  averageOrderValue: number;
}

export function computeAnalyticsFromOrders(
  orders: Array<Record<string, any>>,
  catalogProducts: Array<Record<string, any>> = []
): DashboardAnalyticsSnapshot {
  const statusCounts = new Map<string, number>();
  const sportStats = new Map<string, { revenue: number; kits: number }>();
  const garmentStats = new Map<string, number>();
  const monthBuckets = new Map<string, { revenue: number; orders: number }>();
  const dayBuckets = new Map<string, number>();

  let totalRevenue = 0;
  let validOrderCount = 0;

  for (const order of orders) {
    const st = String(order.status || "Order Placed");
    statusCounts.set(st, (statusCounts.get(st) || 0) + 1);
    const isCancelled = st === "Cancelled";

    if (!isCancelled) {
      totalRevenue += Number(order.total || 0);
      validOrderCount += 1;
    }

    const parsedDate = order.date ? new Date(order.date) : null;
    if (parsedDate && !Number.isNaN(parsedDate.getTime())) {
      const istDate = new Date(
        parsedDate.getTime() + 330 * 60 * 1000
      );

      const mKey = istDate.toISOString().slice(0, 7);
      const prevM = monthBuckets.get(mKey) || { revenue: 0, orders: 0 };
      if (!isCancelled) {
        prevM.revenue += Number(order.total || 0);
      }
      prevM.orders += 1;
      monthBuckets.set(mKey, prevM);

      const dKey = istDate.toISOString().slice(0, 10);
      dayBuckets.set(dKey, (dayBuckets.get(dKey) || 0) + 1);
    }
    if (isCancelled) continue;
    const items = Array.isArray(order.items) ? order.items : [];
    for (const item of items) {
      const qty = Number(item.quantity || 1);
      const lineTotal = Number(item.unitPrice || 0) * qty;
      const catalogMatch = catalogProducts.find(
        (p) =>
          p.id === item.catalogProductId ||
          p.id === item.productId ||
          p.id === item.designSnapshot?.productId ||
          p.name === item.productName
      );

      const sport =
        item.sport ||
        item.sportName ||
        item.designSnapshot?.sportName ||
        catalogMatch?.sportName ||
        "Unknown Sport";

      const garment =
        item.garmentLabel ||
        item.garmentType ||
        item.designSnapshot?.garmentType ||
        catalogMatch?.garmentLabel ||
        "Unknown Garment";
      
      const prevSport = sportStats.get(sport) || { revenue: 0, kits: 0 };
      prevSport.revenue += lineTotal;
      prevSport.kits += qty;
      sportStats.set(sport, prevSport);

      garmentStats.set(garment, (garmentStats.get(garment) || 0) + qty);
    }
  }

  const totalCount = orders.length || 1;
  const statusBreakdown = Array.from(statusCounts.entries()).map(([status, count]) => ({
    status,
    count,
    pct: Math.round((count / totalCount) * 100)
  }));

  const sportBreakdown = Array.from(sportStats.entries())
    .map(([sport, val]) => ({ sport, ...val }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  const garmentBreakdown = Array.from(garmentStats.entries())
    .map(([garment, count]) => ({ garment, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const monthlyRevenue = Array.from(monthBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, val]) => ({
      label: new Date(`${key}-01T00:00:00Z`)
        .toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
          timeZone: "UTC"
        }),
      ...val
    }));

  const dailyOrders = Array.from(dayBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-10)
    .map(([key, ordersCount]) => ({
      label: new Date(`${key}T00:00:00Z`)
        .toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "2-digit",
          timeZone: "UTC"
        }),
      orders: ordersCount
    }));

  return {
    monthlyRevenue,
    dailyOrders,
    statusBreakdown,
    sportBreakdown,
    garmentBreakdown,
    averageOrderValue:
      validOrderCount > 0
        ? Math.round((totalRevenue / validOrderCount) * 100) / 100
        : 0
  };
}

export const BACKEND_API_CONTRACTS: BackendApiContract[] = [
  {
    id: "auth-login",
    method: "POST",
    endpoint: "/api/auth/login",
    purpose: "Authenticate customer or admin session (HttpOnly JWT cookie)",
    status: "live",
    auth: "Public",
    notes: "Returns { user: { id, name, email, role } }."
  },
  {
    id: "auth-me",
    method: "GET",
    endpoint: "/api/auth/me",
    purpose: "Verify active session & server-side user role",
    status: "live",
    auth: "Customer",
    notes: "Used by AuthProvider & AdminRouteGuard."
  },
  {
    id: "admin-dashboard",
    method: "GET",
    endpoint: "/api/admin/dashboard",
    purpose: "Fetch KPI summary & all customer orders",
    status: "live",
    auth: "Admin",
    notes: "Protected by requireAuth + requireAdmin on backend."
  },
  {
    id: "admin-order-status",
    method: "PATCH",
    endpoint: "/api/admin/orders/:orderId/status",
    purpose: "Update order production/fulfilment status",
    status: "live",
    auth: "Admin",
    notes: "Supports Order Placed, Confirmed, In Production, Shipped, Delivered, Cancelled."
  },
  {
    id: "admin-register",
    method: "POST",
    endpoint: "/api/admin/auth/register",
    purpose: "Invite-verified admin/super_admin onboarding",
    status: "required",
    auth: "Super Admin",
    notes: "Requires server-side invite_code verification & MySQL ENUM('customer','admin','super_admin')."
  },
  {
    id: "auth-forgot",
    method: "POST",
    endpoint: "/api/auth/forgot-password",
    purpose: "Email token password recovery for customers & admins",
    status: "required",
    auth: "Public",
    notes: "Requires password_reset_tokens table and transactional mailer."
  },
  {
    id: "admin-users",
    method: "GET",
    endpoint: "/api/admin/users",
    purpose: "List all registered customers with phone, account_status & last_login",
    status: "required",
    auth: "Admin",
    notes: "Currently derived from placed orders only until endpoint is added."
  },
  {
    id: "admin-user-status",
    method: "PATCH",
    endpoint: "/api/admin/users/:id/status",
    purpose: "Activate or deactivate customer accounts",
    status: "required",
    auth: "Admin",
    notes: "Requires account_status column in users table."
  },
  {
    id: "admin-products",
    method: "POST",
    endpoint: "/api/admin/products",
    purpose: "Create, edit, or toggle products in MySQL catalog",
    status: "required",
    auth: "Admin",
    notes: "Currently catalog products are served from modular frontend sport configs & backend/products.js."
  },
  {
    id: "admin-sports",
    method: "PATCH",
    endpoint: "/api/admin/sports/:slug",
    purpose: "Toggle sport visibility, descriptions, and 3D manifest metadata",
    status: "required",
    auth: "Admin",
    notes: "Requires sports table in MySQL."
  },
  {
    id: "admin-designs",
    method: "PATCH",
    endpoint: "/api/admin/designs/:designId/review",
    purpose: "Approve or reject custom 3D jersey submissions with notes",
    status: "required",
    auth: "Admin",
    notes: "Requires custom_designs table & cloud asset storage."
  },
  {
    id: "admin-audit",
    method: "GET",
    endpoint: "/api/admin/audit-logs",
    purpose: "Immutable admin action & login audit log",
    status: "required",
    auth: "Super Admin",
    notes: "Requires admin_audit_logs table on Express/MySQL."
  }
];
