const { OAuth2Client } = require("google-auth-library");
const { rateLimit } = require("express-rate-limit");
const { logAudit, logSecurityEvent } = require("./authMiddleware");

function serializeAuthUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    pictureUrl: row.picture_url || row.pictureUrl || null,
    authProvider: row.auth_provider || row.authProvider || "local",
    emailVerified: Boolean(row.email_verified ?? row.emailVerified ?? false),
    isActive: row.is_active === undefined ? true : Boolean(row.is_active)
  };
}

function getAdminAllowlist() {
  const raw = String(process.env.ADMIN_GOOGLE_EMAILS || "").trim();
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  );
}

async function verifyGoogleCredential(credential, clientId) {
  const client = new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({
    idToken: credential.trim(),
    audience: clientId
  });
  return ticket.getPayload();
}

function registerGoogleAuth(app, db, createSession) {
  const customerGoogleLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: "Too many login attempts. Try again later."
    }
  });

  // Stricter rate limit for Admin Google Sign-In
  const adminGoogleLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: "Too many admin sign-in attempts. Try again after 15 minutes."
    }
  });

  app.get("/api/auth/google-config", (_req, res) => {
    const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
    const adminAllowlist = getAdminAllowlist();
    return res.json({
      enabled: Boolean(clientId),
      clientId: clientId || null,
      adminGoogleEnabled: Boolean(clientId) && adminAllowlist.size > 0
    });
  });

  /**
   * CUSTOMER-ONLY Google Sign-In.
   * NEVER creates or upgrades admin, production, team, or support roles —
   * even if the verified email happens to be in ADMIN_GOOGLE_EMAILS.
   */
  app.post("/api/auth/google", customerGoogleLimiter, async (req, res) => {
    const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();

    if (!clientId) {
      return res.status(503).json({
        message: "Google Sign-In is not configured on this server."
      });
    }

    const credential = req.body?.credential;
    if (
      typeof credential !== "string" ||
      !credential.trim() ||
      credential.length > 10000
    ) {
      return res.status(400).json({
        message: "Invalid Google credential."
      });
    }

    let profile;
    try {
      profile = await verifyGoogleCredential(credential, clientId);
    } catch {
      return res.status(401).json({
        message: "Google token is invalid or expired. Please try again."
      });
    }

    if (!profile?.sub || !profile?.email || profile.email_verified !== true) {
      return res.status(401).json({
        message: "A verified Google email address is required."
      });
    }

    const googleSub = String(profile.sub).trim();
    const email = String(profile.email).trim().toLowerCase();
    const name = String(profile.name || "Google User").trim().slice(0, 100);
    const picture = String(profile.picture || "").trim().slice(0, 512) || null;

    try {
      const [googleUsers] = await db.execute(
        `SELECT id, name, email, role, picture_url, auth_provider, email_verified, is_active
         FROM users
         WHERE google_sub = ?`,
        [googleSub]
      );

      let userRow = googleUsers[0] || null;
      let linked = false;

      if (userRow) {
        if (userRow.is_active === 0) {
          return res.status(403).json({
            message: "This account has been deactivated."
          });
        }
        // Customer route NEVER logs into privileged staff roles
        if (userRow.role !== "customer") {
          return res.status(403).json({
            message: "Staff accounts must use their dedicated portal sign-in."
          });
        }

        await db.execute(
          `UPDATE users
           SET last_login_at = NOW(),
               email_verified = TRUE,
               picture_url = COALESCE(NULLIF(picture_url, ''), ?)
           WHERE id = ?`,
          [picture, userRow.id]
        );
      } else {
        const [existingUsers] = await db.execute(
          `SELECT id, name, email, role, password_hash, google_sub, picture_url, auth_provider, email_verified, is_active
           FROM users
           WHERE email = ?`,
          [email]
        );

        if (existingUsers.length > 0) {
          const existing = existingUsers[0];
          if (existing.is_active === 0) {
            return res.status(403).json({
              message: "This account has been deactivated."
            });
          }
          // Customer route NEVER links, promotes, or signs into privileged roles
          if (existing.role !== "customer") {
            return res.status(403).json({
              message: "Staff accounts must use their dedicated portal sign-in."
            });
          }
          if (existing.google_sub && existing.google_sub !== googleSub) {
            return res.status(409).json({
              message: "This email is already linked to a different Google account."
            });
          }

          const nextProvider = existing.password_hash ? "hybrid" : "google";
          await db.execute(
            `UPDATE users
             SET google_sub = ?,
                 email_verified = TRUE,
                 auth_provider = ?,
                 picture_url = COALESCE(NULLIF(picture_url, ''), ?),
                 last_login_at = NOW()
             WHERE id = ?`,
            [googleSub, nextProvider, picture, existing.id]
          );

          userRow = {
            ...existing,
            google_sub: googleSub,
            email_verified: true,
            auth_provider: nextProvider,
            picture_url: existing.picture_url || picture
          };
          linked = true;
        } else {
          // ALWAYS insert new customer Google users as role 'customer'
          const [result] = await db.execute(
            `INSERT INTO users
               (name, email, password_hash, role, google_sub,
                picture_url, email_verified, auth_provider, last_login_at)
             VALUES (?, ?, NULL, 'customer', ?, ?, TRUE, 'google', NOW())`,
            [name, email, googleSub, picture]
          );

          userRow = {
            id: result.insertId,
            name,
            email,
            role: "customer",
            picture_url: picture,
            auth_provider: "google",
            email_verified: true,
            is_active: 1
          };
        }
      }

      const safeUser = serializeAuthUser(userRow);
      createSession(res, safeUser);

      return res.json({
        message: linked
          ? "Google account linked and signed in successfully."
          : "Google Sign-In successful.",
        linked,
        user: safeUser
      });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          message: "An account conflict occurred. Please try signing in again."
        });
      }
      console.error("Google authentication database error:", error.code || error.name);
      return res.status(500).json({
        message: "Unable to complete Google Sign-In."
      });
    }
  });

  /**
   * RESTRICTED ADMIN Google Sign-In.
   * Allows ONLY verified emails explicitly listed in ADMIN_GOOGLE_EMAILS.
   * If ADMIN_GOOGLE_EMAILS is empty or missing, EVERY attempt is rejected.
   */
  app.post("/api/auth/admin/google", adminGoogleLimiter, async (req, res) => {
    const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
    const allowlist = getAdminAllowlist();

    if (!clientId || allowlist.size === 0) {
      await logSecurityEvent(db, {
        eventType: "admin_google_disabled",
        req,
        detail: !clientId
          ? "GOOGLE_CLIENT_ID missing"
          : "ADMIN_GOOGLE_EMAILS empty or missing"
      });
      return res.status(403).json({
        message: "This Google account is not authorized for admin access."
      });
    }

    const credential = req.body?.credential;
    if (
      typeof credential !== "string" ||
      !credential.trim() ||
      credential.length > 10000
    ) {
      return res.status(400).json({
        message: "Invalid Google credential."
      });
    }

    let profile;
    try {
      profile = await verifyGoogleCredential(credential, clientId);
    } catch {
      await logSecurityEvent(db, {
        eventType: "admin_google_invalid_token",
        req,
        detail: "ID token failed verification"
      });
      return res.status(401).json({
        message: "Google token is invalid or expired. Please try again."
      });
    }

    if (!profile?.sub || !profile?.email || profile.email_verified !== true) {
      await logSecurityEvent(db, {
        eventType: "admin_google_unverified_email",
        email: profile?.email || null,
        req,
        detail: "Google email_verified is false"
      });
      return res.status(401).json({
        message: "A verified Google email address is required."
      });
    }

    const googleSub = String(profile.sub).trim();
    const email = String(profile.email).trim().toLowerCase();
    const name = String(profile.name || "Sportify Admin").trim().slice(0, 100);
    const picture = String(profile.picture || "").trim().slice(0, 512) || null;

    // Exact allowlist check (never reveal who is on the list)
    if (!allowlist.has(email)) {
      await logSecurityEvent(db, {
        eventType: "admin_google_unauthorized",
        email,
        req,
        detail: "Verified Google email not in ADMIN_GOOGLE_EMAILS allowlist"
      });
      return res.status(403).json({
        message: "This Google account is not authorized for admin access."
      });
    }

    try {
      const [bySub] = await db.execute(
        `SELECT id, name, email, role, password_hash, google_sub, picture_url, auth_provider, email_verified, is_active
         FROM users WHERE google_sub = ?`,
        [googleSub]
      );

      let userRow = bySub[0] || null;

      if (!userRow) {
        const [byEmail] = await db.execute(
          `SELECT id, name, email, role, password_hash, google_sub, picture_url, auth_provider, email_verified, is_active
           FROM users WHERE email = ?`,
          [email]
        );
        userRow = byEmail[0] || null;
      }

      if (userRow) {
        if (userRow.is_active === 0) {
          await logSecurityEvent(db, {
            eventType: "admin_google_deactivated",
            email,
            req,
            detail: "Allowlisted admin account is deactivated"
          });
          return res.status(403).json({
            message: "This account has been deactivated."
          });
        }

        const prevRole = userRow.role;
        const nextProvider = userRow.password_hash ? "hybrid" : "google";

        await db.execute(
          `UPDATE users
           SET role = 'admin',
               google_sub = ?,
               email_verified = TRUE,
               auth_provider = ?,
               picture_url = COALESCE(NULLIF(picture_url, ''), ?),
               last_login_at = NOW()
           WHERE id = ?`,
          [googleSub, nextProvider, picture, userRow.id]
        );

        userRow = {
          ...userRow,
          role: "admin",
          google_sub: googleSub,
          email_verified: true,
          auth_provider: nextProvider,
          picture_url: userRow.picture_url || picture
        };

        if (prevRole !== "admin") {
          await logAudit(db, {
            actor: { id: userRow.id, email: userRow.email },
            action: "admin.google_promote",
            entityType: "user",
            entityId: userRow.id,
            before: { role: prevRole },
            after: { role: "admin" },
            req
          });
        } else {
          await logAudit(db, {
            actor: { id: userRow.id, email: userRow.email },
            action: "admin.google_login",
            entityType: "user",
            entityId: userRow.id,
            req
          });
        }
      } else {
        const [result] = await db.execute(
          `INSERT INTO users
             (name, email, password_hash, role, google_sub,
              picture_url, email_verified, auth_provider, last_login_at)
           VALUES (?, ?, NULL, 'admin', ?, ?, TRUE, 'google', NOW())`,
          [name, email, googleSub, picture]
        );

        userRow = {
          id: result.insertId,
          name,
          email,
          role: "admin",
          picture_url: picture,
          auth_provider: "google",
          email_verified: true,
          is_active: 1
        };

        await logAudit(db, {
          actor: { id: userRow.id, email: userRow.email },
          action: "admin.google_create",
          entityType: "user",
          entityId: userRow.id,
          after: { role: "admin", authProvider: "google" },
          req
        });
      }

      const safeUser = serializeAuthUser(userRow);
      createSession(res, safeUser);

      return res.json({
        message: "Admin Google Sign-In successful.",
        user: safeUser
      });
    } catch (error) {
      console.error("Admin Google auth DB error:", error.code || error.name);
      return res.status(500).json({
        message: "Unable to complete admin Google Sign-In."
      });
    }
  });
}

module.exports = { registerGoogleAuth, getAdminAllowlist };
