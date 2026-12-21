const { randomUUID } = require("crypto");
const { authorize, logAudit } = require("../authMiddleware");

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const VALID_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

function registerTeamRoutes(app, db, requireAuth) {
  const onlyTeam = [requireAuth, authorize("team", "admin")];

  // List teams (team users see their own; admin sees all)
  app.get("/api/team/teams", ...onlyTeam, async (req, res) => {
    try {
      const isAdmin = req.user.role === "admin";
      const [teams] = await db.execute(
        `SELECT t.id, t.owner_user_id AS ownerUserId, t.name, t.sport_slug AS sportSlug,
                t.primary_color AS primaryColor, t.secondary_color AS secondaryColor,
                t.city, t.contact_phone AS contactPhone,
                t.created_at AS createdAt, t.updated_at AS updatedAt,
                (SELECT COUNT(*) FROM team_roster_members m WHERE m.team_id = t.id) AS rosterCount
         FROM teams t
         ${isAdmin ? "" : "WHERE t.owner_user_id = ?"}
         ORDER BY t.updated_at DESC
         LIMIT 50`,
        isAdmin ? [] : [req.user.id]
      );
      return res.json({ teams });
    } catch (error) {
      if (error.code === "ER_NO_SUCH_TABLE") {
        return res.json({ teams: [], unavailable: true });
      }
      console.error("Team list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load teams." });
    }
  });

  // Create team
  app.post("/api/team/teams", ...onlyTeam, async (req, res) => {
    try {
      const name = String(req.body?.name || "").trim().slice(0, 150);
      const sportSlug = String(req.body?.sportSlug || "cricket").trim().toLowerCase().slice(0, 100);
      const primaryColor = HEX_COLOR.test(req.body?.primaryColor) ? req.body.primaryColor : "#06038D";
      const secondaryColor = HEX_COLOR.test(req.body?.secondaryColor) ? req.body.secondaryColor : "#FF671F";
      const city = req.body?.city ? String(req.body.city).trim().slice(0, 100) : null;
      const contactPhone = req.body?.contactPhone ? String(req.body.contactPhone).trim().slice(0, 24) : null;

      if (!name) {
        return res.status(400).json({ message: "Team name is required." });
      }

      const id = randomUUID();
      await db.execute(
        `INSERT INTO teams (id, owner_user_id, name, sport_slug, primary_color, secondary_color, city, contact_phone)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, req.user.id, name, sportSlug, primaryColor, secondaryColor, city, contactPhone]
      );

      await logAudit(db, {
        actor: req.user,
        action: "team.created",
        entityType: "team",
        entityId: id,
        after: { name, sportSlug },
        req
      });

      return res.status(201).json({ id, name, sportSlug, primaryColor, secondaryColor });
    } catch (error) {
      console.error("Team create error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to create team." });
    }
  });

  async function ensureTeamAccess(teamId, user) {
    const [rows] = await db.execute("SELECT id, owner_user_id, name, sport_slug FROM teams WHERE id = ?", [teamId]);
    if (!rows.length) return { error: 404, message: "Team not found." };
    if (user.role !== "admin" && rows[0].owner_user_id !== user.id) {
      return { error: 403, message: "You do not have access to this team." };
    }
    return { team: rows[0] };
  }

  // Team roster + quotations detail
  app.get("/api/team/teams/:teamId/roster", ...onlyTeam, async (req, res) => {
    try {
      const access = await ensureTeamAccess(req.params.teamId, req.user);
      if (access.error) return res.status(access.error).json({ message: access.message });

      const [members] = await db.execute(
        `SELECT id, player_name AS playerName, jersey_number AS jerseyNumber,
                size, position, is_captain AS isCaptain, created_at AS createdAt
         FROM team_roster_members
         WHERE team_id = ?
         ORDER BY CAST(jersey_number AS UNSIGNED), jersey_number`,
        [req.params.teamId]
      );
      const [quotations] = await db.execute(
        `SELECT id, design_id AS designId, quantity, notes, status,
                quoted_total AS quotedTotal, created_at AS createdAt
         FROM team_quotations
         WHERE team_id = ?
         ORDER BY created_at DESC`,
        [req.params.teamId]
      );

      return res.json({
        team: access.team,
        members: members.map((m) => ({ ...m, isCaptain: Boolean(m.isCaptain) })),
        quotations
      });
    } catch (error) {
      console.error("Roster list error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to load team roster." });
    }
  });

  // Add roster player (enforces unique jersey number per team!)
  app.post("/api/team/teams/:teamId/roster", ...onlyTeam, async (req, res) => {
    try {
      const access = await ensureTeamAccess(req.params.teamId, req.user);
      if (access.error) return res.status(access.error).json({ message: access.message });

      const playerName = String(req.body?.playerName || "").trim().slice(0, 120);
      const jerseyNumber = String(req.body?.jerseyNumber || "").trim().slice(0, 10);
      const size = String(req.body?.size || "M").trim().toUpperCase();
      const position = req.body?.position ? String(req.body.position).trim().slice(0, 60) : null;
      const isCaptain = Boolean(req.body?.isCaptain);

      if (!playerName || !jerseyNumber) {
        return res.status(400).json({ message: "Player name and jersey number are required." });
      }
      if (!VALID_SIZES.includes(size)) {
        return res.status(400).json({ message: "Invalid jersey size." });
      }

      const id = randomUUID();
      await db.execute(
        `INSERT INTO team_roster_members (id, team_id, player_name, jersey_number, size, position, is_captain)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, req.params.teamId, playerName, jerseyNumber, size, position, isCaptain ? 1 : 0]
      );

      return res.status(201).json({ id, playerName, jerseyNumber, size, position, isCaptain });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "That jersey number is already assigned in this team." });
      }
      console.error("Add roster member error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to add player." });
    }
  });

  // Delete roster member
  app.delete("/api/team/teams/:teamId/roster/:memberId", ...onlyTeam, async (req, res) => {
    try {
      const access = await ensureTeamAccess(req.params.teamId, req.user);
      if (access.error) return res.status(access.error).json({ message: access.message });

      await db.execute(
        "DELETE FROM team_roster_members WHERE id = ? AND team_id = ?",
        [req.params.memberId, req.params.teamId]
      );
      return res.json({ deleted: true });
    } catch (error) {
      console.error("Delete roster member error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to remove player." });
    }
  });

  // Request bulk quotation
  app.post("/api/team/teams/:teamId/quotations", ...onlyTeam, async (req, res) => {
    try {
      const access = await ensureTeamAccess(req.params.teamId, req.user);
      if (access.error) return res.status(access.error).json({ message: access.message });

      const quantity = parseInt(req.body?.quantity, 10);
      const notes = req.body?.notes ? String(req.body.notes).trim().slice(0, 1000) : null;
      const designId = req.body?.designId ? String(req.body.designId).trim().slice(0, 64) : null;

      if (!Number.isInteger(quantity) || quantity < 5 || quantity > 10000) {
        return res.status(400).json({ message: "Bulk quotation quantity must be between 5 and 10,000." });
      }

      const id = randomUUID();
      await db.execute(
        `INSERT INTO team_quotations (id, team_id, requested_by_user_id, design_id, quantity, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, 'submitted')`,
        [id, req.params.teamId, req.user.id, designId, quantity, notes]
      );

      return res.status(201).json({ id, quantity, status: "submitted" });
    } catch (error) {
      console.error("Quotation create error:", error.code || error.name);
      return res.status(500).json({ message: "Unable to submit quotation request." });
    }
  });
}

module.exports = { registerTeamRoutes, VALID_SIZES };
