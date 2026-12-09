import test from "node:test";
import assert from "node:assert/strict";
import {
  nextThemeMode,
  normalizeThemeMode,
  resolveTheme
} from "../../../context/themeLogic.ts";
import {
  BACKEND_API_CONTRACTS,
  BACKEND_LIVE_ORDER_STATUSES,
  EXTENDED_ORDER_WORKFLOW_STAGES,
  buildCustomersCsv,
  buildOrdersCsv,
  computeAnalyticsFromOrders,
  deriveCustomersFromOrders,
  isAdminRole,
  isSuperAdminRole,
  mapWorkflowStageToBackendStatus,
  sanitizeCsvCell
} from "../utils/adminLogic.ts";
import { getGarmentManifestDescriptor } from "../../Customizer/assets/manifest.ts";

test("Theme logic handles normalization, system default, and cycling cleanly", () => {
  assert.equal(normalizeThemeMode("dark"), "dark");
  assert.equal(normalizeThemeMode("system"), "system");
  assert.equal(normalizeThemeMode("invalid-mode"), "light");

  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");

  assert.equal(nextThemeMode("light"), "dark");
  assert.equal(nextThemeMode("dark"), "system");
  assert.equal(nextThemeMode("system"), "light");
});

test("RBAC role helpers restrict customer role and allow admin & super_admin", () => {
  assert.equal(isAdminRole("customer"), false);
  assert.equal(isAdminRole(null), false);
  assert.equal(isAdminRole(undefined), false);
  assert.equal(isAdminRole("admin"), true);
  assert.equal(isAdminRole("super_admin"), true);

  assert.equal(isSuperAdminRole("admin"), false);
  assert.equal(isSuperAdminRole("customer"), false);
  assert.equal(isSuperAdminRole("super_admin"), true);
});

test("CSV sanitization neutralizes spreadsheet formula injection", () => {
  assert.equal(sanitizeCsvCell("=CMD('calc')"), "\"'=CMD('calc')\"");
  assert.equal(sanitizeCsvCell("+1+2"), "\"'+1+2\"");
  assert.equal(sanitizeCsvCell("-SUM(A1:A2)"), "\"'-SUM(A1:A2)\"");
  assert.equal(sanitizeCsvCell("@attacker"), "\"'@attacker\"");
  assert.equal(sanitizeCsvCell('Virat "King"'), '"Virat ""King"""');

  const ordersCsv = buildOrdersCsv([
    {
      orderId: "SI-1001",
      customerName: "=EVIL()",
      customerEmail: "team@club.in",
      customer: { city: "Bengaluru", state: "Karnataka" },
      items: [{ productName: "Cricket Jersey", quantity: 11 }],
      total: 10989,
      paymentStatus: "COD Pending",
      status: "Order Placed",
      date: "2026-12-09T10:00:00Z"
    }
  ]);
  assert.ok(ordersCsv.includes("\"'=EVIL()\""));

  const customersCsv = buildCustomersCsv([
    {
      id: "42",
      name: "Ananya Sharma",
      email: "ananya@academy.in",
      city: "Pune",
      state: "Maharashtra",
      ordersCount: 2,
      totalSpend: 3200,
      status: "Active"
    }
  ]);
  assert.ok(customersCsv.includes("Ananya Sharma"));
});

test("9-stage production workflow maps cleanly onto 6 backend-supported statuses", () => {
  const validSet = new Set<string>(BACKEND_LIVE_ORDER_STATUSES);
  for (const stage of EXTENDED_ORDER_WORKFLOW_STAGES) {
    const mapped = mapWorkflowStageToBackendStatus(stage);
    assert.ok(validSet.has(mapped), `Mapped status '${mapped}' must be supported by backend`);
  }
  assert.equal(mapWorkflowStageToBackendStatus("Quality Checking"), "In Production");
  assert.equal(mapWorkflowStageToBackendStatus("Design Approved"), "Confirmed");
});

test("Customer derivation & analytics aggregation calculate accurate totals", () => {
  const sampleOrders = [
    {
      orderId: "ORD-1",
      userId: 10,
      customerName: "Rohan Verma",
      customerEmail: "rohan@club.in",
      customer: { phone: "9876543210", city: "Jaipur", state: "Rajasthan" },
      items: [{ productId: "cricket-match-jersey", productName: "Cricket Jersey", quantity: 2, unitPrice: 999 }],
      total: 1998,
      status: "Confirmed",
      date: "2026-11-15T09:00:00Z"
    },
    {
      orderId: "ORD-2",
      userId: 10,
      customerName: "Rohan Verma",
      customerEmail: "rohan@club.in",
      customer: { phone: "9876543210", city: "Jaipur", state: "Rajasthan" },
      items: [{ productId: "kabaddi-comp-jersey", productName: "Kabaddi Jersey", quantity: 1, unitPrice: 899 }],
      total: 899,
      status: "Delivered",
      date: "2026-12-01T12:00:00Z"
    }
  ];

  const customers = deriveCustomersFromOrders(sampleOrders);
  assert.equal(customers.length, 1);
  assert.equal(customers[0].ordersCount, 2);
  assert.equal(customers[0].totalSpend, 2897);

  const analytics = computeAnalyticsFromOrders(sampleOrders);
  assert.equal(analytics.averageOrderValue, 1449);
  assert.equal(analytics.statusBreakdown.length, 2);
  assert.equal(analytics.monthlyRevenue.length, 2);
  assert.ok(BACKEND_API_CONTRACTS.some((c) => c.status === "live"));
  assert.ok(BACKEND_API_CONTRACTS.some((c) => c.status === "required"));
});

test("GLB manifest descriptor lookup resolves sport garments accurately", () => {
  const cricketDesc = getGarmentManifestDescriptor("cricket", "cricket-match-jersey");
  assert.ok(cricketDesc);
  assert.equal(cricketDesc.expectedGlbPath, "/models/sports/cricket/cricket-match-jersey.glb");
  assert.equal(cricketDesc.status, "parametric-prototype");

  const swimDesc = getGarmentManifestDescriptor("swimming", "swimming-womens-swimsuit");
  assert.ok(swimDesc);
  assert.equal(swimDesc.archetype, "swimsuit");
});
