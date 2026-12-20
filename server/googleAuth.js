const { OAuth2Client } = require("google-auth-library");
const { rateLimit } = require("express-rate-limit");

function serializeAuthUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    pictureUrl: row.picture_url || row.pictureUrl || null,
    authProvider: row.auth_provider || row.authProvider || "local",
    emailVerified: Boolean(row.email_verified ?? row.emailVerified ?? false)
  };
}

function registerGoogleAuth(app, db, createSession) {
  const googleLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: "Too many login attempts. Try again later."
    }
  });

  app.get("/api/auth/google-config", (req, res) => {
    const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
    return res.json({
      enabled: Boolean(clientId),
      clientId: clientId || null
    });
  });

  app.post("/api/auth/google", googleLimiter, async (req, res) => {
    const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();

    // Never crash the server if GOOGLE_CLIENT_ID is not configured
    if (!clientId) {
      return res.status(503).json({
        message: "Google Sign-In is not configured on this server."
      });
    }

    // Only accept the Google ID token (credential). Ignore any email/name/role sent by client.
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

    const client = new OAuth2Client(clientId);
    let profile;

    try {
      const ticket = await client.verifyIdToken({
        idToken: credential.trim(),
        audience: clientId
      });

      profile = ticket.getPayload();
    } catch {
      // Never log raw tokens or verification payloads containing credentials
      return res.status(401).json({
        message: "Google token is invalid or expired. Please try again."
      });
    }

    if (
      !profile?.sub ||
      !profile?.email ||
      profile.email_verified !== true
    ) {
      return res.status(401).json({
        message: "A verified Google email address is required."
      });
    }

    const googleSub = String(profile.sub).trim();
    const email = String(profile.email).trim().toLowerCase();
    const name = String(profile.name || "Google User").trim().slice(0, 100);
    const picture = String(profile.picture || "").trim().slice(0, 512) || null;

    try {
      // 1. Existing user already linked to this Google ID -> log in
      const [googleUsers] = await db.execute(
        `SELECT id, name, email, role, picture_url, auth_provider, email_verified
         FROM users
         WHERE google_sub = ?`,
        [googleSub]
      );

      let userRow = googleUsers[0] || null;
      let linked = false;

      if (userRow) {
        // Safety: Google login must never log into privileged roles
        if (userRow.role !== "customer") {
          return res.status(403).json({
            message: "Staff accounts must sign in with email and password."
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
        // 2. Same verified email exists -> link Google ID (customers only!)
        const [existingUsers] = await db.execute(
          `SELECT id, name, email, role, password_hash, google_sub, picture_url, auth_provider, email_verified
           FROM users
           WHERE email = ?`,
          [email]
        );

        if (existingUsers.length > 0) {
          const existing = existingUsers[0];

          // Never link/upgrade admin, production, team, or support accounts via Google Sign-In
          if (existing.role !== "customer") {
            return res.status(403).json({
              message: "Staff accounts must sign in with email and password."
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
          // 3. New user -> strictly create with role 'customer'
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
            email_verified: true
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
}

module.exports = { registerGoogleAuth };
