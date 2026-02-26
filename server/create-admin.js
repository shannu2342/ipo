import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

import { closePool, query, withTransaction } from "./db.js";

const getArg = (name) => {
  const index = process.argv.indexOf(name);
  if (index === -1) {
    return undefined;
  }

  return process.argv[index + 1];
};

const normalize = (value) => String(value || "").trim();

const email = normalize(getArg("--email") || process.env.ADMIN_EMAIL).toLowerCase();
const password = normalize(getArg("--password") || process.env.ADMIN_PASSWORD);
const fullName = normalize(getArg("--full-name") || process.env.ADMIN_FULL_NAME) || null;
const role = normalize(getArg("--role") || process.env.ADMIN_ROLE || "admin");

if (!email || !password) {
  console.error(
    "Usage: node create-admin.js --email <email> --password <password> [--full-name <name>] [--role admin|super_admin]"
  );
  process.exit(1);
}

if (!["admin", "super_admin"].includes(role)) {
  console.error("Invalid role. Allowed values: admin, super_admin");
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters for admin users.");
  process.exit(1);
}

try {
  const passwordHash = await bcrypt.hash(password, 10);

  await withTransaction(async (connection) => {
    const [existingUsers] = await connection.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    const existingUser = existingUsers[0] || null;
    const userId = existingUser?.id || randomUUID();

    if (existingUser) {
      await connection.execute("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
    } else {
      await connection.execute("INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)", [userId, email, passwordHash]);
    }

    const [existingProfiles] = await connection.execute(
      "SELECT id FROM user_profiles WHERE user_id = ? LIMIT 1",
      [userId]
    );
    const existingProfile = existingProfiles[0] || null;

    if (existingProfile) {
      await connection.execute(
        "UPDATE user_profiles SET role = ?, full_name = COALESCE(?, full_name) WHERE user_id = ?",
        [role, fullName, userId]
      );
    } else {
      await connection.execute(
        "INSERT INTO user_profiles (id, user_id, role, full_name, avatar_url) VALUES (?, ?, ?, ?, NULL)",
        [randomUUID(), userId, role, fullName]
      );
    }
  });

  const created = await query(
    `SELECT u.id, u.email, p.role, p.full_name
     FROM users u
     LEFT JOIN user_profiles p ON p.user_id = u.id
     WHERE u.email = ?
     LIMIT 1`,
    [email]
  );

  console.log("Admin user is ready:", created[0]);
} finally {
  await closePool();
}
