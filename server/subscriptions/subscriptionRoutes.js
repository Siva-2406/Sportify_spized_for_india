const { randomUUID } = require("crypto");
const { rateLimit } = require("express-rate-limit");
const { authorize, logAudit } = require("../authMiddleware");
const {
  getRazorpayConfig,
  createRazorpayOrder,
  verifyRazorpayPaymentSignature
} = require("../payments/paymentProviders");

const PLAN_CODE = "team_pro";

function computeExpiryDate(startDate, durationDays) {
  const d = new Date(startDate.getTime());
  d.setUTCDate(d.getUTCDate() + Math.max(1, Number(durationDays) || 30));
  return d;
}

function getRemainingDays(expiryDate) {
  if (!expiryDate) return 0;
  const diff = new Date(expiryDate).getTime() - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

async function getPlan(db) {
  const [rows] = await db.execute(
    `SELECT code, name, description, price_inr AS priceInr,
            duration_days AS durationDays, currency, is_active AS isActive
     FROM subscription_plans
     WHERE code = ?`,
    [PLAN_CODE]
  );
  if (!rows.length) {
    return {
      code: PLAN_CODE,
      name: "Sportify Team Pro",
      description: "Unlocks Team Builder, CSV roster import, Bulk Orders, and advanced customization for 30 days. Garments priced separately.",
      priceInr: 10,
      durationDays: 30,
      currency: "INR",
      isActive: true
    };
  }
  const p = rows[0];
  return {
    ...p,
    priceInr: Number(p.priceInr),
    durationDays: Number(p.durationDays),
    isActive: Boolean(p.isActive)
  };
}

async function getUserSubscriptionSummary(db, userId) {
  // Auto-mark expired active rows cleanly
  await db.execute(
    `UPDATE customer_subscriptions
     SET status = 'expired'
     WHERE user_id = ? AND status = 'active' AND expiry_date IS NOT NULL AND expiry_date <= NOW()`,
    [userId]
  );

  const [history] = await db.execute(
    `SELECT id, plan_code AS planCode, amount_inr AS amountInr, currency, status,
            start_date AS startDate, expiry_date AS expiryDate, provider,
            provider_order_id AS providerOrderId, transaction_id AS transactionId,
            created_at AS createdAt
     FROM customer_subscriptions
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 20`,
    [userId]
  );

  const activeSub = history.find(
    (s) => s.status === "active" && s.expiryDate && new Date(s.expiryDate).getTime() > Date.now()
  ) || null;

  return {
    active: Boolean(activeSub),
    status: activeSub ? "active" : history[0]?.status || "none",
    remainingDays: activeSub ? getRemainingDays(activeSub.expiryDate) : 0,
    subscription: activeSub
      ? { ...activeSub, amountInr: Number(activeSub.amountInr) }
      : history[0]
        ? { ...history[0], amountInr: Number(history[0].amountInr) }
        : null,
    history: history.map((h) => ({ ...h, amountInr: Number(h.amountInr) }))
  };
}

function registerSubscriptionRoutes(app, db, requireAuth) {
  const subLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 25,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many subscription requests. Please try again later." }
  });

  // Public plan details (price & duration ALWAYS come from MySQL)
  app.get("/api/subscriptions/plan", async (_req, res) => {
    try {
      const plan = await getPlan(db);
      const rzp = getRazorpayConfig();
      const isProd = process.env.NODE_ENV === "production";
      return res.json({
        plan,
        paymentProviders: {
          razorpayEnabled: rzp.enabled,
          razorpayKeyId: rzp.enabled ? rzp.keyId : null,
          testMode: rzp.isTestMode,
          devTestEnabled: !isProd
        }
      });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({
          plan: {
            code: PLAN_CODE,
            name: "Sportify Team Pro",
            priceInr: 10,
            durationDays: 30,
            currency: "INR",
            isActive: true
          },
          paymentProviders: {
            razorpayEnabled: false,
            razorpayKeyId: null,
            testMode: false,
            devTestEnabled: false
          }
        });
      }
      console.error("Subscription plan error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load subscription plan." });
    }
  });

  // Current user's live subscription status & history
  app.get("/api/subscriptions/me", requireAuth, async (req, res) => {
    try {
      const plan = await getPlan(db);
      const summary = await getUserSubscriptionSummary(db, req.user.id);
      const bypassForAdmin = req.user.role === "admin";
      return res.json({
        ...summary,
        hasTeamProAccess: bypassForAdmin || summary.active,
        adminBypass: bypassForAdmin,
        plan
      });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({
          active: false,
          hasTeamProAccess: req.user.role === "admin",
          status: "unavailable",
          remainingDays: 0,
          subscription: null,
          history: []
        });
      }
      console.error("Subscription me error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load subscription status." });
    }
  });

  // Create one-time Rs 10 / 30-day subscription payment order (never trusts client price!)
  app.post("/api/subscriptions/create-order", requireAuth, subLimiter, async (req, res) => {
    try {
      const plan = await getPlan(db);
      if (!plan.isActive) {
        return res.status(503).json({ message: "Team Pro subscription offer is currently paused." });
      }

      const existing = await getUserSubscriptionSummary(db, req.user.id);
      if (existing.active) {
        return res.status(409).json({
          message: `Your Team Pro subscription is already active (${existing.remainingDays} days remaining).`
        });
      }

      const isProd = process.env.NODE_ENV === "production";
      const requestedProvider = String(req.body?.provider || "razorpay").trim().toLowerCase();
      if (requestedProvider === "test_only" && isProd) {
        return res.status(403).json({
          code: "DEV_TEST_DISABLED",
          message: "TEST ONLY subscription activation is disabled in production."
        });
      }

      const amountInr = Number(plan.priceInr);
      const amountPaise = Math.round(amountInr * 100);
      const subId = randomUUID();
      let providerOrderId = null;
      let provider = requestedProvider;
      let keyId = null;

      if (provider === "razorpay") {
        const rzp = getRazorpayConfig();
        if (!rzp.enabled) {
          return res.status(503).json({
            code: "PAYMENT_NOT_CONFIGURED",
            message: "Razorpay is not configured yet. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server."
          });
        }
        const rzpOrder = await createRazorpayOrder({
          amountPaise,
          receipt: `SUB_${subId.slice(0, 12)}`,
          currency: plan.currency
        });
        providerOrderId = rzpOrder.id;
        keyId = rzp.keyId;
      } else if (provider === "test_only") {
        providerOrderId = `SUB_TEST_${subId.slice(0, 12)}`;
      } else {
        return res.status(400).json({ message: "Unsupported subscription payment provider." });
      }

      const start = provider === "test_only" ? new Date() : null;
      const expiry = start ? computeExpiryDate(start, plan.durationDays) : null;
      const initialStatus = provider === "test_only" ? "active" : "pending";

      await db.execute(
        `INSERT INTO customer_subscriptions
           (id, user_id, plan_code, amount_inr, currency, status, start_date, expiry_date, provider, provider_order_id, transaction_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          subId,
          req.user.id,
          plan.code,
          amountInr,
          plan.currency,
          initialStatus,
          start,
          expiry,
          provider,
          providerOrderId,
          provider === "test_only" ? `TX_${providerOrderId}` : null
        ]
      );

      await db.execute(
        `INSERT INTO subscription_transactions
           (id, subscription_id, user_id, provider, provider_order_id, transaction_id, amount_inr, currency, status, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          randomUUID(),
          subId,
          req.user.id,
          provider,
          providerOrderId,
          provider === "test_only" ? `TX_${providerOrderId}` : null,
          amountInr,
          plan.currency,
          initialStatus,
          provider === "test_only" ? "Dev TEST ONLY activation." : "Subscription order created."
        ]
      );

      return res.status(201).json({
        subscriptionId: subId,
        provider,
        providerOrderId,
        amountInr,
        amountPaise,
        currency: plan.currency,
        durationDays: plan.durationDays,
        status: initialStatus,
        keyId
      });
    } catch (error) {
      console.error("Create subscription order error:", error.code || error.name);
      return res.status(error.status || 500).json({
        message: error.status ? error.message : "Unable to start subscription checkout."
      });
    }
  });

  // Verify Razorpay signature and activate subscription inside a transaction (idempotent!)
  app.post("/api/subscriptions/verify", requireAuth, subLimiter, async (req, res) => {
    const rzpOrderId = String(req.body?.razorpay_order_id || "").trim();
    const rzpPaymentId = String(req.body?.razorpay_payment_id || "").trim();
    const signature = String(req.body?.razorpay_signature || "").trim();

    if (!rzpOrderId || !rzpPaymentId || !signature) {
      return res.status(400).json({ message: "Missing payment verification fields." });
    }

    const rzp = getRazorpayConfig();
    if (!rzp.enabled) {
      return res.status(503).json({ message: "Razorpay is not configured on the server." });
    }

    if (!verifyRazorpayPaymentSignature({
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      signature,
      keySecret: rzp.keySecret
    })) {
      return res.status(400).json({ message: "Invalid subscription payment signature." });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(
        `SELECT s.id, s.user_id, s.plan_code, s.amount_inr, s.currency, s.status, p.duration_days
         FROM customer_subscriptions s
         JOIN subscription_plans p ON p.code = s.plan_code
         WHERE s.provider_order_id = ?
         FOR UPDATE`,
        [rzpOrderId]
      );
      if (!rows.length) {
        await conn.rollback();
        return res.status(404).json({ message: "Subscription order not found." });
      }
      const sub = rows[0];
      if (sub.user_id !== req.user.id && req.user.role !== "admin") {
        await conn.rollback();
        return res.status(403).json({ message: "Access denied." });
      }

      if (sub.status !== "active") {
        const start = new Date();
        const expiry = computeExpiryDate(start, sub.duration_days);
        await conn.execute(
          `UPDATE customer_subscriptions
           SET status = 'active', start_date = ?, expiry_date = ?, transaction_id = ?
           WHERE id = ?`,
          [start, expiry, rzpPaymentId, sub.id]
        );
        await conn.execute(
          `INSERT INTO subscription_transactions
             (id, subscription_id, user_id, provider, provider_order_id, transaction_id, amount_inr, currency, status, note)
           VALUES (?, ?, ?, 'razorpay', ?, ?, ?, ?, 'active', 'Razorpay signature verified.')`,
          [randomUUID(), sub.id, sub.user_id, rzpOrderId, rzpPaymentId, Number(sub.amount_inr), sub.currency]
        );
      }

      await conn.commit();
      await logAudit(db, {
        actor: req.user,
        action: "subscription.activated",
        entityType: "customer_subscription",
        entityId: sub.id,
        after: { plan: sub.plan_code, status: "active" },
        req
      });

      const summary = await getUserSubscriptionSummary(db, sub.user_id);
      return res.json({ message: "Subscription activated successfully.", ...summary });
    } catch (error) {
      await conn.rollback().catch(() => {});
      console.error("Subscription verify error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to verify subscription payment." });
    } finally {
      conn.release();
    }
  });

  // Admin: Subscription metrics, subscriber list, and plan settings
  app.get("/api/admin/subscriptions", requireAuth, authorize("admin"), async (req, res) => {
    try {
      const status = String(req.query.status || "").trim();
      const params = [];
      let where = "";
      if (status) {
        if (!["pending", "active", "expired", "failed", "cancelled"].includes(status)) {
          return res.status(400).json({ message: "Invalid subscription status filter." });
        }
        where = "WHERE s.status = ?";
        params.push(status);
      }

      const [[stats]] = await db.execute(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN status = 'active' AND expiry_date > NOW() THEN 1 ELSE 0 END) AS active,
           SUM(CASE WHEN status = 'expired' OR (status = 'active' AND expiry_date <= NOW()) THEN 1 ELSE 0 END) AS expired,
           SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
           SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed,
           COALESCE(SUM(CASE WHEN status IN ('active', 'expired') THEN amount_inr ELSE 0 END), 0) AS revenueInr
         FROM customer_subscriptions`
      );

      const [rows] = await db.execute(
        `SELECT s.id, s.user_id AS userId, u.name AS customerName, u.email AS customerEmail,
                s.plan_code AS planCode, s.amount_inr AS amountInr, s.currency, s.status,
                s.start_date AS startDate, s.expiry_date AS expiryDate, s.provider,
                s.transaction_id AS transactionId, s.created_at AS createdAt
         FROM customer_subscriptions s
         LEFT JOIN users u ON u.id = s.user_id
         ${where}
         ORDER BY s.created_at DESC
         LIMIT 100`,
        params
      );

      const plan = await getPlan(db);
      return res.json({
        plan,
        stats: {
          total: Number(stats.total || 0),
          active: Number(stats.active || 0),
          expired: Number(stats.expired || 0),
          pending: Number(stats.pending || 0),
          failed: Number(stats.failed || 0),
          revenueInr: Number(stats.revenueInr || 0)
        },
        subscriptions: rows.map((r) => ({ ...r, amountInr: Number(r.amountInr) }))
      });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({
          unavailable: true,
          stats: { total: 0, active: 0, expired: 0, pending: 0, failed: 0, revenueInr: 0 },
          subscriptions: []
        });
      }
      console.error("Admin subscriptions list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load subscriptions." });
    }
  });

  app.patch("/api/admin/subscriptions/plan", requireAuth, authorize("admin"), async (req, res) => {
    try {
      const priceInr = Number(req.body?.priceInr);
      const durationDays = parseInt(req.body?.durationDays, 10);
      const isActive = req.body?.isActive !== undefined ? (req.body.isActive ? 1 : 0) : null;

      if (!Number.isFinite(priceInr) || priceInr < 1 || priceInr > 100000) {
        return res.status(400).json({ message: "Subscription price must be between INR 1 and 100,000." });
      }
      if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 365) {
        return res.status(400).json({ message: "Validity must be between 1 and 365 days." });
      }

      const before = await getPlan(db);
      await db.execute(
        `UPDATE subscription_plans
         SET price_inr = ?, duration_days = ?, is_active = COALESCE(?, is_active)
         WHERE code = ?`,
        [priceInr, durationDays, isActive, PLAN_CODE]
      );
      const after = await getPlan(db);

      await logAudit(db, {
        actor: req.user,
        action: "subscription.plan_updated",
        entityType: "subscription_plan",
        entityId: PLAN_CODE,
        before,
        after,
        req
      });

      return res.json({ plan: after });
    } catch (error) {
      console.error("Admin plan update error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to update subscription plan." });
    }
  });
}

module.exports = {
  registerSubscriptionRoutes,
  computeExpiryDate,
  getRemainingDays,
  PLAN_CODE
};
