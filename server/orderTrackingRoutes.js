const SUPPORTED_LANGUAGES = ["en", "ta", "hi", "bn", "mr", "te"];
const CANCELLABLE_STATUSES = ["Order Placed", "Confirmed"];

function serializeOrderRow(row) {
  return {
    orderId: row.order_id,
    date: row.created_at,
    customer:
      typeof row.customer_details === "string"
        ? JSON.parse(row.customer_details)
        : row.customer_details,
    items:
      typeof row.items === "string" ? JSON.parse(row.items) : row.items,
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    payment: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    orderReference: row.order_reference || null,
    discount: row.discount !== undefined ? Number(row.discount) : 0,
    taxAmount: row.tax_amount !== undefined ? Number(row.tax_amount) : 0,
    courierPartner: row.courier_partner || null,
    trackingNumber: row.tracking_number || null,
    expectedDeliveryDate: row.expected_delivery_date || null,
    cancellationReason: row.cancellation_reason || null
  };
}

async function recordOrderStatusHistory(db, orderId, stage, status, note, userId) {
  try {
    await db.execute(
      `INSERT INTO order_status_history (order_id, stage, status, note, changed_by_user_id)
       VALUES (?, ?, ?, ?, ?)`,
      [orderId, stage, status, note || null, userId || null]
    );
  } catch (error) {
    // Gracefully skip if additive migration 010 has not been applied yet
    if (error.code !== "ER_NO_SUCH_TABLE") {
      console.error("Order history log error:", error.code || error.message);
    }
  }
}

function registerOrderTrackingAndLanguageRoutes(app, db, requireAuth) {
  // Update preferred language (en, ta, hi, bn, mr, te)
  app.patch("/api/auth/language", requireAuth, async (req, res) => {
    try {
      const language = String(req.body?.language || "").trim().toLowerCase();

      if (!SUPPORTED_LANGUAGES.includes(language)) {
        return res.status(400).json({
          message: "Unsupported language code."
        });
      }

      await db.execute(
        "UPDATE users SET preferred_language = ? WHERE id = ?",
        [language, req.user.id]
      );

      return res.json({
        message: "Language preference updated.",
        language
      });
    } catch (error) {
      if (error.code === "ER_BAD_FIELD_ERROR") {
        return res.status(503).json({
          message:
            "Language column missing. Apply database/migrations/010_order_tracking_and_language.sql."
        });
      }

      console.error("Language update error:", error.code || error.message);
      return res.status(500).json({
        message: "Unable to update language preference."
      });
    }
  });

  // Single order details (owner or admin)
  app.get("/api/orders/:orderId", requireAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      const [rows] = await db.execute(
        "SELECT * FROM orders WHERE order_id = ?",
        [orderId]
      );

      if (rows.length === 0) {
        return res.status(404).json({ message: "Order not found." });
      }

      const row = rows[0];
      if (req.user.role !== "admin" && row.user_id !== req.user.id) {
        return res.status(403).json({ message: "Access denied." });
      }

      return res.json({ order: serializeOrderRow(row) });
    } catch (error) {
      console.error("Get order error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to fetch order." });
    }
  });

  // Order tracking timeline (reads order_status_history when migration 010 is applied)
  app.get("/api/orders/:orderId/tracking", requireAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      const [rows] = await db.execute(
        "SELECT * FROM orders WHERE order_id = ?",
        [orderId]
      );

      if (rows.length === 0) {
        return res.status(404).json({ message: "Order not found." });
      }

      const row = rows[0];
      if (req.user.role !== "admin" && row.user_id !== req.user.id) {
        return res.status(403).json({ message: "Access denied." });
      }

      let history = [];
      try {
        const [histRows] = await db.execute(
          `SELECT stage, status, note, created_at
           FROM order_status_history
           WHERE order_id = ?
           ORDER BY created_at ASC, id ASC`,
          [orderId]
        );
        history = histRows.map((h) => ({
          stage: h.stage,
          status: h.status,
          note: h.note || "",
          timestamp: h.created_at
        }));
      } catch (error) {
        if (error.code !== "ER_NO_SUCH_TABLE") throw error;
      }

      if (history.length === 0) {
        history = [
          {
            stage: row.status,
            status: row.status,
            note: "Current order status.",
            timestamp: row.created_at
          }
        ];
      }

      return res.json({
        orderId: row.order_id,
        status: row.status,
        courierPartner: row.courier_partner || null,
        trackingNumber: row.tracking_number || null,
        expectedDeliveryDate: row.expected_delivery_date || null,
        history
      });
    } catch (error) {
      console.error("Order tracking error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to load order tracking." });
    }
  });

  // Cancel order (owner only, only while Order Placed or Confirmed)
  app.post("/api/orders/:orderId/cancel", requireAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      const reason = String(req.body?.reason || "Cancelled by customer")
        .trim()
        .slice(0, 255);

      const [rows] = await db.execute(
        "SELECT * FROM orders WHERE order_id = ?",
        [orderId]
      );

      if (rows.length === 0) {
        return res.status(404).json({ message: "Order not found." });
      }

      const row = rows[0];
      if (row.user_id !== req.user.id) {
        return res.status(403).json({ message: "Access denied." });
      }

      if (!CANCELLABLE_STATUSES.includes(row.status)) {
        return res.status(409).json({
          message: `Order cannot be cancelled once it is "${row.status}".`
        });
      }

      try {
        await db.execute(
          `UPDATE orders
           SET status = 'Cancelled', cancellation_reason = ?
           WHERE order_id = ? AND user_id = ?`,
          [reason, orderId, req.user.id]
        );
      } catch (error) {
        if (error.code === "ER_BAD_FIELD_ERROR") {
          await db.execute(
            `UPDATE orders
             SET status = 'Cancelled'
             WHERE order_id = ? AND user_id = ?`,
            [orderId, req.user.id]
          );
        } else {
          throw error;
        }
      }

      await recordOrderStatusHistory(
        db,
        orderId,
        "Cancelled",
        "Cancelled",
        reason,
        req.user.id
      );

      return res.json({
        message: "Order cancelled successfully.",
        orderId,
        status: "Cancelled",
        cancellationReason: reason
      });
    } catch (error) {
      console.error("Cancel order error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to cancel order." });
    }
  });

  // Reorder helper: returns items from a previous order to add back to cart
  app.post("/api/orders/:orderId/reorder", requireAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      const [rows] = await db.execute(
        "SELECT user_id, items FROM orders WHERE order_id = ?",
        [orderId]
      );

      if (rows.length === 0) {
        return res.status(404).json({ message: "Order not found." });
      }

      const row = rows[0];
      if (row.user_id !== req.user.id) {
        return res.status(403).json({ message: "Access denied." });
      }

      const items =
        typeof row.items === "string" ? JSON.parse(row.items) : row.items;

      return res.json({
        message: "Items ready to add to your cart.",
        items
      });
    } catch (error) {
      console.error("Reorder error:", error.code || error.message);
      return res.status(500).json({ message: "Unable to reorder items." });
    }
  });
}

module.exports = {
  registerOrderTrackingAndLanguageRoutes,
  recordOrderStatusHistory,
  serializeOrderRow
};
