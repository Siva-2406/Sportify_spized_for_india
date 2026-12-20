const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { authorize, logAudit } = require("./authMiddleware");

const STAFF_ROLES = ["admin", "production", "team", "support"];
const ALL_ROLES = ["customer", ...STAFF_ROLES];

function escapeCsvCell(value) {
  const s = String(value ?? "");
  // Prevent CSV formula injection (=, +, -, @, tab, CR)
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function registerAdminPortalRoutes(app, db, requireAuth) {
  const onlyAdmin = [requireAuth, authorize("admin")];

  // 1. Audit Logs (paginated, searchable, filterable)
  app.get("/api/admin/audit-logs", ...onlyAdmin, async (req, res) => {
    try {
      const search = String(req.query.search || "").trim().slice(0, 100);
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
      const offset = (page - 1) * limit;
      const like = `%${search}%`;

      const [[countRow]] = await db.execute(
        `SELECT COUNT(*) AS total
         FROM audit_logs
         WHERE actor_email LIKE ? OR action LIKE ? OR entity_type LIKE ? OR entity_id LIKE ?`,
        [like, like, like, like]
      );

      const [rows] = await db.execute(
        `SELECT id, actor_user_id AS actorUserId, actor_email AS actorEmail,
                action, entity_type AS entityType, entity_id AS entityId,
                before_summary AS beforeSummary, after_summary AS afterSummary,
                ip_address AS ipAddress, created_at AS createdAt
         FROM audit_logs
         WHERE actor_email LIKE ? OR action LIKE ? OR entity_type LIKE ? OR entity_id LIKE ?
         ORDER BY created_at DESC
         LIMIT ${limit} OFFSET ${offset}`,
        [like, like, like, like]
      );

      const total = Number(countRow.total);
      return res.json({
        logs: rows,
        pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }
      });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({ logs: [], unavailable: true, pagination: { page: 1, limit: 25, total: 0, totalPages: 1 } });
      }
      console.error("Audit log list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load audit logs." });
    }
  });

  // 2. Staff Management (list, create, update role/active — protects self & last active admin)
  app.get("/api/admin/staff", ...onlyAdmin, async (_req, res) => {
    try {
      const [rows] = await db.execute(
        `SELECT id, name, email, role, auth_provider AS authProvider,
                is_active AS isActive, last_login_at AS lastLoginAt, created_at AS createdAt
         FROM users
         WHERE role IN ('admin', 'production', 'team', 'support')
         ORDER BY FIELD(role, 'admin', 'production', 'team', 'support'), name ASC`
      );
      return res.json({
        staff: rows.map((r) => ({ ...r, isActive: Boolean(r.isActive) }))
      });
    } catch (error) {
      console.error("Staff list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load staff accounts." });
    }
  });

  app.post("/api/admin/staff", ...onlyAdmin, async (req, res) => {
    try {
      const name = String(req.body?.name || "").trim();
      const email = String(req.body?.email || "").trim().toLowerCase();
      const role = String(req.body?.role || "").trim();
      const password = String(req.body?.password || "");

      if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Valid name and email are required." });
      }
      if (!STAFF_ROLES.includes(role)) {
        return res.status(400).json({ message: "Invalid staff role." });
      }
      if (password.length < 10 || Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
          message: "Temporary password must be 10 characters minimum (72 bytes max)."
        });
      }

      const [existing] = await db.execute("SELECT id FROM users WHERE email = ?", [email]);
      if (existing.length > 0) {
        return res.status(409).json({ message: "Email is already registered." });
      }

      const hash = await bcrypt.hash(password, 12);
      const [result] = await db.execute(
        `INSERT INTO users (name, email, password_hash, role, email_verified, auth_provider, is_active)
         VALUES (?, ?, ?, ?, TRUE, 'local', 1)`,
        [name, email, hash, role]
      );

      await logAudit(db, {
        actor: req.user,
        action: "staff.create",
        entityType: "user",
        entityId: result.insertId,
        after: { name, email, role },
        req
      });

      return res.status(201).json({
        message: "Staff account created.",
        staff: { id: result.insertId, name, email, role, isActive: true }
      });
    } catch (error) {
      console.error("Create staff error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to create staff account." });
    }
  });

  app.patch("/api/admin/staff/:id", ...onlyAdmin, async (req, res) => {
    const targetId = Number(req.params.id);
    if (!Number.isSafeInteger(targetId) || targetId < 1) {
      return res.status(400).json({ message: "Invalid user ID." });
    }

    const { role, isActive } = req.body || {};
    if (role !== undefined && !ALL_ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role." });
    }
    if (isActive !== undefined && typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be boolean." });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(
        "SELECT id, email, role, is_active FROM users WHERE id = ? FOR UPDATE",
        [targetId]
      );
      if (!rows.length) {
        await conn.rollback();
        return res.status(404).json({ message: "User not found." });
      }
      const target = rows[0];
      const nextRole = role ?? target.role;
      const nextActive = isActive !== undefined ? (isActive ? 1 : 0) : target.is_active;

      if (targetId === req.user.id && (nextRole !== "admin" || nextActive === 0)) {
        await conn.rollback();
        return res.status(400).json({
          message: "You cannot demote or deactivate your own admin account."
        });
      }

      if (target.role === "admin" && (nextRole !== "admin" || nextActive === 0)) {
        const [[cnt]] = await conn.execute(
          "SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND is_active = 1 FOR UPDATE"
        );
        if (Number(cnt.n) <= 1) {
          await conn.rollback();
          return res.status(409).json({
            message: "At least one active admin account must remain."
          });
        }
      }

      await conn.execute(
        "UPDATE users SET role = ?, is_active = ? WHERE id = ?",
        [nextRole, nextActive, targetId]
      );
      await conn.commit();

      await logAudit(db, {
        actor: req.user,
        action: "staff.update",
        entityType: "user",
        entityId: targetId,
        before: { role: target.role, isActive: Boolean(target.is_active) },
        after: { role: nextRole, isActive: Boolean(nextActive) },
        req
      });

      return res.json({
        message: "Staff account updated.",
        staff: { id: targetId, email: target.email, role: nextRole, isActive: Boolean(nextActive) }
      });
    } catch (error) {
      await conn.rollback().catch(() => {});
      console.error("Staff update error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to update staff account." });
    } finally {
      conn.release();
    }
  });

  // 3. Activate / deactivate customer account
  app.patch("/api/admin/customers/:id/status", ...onlyAdmin, async (req, res) => {
    try {
      const targetId = Number(req.params.id);
      const { isActive } = req.body || {};
      if (!Number.isSafeInteger(targetId) || targetId < 1 || typeof isActive !== "boolean") {
        return res.status(400).json({ message: "Valid customer ID and boolean isActive required." });
      }
      const [rows] = await db.execute(
        "SELECT id, email, role, is_active FROM users WHERE id = ? AND role = 'customer'",
        [targetId]
      );
      if (!rows.length) {
        return res.status(404).json({ message: "Customer not found." });
      }
      await db.execute("UPDATE users SET is_active = ? WHERE id = ?", [isActive ? 1 : 0, targetId]);

      await logAudit(db, {
        actor: req.user,
        action: isActive ? "customer.activate" : "customer.deactivate",
        entityType: "user",
        entityId: targetId,
        before: { isActive: Boolean(rows[0].is_active) },
        after: { isActive },
        req
      });

      return res.json({ message: "Customer status updated.", id: targetId, isActive });
    } catch (error) {
      console.error("Customer status error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to update customer status." });
    }
  });

  // 4. Payments (read-only)
  app.get("/api/admin/payments", ...onlyAdmin, async (_req, res) => {
    try {
      const [rows] = await db.execute(
        `SELECT order_id AS orderId, payment_method AS provider, payment_status AS status,
                total AS amount, 'INR' AS currency, created_at AS createdAt
         FROM orders
         ORDER BY created_at DESC
         LIMIT 200`
      );
      return res.json({
        payments: rows.map((r) => ({ ...r, amount: Number(r.amount) }))
      });
    } catch (error) {
      console.error("Payments list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load payments." });
    }
  });

  // 5. Inventory & manual stock adjustment (transactional)
  app.get("/api/admin/inventory", ...onlyAdmin, async (_req, res) => {
    try {
      const [variants] = await db.execute(
        `SELECT v.id, v.product_id AS productId, p.name AS productName,
                p.sport_slug AS sportSlug, v.size, v.sku,
                v.stock_qty AS stockQty, v.low_stock_threshold AS lowStockThreshold,
                v.updated_at AS updatedAt
         FROM product_variants v
         JOIN catalog_products p ON p.product_id = v.product_id
         ORDER BY v.stock_qty ASC, p.name ASC`
      );
      const [history] = await db.execute(
        `SELECT id, product_id AS productId, size, delta, previous_qty AS previousQty,
                new_qty AS newQty, reason, created_at AS createdAt
         FROM stock_adjustments
         ORDER BY created_at DESC
         LIMIT 50`
      );
      return res.json({ variants, history });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({ variants: [], history: [], unavailable: true });
      }
      console.error("Inventory error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load inventory." });
    }
  });

  app.post("/api/admin/inventory/adjust", ...onlyAdmin, async (req, res) => {
    const productId = String(req.body?.productId || "").trim();
    const size = String(req.body?.size || "").trim().toUpperCase();
    const delta = Number(req.body?.delta);
    const reason = String(req.body?.reason || "").trim().slice(0, 255);

    if (!productId || !size || !Number.isInteger(delta) || delta === 0 || !reason) {
      return res.status(400).json({
        message: "productId, size, non-zero integer delta, and reason are required."
      });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(
        `SELECT id, stock_qty FROM product_variants
         WHERE product_id = ? AND size = ? FOR UPDATE`,
        [productId, size]
      );

      let variantId;
      let prevQty = 0;
      if (rows.length > 0) {
        variantId = rows[0].id;
        prevQty = Number(rows[0].stock_qty);
        const newQty = prevQty + delta;
        if (newQty < 0) {
          await conn.rollback();
          return res.status(400).json({ message: "Stock cannot go below zero." });
        }
        await conn.execute("UPDATE product_variants SET stock_qty = ? WHERE id = ?", [
          newQty,
          variantId
        ]);
      } else {
        const newQty = Math.max(0, delta);
        const [ins] = await conn.execute(
          `INSERT INTO product_variants (product_id, size, stock_qty) VALUES (?, ?, ?)`,
          [productId, size, newQty]
        );
        variantId = ins.insertId;
      }

      const newQty = prevQty + delta < 0 ? 0 : prevQty + delta;
      await conn.execute(
        `INSERT INTO stock_adjustments
           (id, product_id, variant_id, size, delta, previous_qty, new_qty, reason, admin_user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [crypto.randomUUID(), productId, variantId, size, delta, prevQty, newQty, reason, req.user.id]
      );

      await conn.commit();
      await logAudit(db, {
        actor: req.user,
        action: "inventory.adjust",
        entityType: "product_variant",
        entityId: `${productId}:${size}`,
        before: { stockQty: prevQty },
        after: { stockQty: newQty, reason },
        req
      });

      return res.json({ message: "Stock updated.", productId, size, previousQty: prevQty, newQty });
    } catch (error) {
      await conn.rollback().catch(() => {});
      console.error("Stock adjust error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to adjust stock." });
    } finally {
      conn.release();
    }
  });

  // 6. Reports (JSON + CSV formula-safe export)
  app.get("/api/admin/reports/sales", ...onlyAdmin, async (req, res) => {
    try {
      const days = Math.min(365, Math.max(1, parseInt(req.query.days, 10) || 30));
      const [rows] = await db.execute(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS date,
                COUNT(*) AS orderCount,
                COALESCE(SUM(CASE WHEN status <> 'Cancelled' THEN total ELSE 0 END), 0) AS revenue
         FROM orders
         WHERE created_at >= CURDATE() - INTERVAL ${days} DAY
         GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
         ORDER BY date ASC`
      );
      const data = rows.map((r) => ({
        date: r.date,
        orderCount: Number(r.orderCount),
        revenue: Number(r.revenue)
      }));

      if (req.query.format === "csv") {
        const csv = [
          ["Date", "Orders", "Revenue (INR)"].map(escapeCsvCell).join(","),
          ...data.map((r) => [r.date, r.orderCount, r.revenue.toFixed(2)].map(escapeCsvCell).join(","))
        ].join("\n");
        res.set("Content-Type", "text/csv; charset=utf-8");
        res.set("Content-Disposition", `attachment; filename="disek-sales-${days}d.csv"`);
        return res.send(csv);
      }

      return res.json({ days, report: data });
    } catch (error) {
      console.error("Sales report error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to generate sales report." });
    }
  });

  // 7. Admin Settings (read/write app_settings)
  app.get("/api/admin/settings", ...onlyAdmin, async (_req, res) => {
    try {
      const [rows] = await db.execute(
        "SELECT setting_key AS `key`, setting_value AS value, updated_at AS updatedAt FROM app_settings ORDER BY setting_key"
      );
      return res.json({ settings: rows });
    } catch (error) {
      console.error("Settings read error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load settings." });
    }
  });

  app.patch("/api/admin/settings", ...onlyAdmin, async (req, res) => {
    const allowedKeys = new Set([
      "shipping_free_threshold",
      "shipping_standard_fee",
      "name_print_fee",
      "number_print_fee",
      "low_stock_threshold",
      "store_name",
      "store_support_email"
    ]);
    const updates = req.body?.settings;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "settings object is required." });
    }

    const entries = Object.entries(updates).filter(([k]) => allowedKeys.has(k));
    if (entries.length === 0) {
      return res.status(400).json({ message: "No valid setting keys provided." });
    }

    try {
      for (const [key, rawVal] of entries) {
        const val = String(rawVal ?? "").trim().slice(0, 255);
        await db.execute(
          `INSERT INTO app_settings (setting_key, setting_value)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = ?`,
          [key, val, val]
        );
      }

      await logAudit(db, {
        actor: req.user,
        action: "settings.update",
        entityType: "app_settings",
        after: Object.fromEntries(entries),
        req
      });

      return res.json({ message: "Settings saved." });
    } catch (error) {
      console.error("Settings update error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to update settings." });
    }
  });
}

module.exports = { registerAdminPortalRoutes, escapeCsvCell };
