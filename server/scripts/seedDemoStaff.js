/**
 * Demo staff seeder (NON-PRODUCTION ONLY).
 * Creates/updates admin, production, team, and support demo accounts with bcrypt hashes.
 * Strictly refuses to run when NODE_ENV === "production".
 *
 * Usage (from server/):
 *   SEED_DEMO_PASSWORD="YourLocalDevPassword!" npm run seed:demo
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
  console.error("BLOCKED: seedDemoStaff.js cannot run when NODE_ENV=production.");
  process.exit(1);
}

const DEMO_ACCOUNTS = [
  { name: "Sportify Demo Admin", email: "admin@disek.demo", role: "admin" },
  { name: "Sportify Demo Production", email: "production@disek.demo", role: "production" },
  { name: "Sportify Demo Team", email: "team@disek.demo", role: "team" },
  { name: "Sportify Demo Support", email: "support@disek.demo", role: "support" }
];

async function main() {
  const password = String(process.env.SEED_DEMO_PASSWORD || "").trim();
  if (!password || password.length < 8) {
    console.error(
      "Set SEED_DEMO_PASSWORD (min 8 chars) in server/.env or inline before running npm run seed:demo."
    );
    process.exit(1);
  }

  let conn;
  try {
    conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    const hash = await bcrypt.hash(password, 12);
    for (const acc of DEMO_ACCOUNTS) {
      const [existing] = await conn.execute("SELECT id FROM users WHERE email = ?", [acc.email]);
      if (existing.length > 0) {
        await conn.execute(
          "UPDATE users SET role = ?, password_hash = ?, is_active = 1 WHERE id = ?",
          [acc.role, hash, existing[0].id]
        );
        console.log(`Updated demo account: ${acc.email} (${acc.role})`);
      } else {
        await conn.execute(
          `INSERT INTO users (name, email, password_hash, role, email_verified, auth_provider, is_active)
           VALUES (?, ?, ?, ?, TRUE, 'local', 1)`,
          [acc.name, acc.email, hash, acc.role]
        );
        console.log(`Created demo account: ${acc.email} (${acc.role})`);
      }
    }
  } catch (error) {
    console.error("Demo seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (conn) await conn.end();
  }
}

main();
