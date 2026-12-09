import test from "node:test";
import assert from "node:assert/strict";
import {
  buildOrderTrackingTimeline,
  canCancelCustomerOrder,
  computeCustomerOrderStats,
  extractOrderBreakdown,
  filterAndSortCustomerOrders,
  formatSafePaymentSummary,
  paginateOrders,
  type CustomerOrderRecord
} from "../utils/orderLogic";

const SAMPLE_ORDERS: CustomerOrderRecord[] = [
  {
    orderId: "SS-1001",
    date: "2026-12-01T10:00:00.000Z",
    status: "Order Placed",
    payment: "cod",
    paymentStatus: "Pending",
    subtotal: 1149,
    shipping: 99,
    total: 1248,
    items: [
      {
        productName: "Power Play Match Jersey",
        sport: "Cricket",
        size: "M",
        quantity: 1,
        name: "KOHLI",
        number: "18",
        teamName: "BHARAT XI",
        unitPrice: 1149
      }
    ]
  },
  {
    orderId: "SS-1002",
    date: "2026-12-05T12:30:00.000Z",
    status: "In Production",
    payment: "demo",
    paymentStatus: "Demo Paid",
    subtotal: 2400,
    shipping: 0,
    total: 2400,
    items: [
      {
        productName: "Striker Pro Home Jersey",
        sport: "Football",
        size: "L",
        quantity: 2,
        teamName: "BENGALURU FC",
        unitPrice: 1200
      }
    ]
  },
  {
    orderId: "SS-1003",
    date: "2026-11-20T09:15:00.000Z",
    status: "Delivered",
    payment: "demo",
    paymentStatus: "Demo Paid",
    subtotal: 899,
    shipping: 99,
    total: 998,
    items: [
      {
        productName: "Hardwood Pro Sleeveless Jersey",
        sport: "Basketball",
        size: "XL",
        quantity: 1,
        teamName: "CHENNAI HOOPS",
        unitPrice: 899
      }
    ]
  },
  {
    orderId: "SS-1004",
    date: "2026-11-18T08:00:00.000Z",
    status: "Cancelled",
    payment: "cod",
    paymentStatus: "Pending",
    subtotal: 999,
    shipping: 99,
    total: 1098,
    cancellationReason: "Customer updated roster size",
    items: [
      {
        productName: "Raider Pro Kabaddi Jersey",
        sport: "Kabaddi",
        size: "M",
        quantity: 1,
        unitPrice: 999
      }
    ]
  }
];

test("computeCustomerOrderStats tallies all 7 KPI buckets accurately", () => {
  const stats = computeCustomerOrderStats(SAMPLE_ORDERS);
  assert.deepEqual(stats, {
    total: 4,
    pending: 1,
    confirmed: 0,
    inProduction: 1,
    shipped: 0,
    delivered: 1,
    cancelled: 1
  });
});

test("filterAndSortCustomerOrders supports search by order ID, product, team name, status, and value sort", () => {
  const byTeam = filterAndSortCustomerOrders(SAMPLE_ORDERS, { query: "bharat" });
  assert.equal(byTeam.length, 1);
  assert.equal(byTeam[0].orderId, "SS-1001");

  const byHighest = filterAndSortCustomerOrders(SAMPLE_ORDERS, { sortBy: "highest" });
  assert.deepEqual(
    byHighest.map((o) => o.orderId),
    ["SS-1002", "SS-1001", "SS-1004", "SS-1003"]
  );

  const onlyProd = filterAndSortCustomerOrders(SAMPLE_ORDERS, { statusFilter: "in_production" });
  assert.equal(onlyProd.length, 1);
  assert.equal(onlyProd[0].orderId, "SS-1002");
});

test("paginateOrders slices cleanly and clamps out-of-range page numbers", () => {
  const page1 = paginateOrders(SAMPLE_ORDERS, 1, 2);
  assert.equal(page1.items.length, 2);
  assert.equal(page1.totalPages, 2);

  const pageClamped = paginateOrders(SAMPLE_ORDERS, 99, 2);
  assert.equal(pageClamped.currentPage, 2);
  assert.equal(pageClamped.items.length, 2);
});

test("canCancelCustomerOrder allows only Order Placed and Confirmed", () => {
  assert.equal(canCancelCustomerOrder(SAMPLE_ORDERS[0]), true);
  assert.equal(canCancelCustomerOrder({ ...SAMPLE_ORDERS[0], status: "Confirmed" }), true);
  assert.equal(canCancelCustomerOrder(SAMPLE_ORDERS[1]), false);
  assert.equal(canCancelCustomerOrder(SAMPLE_ORDERS[2]), false);
  assert.equal(canCancelCustomerOrder(SAMPLE_ORDERS[3]), false);
});

test("extractOrderBreakdown separates base apparel subtotal from name/number customization charges", () => {
  const breakdown = extractOrderBreakdown(SAMPLE_ORDERS[0]);
  assert.equal(breakdown.baseSubtotal, 999);
  assert.equal(breakdown.customizationCharges, 150);
  assert.equal(breakdown.subtotal, 1149);
  assert.equal(breakdown.shipping, 99);
  assert.equal(breakdown.total, 1248);
});

test("buildOrderTrackingTimeline never auto-marks Delivered and handles Cancelled separately", () => {
  const pendingTimeline = buildOrderTrackingTimeline(SAMPLE_ORDERS[0]);
  assert.equal(pendingTimeline.isCancelled, false);
  assert.equal(pendingTimeline.milestones.length, 9);
  assert.equal(pendingTimeline.milestones[0].state, "current");
  assert.equal(pendingTimeline.milestones[8].state, "upcoming");

  const prodTimeline = buildOrderTrackingTimeline(SAMPLE_ORDERS[1]);
  assert.equal(prodTimeline.milestones[4].state, "current");
  assert.equal(prodTimeline.milestones[8].state, "upcoming");

  const cancelledTimeline = buildOrderTrackingTimeline(SAMPLE_ORDERS[3]);
  assert.equal(cancelledTimeline.isCancelled, true);
  assert.equal(cancelledTimeline.terminalEvent?.stage, "Cancelled");
});

test("formatSafePaymentSummary masks/never exposes raw PAN/card numbers", () => {
  const safe = formatSafePaymentSummary({
    ...SAMPLE_ORDERS[0],
    transactionId: "4111111111111111"
  });
  assert.equal(safe.transactionId, "Not assigned");
});
