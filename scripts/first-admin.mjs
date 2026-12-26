// For hosts without a shell: creates the first admin from ADMIN_* settings. Does nothing once an admin exists,
// unless ADMIN_RESET=yes, which sets a new password for ADMIN_EMAIL.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { connect } from "./client.mjs";
const db = await connect();
const exists = (await db.query("SELECT 1 FROM users WHERE role='admin' LIMIT 1")).rowCount;
await db.end();
if (exists && process.env.ADMIN_RESET !== "yes") console.log("Admin account already exists.");
else {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) { console.error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD to create the first admin."); process.exit(1); }
  process.exit(spawnSync(process.execPath, [fileURLToPath(new URL("create-admin.mjs", import.meta.url))], { stdio: "inherit" }).status ?? 1);
}
