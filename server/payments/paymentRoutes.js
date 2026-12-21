const { rateLimit } = require("express-rate-limit");
const {
  getRazorpayConfig,
  getAvailableProviders,
  createRazorpayOrder,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature
} = require("./paymentProviders");
const { recordOrderStatusHistory } = require("../orderTrackingRoutes");
const { logAudit } = require("../authMiddleware");

async function recordPaymentHistory(conn, paymentId, orderId, provider, status, note) {
  try {
    await conn.execute(
      `INSERT INTO payment_status_history (payment_id, order_id, provider, status, note)
       VALUES (?, ?, ?, ?, ?)`,
      [paymentId, orderId, provider, status, note ? String(note).slice(0, 255) : null]
    );
  } catch (error) {
    if (error.code !== "ER_NO_SUCH_TABLE") {
      console.error("Payment history error:", error.code || error.name);
    }
  }
}

function registerPaymentRoutes(app, db, requireAuth) {
  const paymentLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many payment requests. Try again later." }
  });

  // Public provider availability (never exposes secrets!)
  app.get("/api/payments/config", (_req, res) => {
    return res.json({
      currency: "INR",
      providers: getAvailableProviders()
    });
  });

  // Create payment order (server reads exact total from MySQL — never trusts client amount!)
  app.post("/api/payments/create-order", requireAuth, paymentLimiter, async (req, res) => {
    const orderId = String(req.body?.orderId || "").trim();
    const provider = String(req.body?.provider || "").trim().toLowerCase();

    if (!orderId || !["razorpay", "cod", "test_only"].includes(provider)) {
      return res.status(400).json({ message: "Valid orderId and provider are required." });
    }

    const isProd = process.env.NODE_ENV === "production";
    if (provider === "test_only" && isProd) {
      return res.status(403).json({
        message: "TEST ONLY payment mode is disabled in production."
      });
    }

    try {
      const [orders] = await db.execute(
        "SELECT id, order_id, user_id, total, payment_status, status FROM orders WHERE order_id = ?",
        [orderId]
      );
      if (!orders.length) {
        return res.status(404).json({ message: "Order not found." });
      }
      const order = orders[0];
      if (order.user_id !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied." });
      }
      if (["Paid", "Demo Paid"].includes(order.payment_status)) {
        return res.status(409).json({ message: "Order is already paid." });
      }

      // Compute exact amount server-side in INR & paise (ignore any req.body.amount!)
      const amountInr = Number(order.total);
      const amountPaise = Math.round(amountInr * 100);

      let providerOrderId = null;
      let status = "Pending";
      let keyId = null;

      if (provider === "razorpay") {
        const rzp = getRazorpayConfig();
        if (!rzp.enabled) {
          return res.status(503).json({
            message: "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
          });
        }
        const rzpOrder = await createRazorpayOrder({
          amountPaise,
          receipt: orderId,
          currency: "INR"
        });
        providerOrderId = rzpOrder.id;
        keyId = rzp.keyId;
      } else if (provider === "test_only") {
        providerOrderId = `TEST_ONLY_${orderId}`;
        status = "Demo Paid";
      }

      const [ins] = await db.execute(
        `INSERT INTO payments (order_id, provider, provider_order_id, amount, currency, status, paid_at)
         VALUES (?, ?, ?, ?, 'INR', ?, ${status === "Demo Paid" ? "NOW()" : "NULL"})`,
        [orderId, provider, providerOrderId, amountInr, status]
      );

      await recordPaymentHistory(db, ins.insertId, orderId, provider, status, "Payment initialized.");

      if (provider === "test_only") {
        await db.execute(
          "UPDATE orders SET payment_method = 'test_only', payment_status = 'Demo Paid' WHERE order_id = ?",
          [orderId]
        );
      }

      return res.status(201).json({
        paymentId: ins.insertId,
        orderId,
        provider,
        providerOrderId,
        amountInr,
        amountPaise,
        currency: "INR",
        status,
        keyId
      });
    } catch (error) {
      console.error("Create payment order error:", error.code || error.name);
      return res.status(error.status || 500).json({
        message: error.status ? error.message : "Unable to initialize payment."
      });
    }
  });

  // Verify Razorpay payment signature server-side (timing-safe HMAC-SHA256)
  app.post("/api/payments/verify", requireAuth, paymentLimiter, async (req, res) => {
    const orderId = String(req.body?.orderId || "").trim();
    const razorpayOrderId = String(req.body?.razorpay_order_id || "").trim();
    const razorpayPaymentId = String(req.body?.razorpay_payment_id || "").trim();
    const signature = String(req.body?.razorpay_signature || "").trim();

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !signature) {
      return res.status(400).json({ message: "Missing payment verification fields." });
    }

    const rzp = getRazorpayConfig();
    if (!rzp.enabled) {
      return res.status(503).json({ message: "Razorpay is not configured." });
    }

    const valid = verifyRazorpayPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      signature,
      keySecret: rzp.keySecret
    });

    if (!valid) {
      return res.status(400).json({ message: "Invalid payment signature." });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [payRows] = await conn.execute(
        `SELECT p.id, p.order_id, p.status, o.user_id
         FROM payments p
         JOIN orders o ON o.order_id = p.order_id
         WHERE p.order_id = ? AND p.provider_order_id = ?
         FOR UPDATE`,
        [orderId, razorpayOrderId]
      );

      if (!payRows.length) {
        await conn.rollback();
        return res.status(404).json({ message: "Payment record not found." });
      }

      const payment = payRows[0];
      if (payment.user_id !== req.user.id && req.user.role !== "admin") {
        await conn.rollback();
        return res.status(403).json({ message: "Access denied." });
      }

      if (payment.status !== "Paid") {
        await conn.execute(
          `UPDATE payments
           SET status = 'Paid', transaction_id = ?, paid_at = NOW()
           WHERE id = ?`,
          [razorpayPaymentId, payment.id]
        );
        await conn.execute(
          `UPDATE orders
           SET payment_method = 'razorpay', payment_status = 'Paid'
           WHERE order_id = ?`,
          [orderId]
        );
        await recordPaymentHistory(conn, payment.id, orderId, "razorpay", "Paid", "Signature verified.");
        await recordOrderStatusHistory(conn, orderId, "Paid", "Confirmed", "Payment verified via Razorpay.", req.user.id);
      }

      await conn.commit();
      await logAudit(db, {
        actor: req.user,
        action: "payment.verified",
        entityType: "payment",
        entityId: orderId,
        after: { provider: "razorpay", status: "Paid" },
        req
      });

      return res.json({ message: "Payment verified successfully.", orderId, status: "Paid" });
    } catch (error) {
      await conn.rollback().catch(() => {});
      console.error("Verify payment error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to verify payment." });
    } finally {
      conn.release();
    }
  });

  // Razorpay webhook endpoint (verifies x-razorpay-signature against raw body)
  app.post("/api/payments/webhook", async (req, res) => {
    const rzp = getRazorpayConfig();
    if (!rzp.webhookSecret) {
      return res.status(503).json({ message: "Webhook secret is not configured." });
    }

    const signature = String(req.headers["x-razorpay-signature"] || "");
    const rawBody = req.rawBody || "";

    if (!verifyRazorpayWebhookSignature({ rawBody, signature, webhookSecret: rzp.webhookSecret })) {
      return res.status(400).json({ message: "Invalid webhook signature." });
    }

    const event = req.body?.event;
    const entity = req.body?.payload?.payment?.entity;
    const rzpOrderId = entity?.order_id;
    const rzpPaymentId = entity?.id;

    if (!rzpOrderId || !["payment.captured", "payment.failed"].includes(event)) {
      return res.json({ received: true });
    }

    try {
      const [rows] = await db.execute(
        "SELECT id, order_id, status FROM payments WHERE provider_order_id = ?",
        [rzpOrderId]
      );
      if (!rows.length) {
        return res.json({ received: true });
      }
      const payment = rows[0];
      const nextStatus = event === "payment.captured" ? "Paid" : "Failed";

      if (payment.status !== "Paid") {
        await db.execute(
          `UPDATE payments
           SET status = ?, transaction_id = COALESCE(?, transaction_id),
               paid_at = CASE WHEN ? = 'Paid' THEN NOW() ELSE paid_at END
           WHERE id = ?`,
          [nextStatus, rzpPaymentId || null, nextStatus, payment.id]
        );
        await db.execute(
          "UPDATE orders SET payment_status = ? WHERE order_id = ?",
          [nextStatus, payment.order_id]
        );
        await recordPaymentHistory(db, payment.id, payment.order_id, "razorpay", nextStatus, `Webhook event: ${event}`);
      }

      return res.json({ received: true });
    } catch (error) {
      console.error("Webhook DB error:", error.code || error.name);
      return res.status(500).json({ message: "Webhook processing error." });
    }
  });
}

module.exports = { registerPaymentRoutes };
