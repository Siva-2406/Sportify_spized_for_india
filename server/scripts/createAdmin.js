/**
 * Safe one-time admin creator (works in production AND development).
 * Never stores or hardcodes credentials. Reads from env vars or CLI flags.
 *
 * Usage (from server/):
 *   ADMIN_NAME="Siva" ADMIN_EMAIL="you@domain.com" ADMIN_PASSWORD="StrongPassword!" npm run create-admin
 *   OR:
 *   node scripts/createAdmin.js --name "Siva" --email "you@domain.com" --password "StrongPassword!"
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

function parseArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return "";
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
  const name = String(
    parseArg("--name") || process.env.ADMIN_NAME || "Sportify Admin"
  ).trim();
  const email = String(parseArg("--email") || process.env.ADMIN_EMAIL || "")
    .trim()
    .toLowerCase();
  const password = String(
    parseArg("--password") || process.env.ADMIN_PASSWORD || ""
  );

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Provide a valid --email or ADMIN_EMAIL.");
    process.exit(1);
  }

  if (password.length < 10 || Buffer.byteLength(password, "utf8") > 72) {
    console.error(
      "Provide a strong --password or ADMIN_PASSWORD (10 chars min, 72 bytes max)."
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
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      await connection.execute(
        "UPDATE users SET role = 'admin', password_hash = ?, email_verified = TRUE WHERE id = ?",
        [passwordHash, existing[0].id]
      );
      console.log(`Promoted/updated admin account: ${email}`);
    } else {
      await connection.execute(
        `INSERT INTO users (name, email, password_hash, role, email_verified, auth_provider)
         VALUES (?, ?, ?, 'admin', TRUE, 'local')`,
        [name.slice(0, 100), email, passwordHash]
      );
      console.log(`Created admin account: ${email}`);
    }
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}

main();
