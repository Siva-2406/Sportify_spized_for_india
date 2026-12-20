const crypto = require("crypto");

function getClientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim().slice(0, 64);
  }
  return String(req.ip || req.socket?.remoteAddress || "").slice(0, 64);
}

/**
 * Reusable server-side RBAC middleware.
 * Must run AFTER requireAuth (which verifies JWT & loads live user + is_active from DB).
 * Never trusts roles sent by the client.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Please login first." });
    }
    if (req.user.isActive === false || req.user.is_active === 0) {
      return res.status(403).json({
        message: "This account has been deactivated."
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource."
      });
    }
    return next();
  };
}

/**
 * Writes an audit log record (never throws or breaks the main request).
 */
async function logAudit(db, {
  actor = null,
  action,
  entityType,
  entityId = null,
  before = null,
  after = null,
  req = null
}) {
  try {
    await db.execute(
      `INSERT INTO audit_logs
         (id, actor_user_id, actor_email, action, entity_type, entity_id,
          before_summary, after_summary, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        actor?.id || null,
        actor?.email || null,
        String(action || "unknown").slice(0, 120),
        String(entityType || "system").slice(0, 80),
        entityId !== null && entityId !== undefined ? String(entityId).slice(0, 150) : null,
        before !== null ? JSON.stringify(before) : null,
        after !== null ? JSON.stringify(after) : null,
        req ? getClientIp(req) : null,
        req ? String(req.headers?.["user-agent"] || "").slice(0, 255) : null
      ]
    );
  } catch (error) {
    if (error.code !== "ER_NO_SUCH_TABLE") {
      console.error("Audit log error:", error.code || error.name);
    }
  }
}

/**
 * Writes a security event (e.g. rejected admin Google login). Never logs tokens!
 */
async function logSecurityEvent(db, { eventType, email = null, req = null, detail = null }) {
  try {
    await db.execute(
      `INSERT INTO security_events (id, event_type, email, ip_address, detail)
       VALUES (?, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        String(eventType || "security_event").slice(0, 80),
        email ? String(email).trim().toLowerCase().slice(0, 255) : null,
        req ? getClientIp(req) : null,
        detail ? String(detail).slice(0, 500) : null
      ]
    );
  } catch (error) {
    if (error.code !== "ER_NO_SUCH_TABLE") {
      console.error("Security event log error:", error.code || error.name);
    }
  }
}

module.exports = { authorize, logAudit, logSecurityEvent, getClientIp };
