const { randomUUID } = require("crypto");
const { authorize, logAudit } = require("../authMiddleware");

const TICKET_CATEGORIES = ["complaint", "enquiry", "payment_issue", "cancellation", "return", "refund"];
const TICKET_PRIORITIES = ["low", "normal", "high", "urgent"];
const TICKET_STATUSES = [
  "open",
  "assigned",
  "in_progress",
  "waiting_customer",
  "escalated",
  "resolved",
  "closed"
];

function isStaffRole(role) {
  return role === "support" || role === "admin";
}

function generateTicketNumber() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `TKT-${num}`;
}

function registerSupportRoutes(app, db, requireAuth) {
  // List tickets (staff see all; customers see only their own)
  app.get("/api/support/tickets", requireAuth, async (req, res) => {
    try {
      const staff = isStaffRole(req.user.role);
      const status = String(req.query.status || "").trim();
      const clauses = [];
      const params = [];

      if (!staff) {
        clauses.push("t.user_id = ?");
        params.push(req.user.id);
      }
      if (status) {
        if (!TICKET_STATUSES.includes(status)) {
          return res.status(400).json({ message: "Invalid ticket status filter." });
        }
        clauses.push("t.status = ?");
        params.push(status);
      }

      const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const [rows] = await db.execute(
        `SELECT t.id, t.ticket_number AS ticketNumber, t.user_id AS userId,
                u.name AS customerName, u.email AS customerEmail,
                t.order_id AS orderId, t.category, t.subject,
                t.priority, t.status, t.assigned_to_user_id AS assignedToUserId,
                a.name AS assignedToName,
                t.created_at AS createdAt, t.updated_at AS updatedAt
         FROM support_tickets t
         LEFT JOIN users u ON u.id = t.user_id
         LEFT JOIN users a ON a.id = t.assigned_to_user_id
         ${where}
         ORDER BY FIELD(t.priority, 'urgent', 'high', 'normal', 'low'), t.updated_at DESC
         LIMIT 100`,
        params
      );

      return res.json({ tickets: rows });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({ tickets: [], unavailable: true });
      }
      console.error("Support list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load support tickets." });
    }
  });

  // Create ticket (authenticated user)
  app.post("/api/support/tickets", requireAuth, async (req, res) => {
    try {
      const subject = String(req.body?.subject || "").trim().slice(0, 200);
      const message = String(req.body?.message || "").trim().slice(0, 2000);
      const category = TICKET_CATEGORIES.includes(req.body?.category) ? req.body.category : "enquiry";
      const priority = TICKET_PRIORITIES.includes(req.body?.priority) ? req.body.priority : "normal";
      const orderId = req.body?.orderId ? String(req.body.orderId).trim().slice(0, 50) : null;

      if (!subject || !message) {
        return res.status(400).json({ message: "Subject and message are required." });
      }

      const id = randomUUID();
      const ticketNumber = generateTicketNumber();

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();
        await conn.execute(
          `INSERT INTO support_tickets (id, ticket_number, user_id, order_id, category, subject, priority, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'open')`,
          [id, ticketNumber, req.user.id, orderId, category, subject, priority]
        );
        await conn.execute(
          `INSERT INTO support_messages (id, ticket_id, sender_user_id, sender_role, message, is_internal)
           VALUES (?, ?, ?, ?, ?, 0)`,
          [randomUUID(), id, req.user.id, req.user.role, message]
        );
        await conn.commit();
      } catch (err) {
        await conn.rollback().catch(() => {});
        throw err;
      } finally {
        conn.release();
      }

      return res.status(201).json({ id, ticketNumber, status: "open" });
    } catch (error) {
      console.error("Support create error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to create support ticket." });
    }
  });

  // Ticket conversation (hides internal notes from customers!)
  app.get("/api/support/tickets/:id", requireAuth, async (req, res) => {
    try {
      const staff = isStaffRole(req.user.role);
      const [tickets] = await db.execute(
        `SELECT t.id, t.ticket_number AS ticketNumber, t.user_id AS userId,
                u.name AS customerName, u.email AS customerEmail,
                t.order_id AS orderId, t.category, t.subject,
                t.priority, t.status, t.assigned_to_user_id AS assignedToUserId,
                t.created_at AS createdAt, t.updated_at AS updatedAt
         FROM support_tickets t
         LEFT JOIN users u ON u.id = t.user_id
         WHERE t.id = ?`,
        [req.params.id]
      );
      if (!tickets.length) {
        return res.status(404).json({ message: "Ticket not found." });
      }
      const ticket = tickets[0];
      if (!staff && ticket.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied." });
      }

      const [messages] = await db.execute(
        `SELECT m.id, m.sender_user_id AS senderUserId, m.sender_role AS senderRole,
                u.name AS senderName, m.message, m.is_internal AS isInternal,
                m.created_at AS createdAt
         FROM support_messages m
         LEFT JOIN users u ON u.id = m.sender_user_id
         WHERE m.ticket_id = ? ${staff ? "" : "AND m.is_internal = 0"}
         ORDER BY m.created_at ASC`,
        [ticket.id]
      );

      return res.json({
        ticket,
        messages: messages.map((m) => ({ ...m, isInternal: Boolean(m.isInternal) }))
      });
    } catch (error) {
      console.error("Support detail error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load ticket." });
    }
  });

  // Reply (staff may add internal notes; customers cannot)
  app.post("/api/support/tickets/:id/messages", requireAuth, async (req, res) => {
    try {
      const staff = isStaffRole(req.user.role);
      const message = String(req.body?.message || "").trim().slice(0, 2000);
      const isInternal = staff && Boolean(req.body?.isInternal);
      if (!message) {
        return res.status(400).json({ message: "Message cannot be empty." });
      }

      const [tickets] = await db.execute("SELECT id, user_id FROM support_tickets WHERE id = ?", [req.params.id]);
      if (!tickets.length) {
        return res.status(404).json({ message: "Ticket not found." });
      }
      if (!staff && tickets[0].user_id !== req.user.id) {
        return res.status(403).json({ message: "Access denied." });
      }

      const msgId = randomUUID();
      await db.execute(
        `INSERT INTO support_messages (id, ticket_id, sender_user_id, sender_role, message, is_internal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [msgId, tickets[0].id, req.user.id, req.user.role, message, isInternal ? 1 : 0]
      );

      if (!isInternal) {
        await db.execute(
          "UPDATE support_tickets SET status = ? WHERE id = ? AND status NOT IN ('resolved', 'closed')",
          [staff ? "waiting_customer" : "open", tickets[0].id]
        );
      }

      return res.status(201).json({ id: msgId, isInternal });
    } catch (error) {
      console.error("Support reply error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to send reply." });
    }
  });

  // Update ticket status / escalation (staff only)
  app.patch("/api/support/tickets/:id/status", requireAuth, authorize("support", "admin"), async (req, res) => {
    try {
      const status = String(req.body?.status || "").trim();
      const priority = req.body?.priority ? String(req.body.priority).trim() : null;
      if (!TICKET_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid ticket status." });
      }
      if (priority && !TICKET_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: "Invalid priority." });
      }

      const [tickets] = await db.execute("SELECT id, status FROM support_tickets WHERE id = ?", [req.params.id]);
      if (!tickets.length) {
        return res.status(404).json({ message: "Ticket not found." });
      }

      await db.execute(
        `UPDATE support_tickets
         SET status = ?,
             priority = COALESCE(?, priority),
             assigned_to_user_id = COALESCE(assigned_to_user_id, ?)
         WHERE id = ?`,
        [status, priority, req.user.id, req.params.id]
      );

      await logAudit(db, {
        actor: req.user,
        action: "support.status_updated",
        entityType: "support_ticket",
        entityId: req.params.id,
        before: { status: tickets[0].status },
        after: { status, priority },
        req
      });

      return res.json({ id: req.params.id, status });
    } catch (error) {
      console.error("Support status error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to update ticket status." });
    }
  });
}

module.exports = { registerSupportRoutes, TICKET_STATUSES, TICKET_CATEGORIES };
