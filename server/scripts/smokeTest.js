/**
 * Automated end-to-end HTTP smoke tests for Sportify API.
 * Defaults to live Railway URL unless SMOKE_API_URL is set.
 * Usage: node server/scripts/smokeTest.js
 */
const assert = require("assert");

const API = (process.env.SMOKE_API_URL || "https://disek-api-production.up.railway.app").replace(/\/$/, "");

async function req(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers || {})
    }
  });
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
}

async function run() {
  console.log(`Running Sportify API smoke tests against: ${API}\n`);
  let passed = 0;

  async function check(name, fn) {
    await fn();
    passed++;
    console.log(`PASS ${passed}: ${name}`);
  }

  await check("GET /health returns ok + db connected", async () => {
    const r = await req("/health");
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.status, "ok");
    assert.strictEqual(r.body.db, "connected");
  });

  await check("GET /api/health returns ok + db connected", async () => {
    const r = await req("/api/health");
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.db, "connected");
  });

  await check("GET /api/products returns live catalogue across 15 sports", async () => {
    const r = await req("/api/products");
    assert.strictEqual(r.status, 200);
    const list = r.body.products || [];
    assert(list.length >= 15, `Expected >= 15 products, got ${list.length}`);
    const sports = new Set(list.map((p) => p.sportSlug));
    assert.strictEqual(sports.size, 15, `Expected 15 sports, got ${sports.size}`);
  });

  await check("GET /api/payments/config hides secrets and disables test_only in prod", async () => {
    const r = await req("/api/payments/config");
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.currency, "INR");
    assert.strictEqual(r.body.providers.cod.enabled, true);
    assert.strictEqual(r.body.providers.razorpay.keySecret, undefined);
    if (API.startsWith("https://")) {
      assert.strictEqual(r.body.providers.test_only.enabled, false);
    }
  });

  await check("GET /api/chat/suggestions responds with honest availability", async () => {
    const r = await req("/api/chat/suggestions");
    assert.strictEqual(r.status, 200);
    assert.strictEqual(typeof r.body.aiConfigured, "boolean");
    assert(Array.isArray(r.body.suggestions));
  });

  await check("Unauthenticated access blocked (HTTP 401) on protected routes", async () => {
    const protectedPaths = [
      "/api/auth/me",
      "/api/orders",
      "/api/designs",
      "/api/admin/dashboard",
      "/api/admin/staff",
      "/api/production/jobs",
      "/api/support/tickets",
      "/api/team/teams"
    ];
    for (const p of protectedPaths) {
      const r = await req(p);
      assert.strictEqual(r.status, 401, `Expected 401 on ${p}, got ${r.status}`);
    }
  });

  await check("Invalid login returns HTTP 401 (no stack trace)", async () => {
    const r = await req("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "nonexistent@sportifyindia.invalid", password: "wrong-password-123" })
    });
    assert([401, 400].includes(r.status), `Expected 400/401, got ${r.status}`);
    assert.strictEqual(r.body?.stack, undefined);
  });

  console.log(`\nALL ${passed} SMOKE TESTS PASSED!`);
}

run().catch((err) => {
  console.error("SMOKE TEST FAILED:", err.message);
  process.exit(1);
});
