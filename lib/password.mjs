import { randomBytes, scrypt as cb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const scrypt = promisify(cb);
const N = 32768, r = 8, p = 3, opts = { N, r, p, maxmem: 128 * 1024 * 1024 };

/** @param {string} password @returns {Promise<string>} */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  // @ts-ignore promisify drops the options overload
  const key = await scrypt(password.normalize("NFKC"), salt, 32, opts);
  return `scrypt$${N}$${r}$${p}$${salt.toString("base64")}$${key.toString("base64")}`;
}
/** @param {string} password @param {string} stored @returns {Promise<boolean>} */
export async function verifyPassword(password, stored) {
  const [, n, rr, pp, salt, key] = stored.split("$");
  const want = Buffer.from(key, "base64");
  // @ts-ignore promisify drops the options overload
  const got = await scrypt(password.normalize("NFKC"), Buffer.from(salt, "base64"), want.length, { ...opts, N: +n, r: +rr, p: +pp });
  return timingSafeEqual(want, got);
}
/** @param {string} password @returns {string} empty when acceptable */
export function passwordProblem(password) {
  if (password.length < 12) return "Use at least 12 characters.";
  if (password.length > 200) return "Use at most 200 characters.";
  if (new Set(password).size < 5) return "Use a less repetitive password.";
  return "";
}
