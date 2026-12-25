// Creates the founder's admin account, or resets its password if the email already exists.
import { createInterface } from "node:readline";
import { hashPassword, passwordProblem } from "../lib/password.mjs";
import { connect } from "./client.mjs";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();
const ask = async (q) => { process.stdout.write(q); return ((await lines.next()).value ?? "").trim(); };
const name = process.env.ADMIN_NAME || await ask("Name: ");
const email = (process.env.ADMIN_EMAIL || await ask("Email: ")).toLowerCase();
const password = process.env.ADMIN_PASSWORD || await ask("Password (12+ characters, visible while typing): ");
rl.close();
const bad = !name ? "Name is required." : !/^\S+@\S+\.\S+$/.test(email) ? "Enter a valid email." : passwordProblem(password);
if (bad) { console.error(bad); process.exit(1); }
const db = await connect();
const found = (await db.query("SELECT id, role FROM users WHERE lower(email)=$1", [email])).rows[0];
if (found && found.role !== "admin") { console.error("That email belongs to a client account."); await db.end(); process.exit(1); }
const hash = await hashPassword(password);
if (found) {
  await db.query("UPDATE users SET password_hash=$1, active=true WHERE id=$2", [hash, found.id]);
  await db.query("DELETE FROM sessions WHERE user_id=$1", [found.id]);
} else await db.query("INSERT INTO users (role,name,email,password_hash) VALUES ('admin',$1,$2,$3)", [name, email, hash]);
await db.end();
console.log(found ? "Admin password reset. All admin sessions signed out." : "Admin account created.");
