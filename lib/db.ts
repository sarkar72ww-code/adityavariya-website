import "server-only";
import pg from "pg";

// Keep DATE columns as plain YYYY-MM-DD strings so no time zone can shift them.
pg.types.setTypeParser(1082, (v) => v);

const g = globalThis as unknown as { pool?: pg.Pool };
function pool() {
  if (!g.pool) {
    g.pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      ssl: process.env.DATABASE_SSL === "require" ? { rejectUnauthorized: true } : undefined,
    });
    // Databases that sleep (Neon) close idle connections. Without this listener that would stop the website.
    g.pool.on("error", (e) => console.error("Idle database connection closed:", e.message));
  }
  return g.pool;
}
export type Row = Record<string, any>;
export async function q(sql: string, args: unknown[] = []): Promise<Row[]> {
  return (await pool().query(sql, args)).rows;
}
export async function one(sql: string, args: unknown[] = []): Promise<Row | undefined> {
  return (await q(sql, args))[0];
}
