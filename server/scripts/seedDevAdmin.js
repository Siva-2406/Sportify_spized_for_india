/**
 * Development-only admin seeder.
 * Strictly disabled when NODE_ENV === "production".
 *
 * Usage (from server/):
 *   npm run seed:dev-admin
 *
 * Reads DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD from server/.env
 * (or falls back to admin@disek.demo if only running locally).
 */
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  dotenv.config();
}

const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

if (process.env.NODE_ENV === "production") {
  console.error(
    "BLOCKED: seedDevAdmin.js cannot run when NODE_ENV=production. Use scripts/createAdmin.js instead."
  );
  process.exit(1);
}

function getSslConfig() {
  const flag = String(process.env.DB_SSL || "").trim().toLowerCase();
  if (flag === "true" || flag === "1" || flag === "require") {
    return {
      minVersion: "TLSv1.2",
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false"
    };
  }
  return undefined;
}

async function main() {
  const email = String(process.env.DEV_ADMIN_EMAIL || "admin@disek.demo")
    .trim()
    .toLowerCase();
  const password = String(process.env.DEV_ADMIN_PASSWORD || "");
  const name = String(process.env.DEV_ADMIN_NAME || "Sportify Dev Admin").trim();

  if (!password || password.length < 8) {
    console.error(
      "Set DEV_ADMIN_PASSWORD (at least 8 characters) in server/.env before running seed:dev-admin."
    );
    process.exit(1);
  }

  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ...(getSslConfig() ? { ssl: getSslConfig() } : {})
    });

    const passwordHash = await bcrypt.hash(password, 12);

    const [existing] = await connection.execute(
      "SELECT id, role FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      await connection.execute(
        "UPDATE users SET role = 'admin', password_hash = ? WHERE id = ?",
        [passwordHash, existing[0].id]
      );
      console.log(`Updated existing dev admin account: ${email}`);
    } else {
      await connection.execute(
        `INSERT INTO users (name, email, password_hash, role, email_verified, auth_provider)
         VALUES (?, ?, ?, 'admin', TRUE, 'local')`,
        [name, email, passwordHash]
      );
      console.log(`Created dev admin account: ${email}`);
    }
  } catch (error) {
    console.error("Failed to seed dev admin:", error.message);
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}

main();
