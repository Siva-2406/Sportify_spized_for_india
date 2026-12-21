const { randomUUID } = require("crypto");
const { authorize, logAudit } = require("../authMiddleware");
const { recordOrderStatusHistory } = require("../orderTrackingRoutes");

const JOB_STATUSES = [
  "pending_review",
  "approved",
  "rejected",
  "in_production",
  "quality_check",
  "completed",
  "ready_for_dispatch"
];

const ALLOWED_TRANSITIONS = {
  pending_review: ["approved", "rejected"],
  approved: ["in_production", "rejected"],
  rejected: ["pending_review"],
  in_production: ["quality_check"],
  quality_check: ["completed", "in_production", "rejected"],
  completed: ["ready_for_dispatch"],
  ready_for_dispatch: []
};

const ORDER_STATUS_MAP = {
  approved: "Confirmed",
  in_production: "In Production",
  quality_check: "Quality Check",
  completed: "Ready to Ship",
  ready_for_dispatch: "Ready to Ship"
};

function registerProductionRoutes(app, db, requireAuth) {
  const onlyProduction = [requireAuth, authorize("production", "admin")];

  app.get("/api/production/jobs", ...onlyProduction, async (req, res) => {
    try {
      const status = String(req.query.status || "").trim();
      const params = [];
      let where = "";
      if (status) {
        if (!JOB_STATUSES.includes(status)) {
          return res.status(400).json({ message: "Invalid production job status filter." });
        }
        where = "WHERE pj.status = ?";
        params.push(status);
      }

      const [rows] = await db.execute(
        `SELECT pj.id, pj.order_id AS orderId, pj.design_id AS designId,
                pj.title, pj.sport_slug AS sportSlug, pj.quantity,
                pj.status, pj.priority, pj.assigned_to_user_id AS assignedToUserId,
                u.name AS assignedToName,
                pj.rejection_reason AS rejectionReason, pj.qc_notes AS qcNotes,
                pj.preview_data AS previewData,
                pj.created_at AS createdAt, pj.updated_at AS updatedAt
         FROM production_jobs pj
         LEFT JOIN users u ON u.id = pj.assigned_to_user_id
         ${where}
         ORDER BY FIELD(pj.priority, 'rush', 'high', 'normal'), pj.updated_at DESC
         LIMIT 100`,
        params
      );

      const [pendingDesigns] = await db.execute(
        `SELECT d.design_id AS designId, d.title, d.product_id AS productId,
                d.review_status AS reviewStatus, d.submitted_at AS submittedAt,
                u.name AS authorName, d.preview_data AS previewDataUrl
         FROM custom_designs d
         JOIN users u ON u.id = d.user_id
         WHERE d.review_status IN ('pending', 'approved')
         ORDER BY d.submitted_at DESC
         LIMIT 50`
      );

      return res.json({
        jobs: rows,
        designs: pendingDesigns,
        allowedTransitions: ALLOWED_TRANSITIONS
      });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({ jobs: [], designs: [], allowedTransitions: ALLOWED_TRANSITIONS, unavailable: true });
      }
      console.error("Production list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load production queue." });
    }
  });

  app.post("/api/production/jobs", ...onlyProduction, async (req, res) => {
    try {
      const title = String(req.body?.title || "").trim().slice(0, 180);
      const orderId = req.body?.orderId ? String(req.body.orderId).trim().slice(0, 50) : null;
      const designId = req.body?.designId ? String(req.body.designId).trim().slice(0, 64) : null;
      const sportSlug = req.body?.sportSlug ? String(req.body.sportSlug).trim().slice(0, 100) : null;
      const quantity = Math.max(1, Math.min(10000, parseInt(req.body?.quantity, 10) || 1));
      const priority = ["normal", "high", "rush"].includes(req.body?.priority) ? req.body.priority : "normal";

      if (!title) {
        return res.status(400).json({ message: "Job title is required." });
      }

      const id = randomUUID();
      await db.execute(
        `INSERT INTO production_jobs (id, order_id, design_id, title, sport_slug, quantity, priority, assigned_to_user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, orderId, designId, title, sportSlug, quantity, priority, req.user.id]
      );

      await logAudit(db, {
        actor: req.user,
        action: "production.job_created",
        entityType: "production_job",
        entityId: id,
        after: { title, orderId, designId, quantity, priority },
        req
      });

      return res.status(201).json({ id, status: "pending_review" });
    } catch (error) {
      console.error("Production create error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to create production job." });
    }
  });

  app.patch("/api/production/jobs/:id/status", ...onlyProduction, async (req, res) => {
    const jobId = String(req.params.id || "").trim();
    const nextStatus = String(req.body?.status || "").trim();
    const rejectionReason = String(req.body?.rejectionReason || "").trim().slice(0, 500);
    const qcNotes = String(req.body?.qcNotes || "").trim().slice(0, 1000);

    if (!JOB_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ message: "Invalid target status." });
    }
    if (nextStatus === "rejected" && !rejectionReason) {
      return res.status(400).json({ message: "A rejection reason is required." });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(
        "SELECT id, order_id, status FROM production_jobs WHERE id = ? FOR UPDATE",
        [jobId]
      );
      if (!rows.length) {
        await conn.rollback();
        return res.status(404).json({ message: "Production job not found." });
      }

      const job = rows[0];
      const allowed = ALLOWED_TRANSITIONS[job.status] || [];
      if (!allowed.includes(nextStatus)) {
        await conn.rollback();
        return res.status(409).json({
          message: `Cannot move job from ${job.status} to ${nextStatus}.`
        });
      }

      await conn.execute(
        `UPDATE production_jobs
         SET status = ?,
             rejection_reason = ?,
             qc_notes = CASE WHEN ? <> '' THEN ? ELSE qc_notes END,
             assigned_to_user_id = COALESCE(assigned_to_user_id, ?)
         WHERE id = ?`,
        [nextStatus, nextStatus === "rejected" ? rejectionReason : null, qcNotes, qcNotes, req.user.id, jobId]
      );

      if (job.order_id && ORDER_STATUS_MAP[nextStatus]) {
        await recordOrderStatusHistory(
          conn,
          job.order_id,
          nextStatus,
          ORDER_STATUS_MAP[nextStatus],
          qcNotes || rejectionReason || `Production moved to ${nextStatus}.`,
          req.user.id
        );
      }

      await conn.commit();
      await logAudit(db, {
        actor: req.user,
        action: "production.status_updated",
        entityType: "production_job",
        entityId: jobId,
        before: { status: job.status },
        after: { status: nextStatus, rejectionReason: rejectionReason || null },
        req
      });

      return res.json({ id: jobId, status: nextStatus });
    } catch (error) {
      await conn.rollback().catch(() => {});
      console.error("Production status error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to update production job status." });
    } finally {
      conn.release();
    }
  });
}

module.exports = { registerProductionRoutes, ALLOWED_TRANSITIONS, JOB_STATUSES };
