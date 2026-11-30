import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsDrizzleDb?: ReturnType<typeof drizzle>;
  __arenaNextJsDatabaseUrl?: string;
};

export class MissingDatabaseUrlError extends Error {
  constructor() {
    const environment = process.env.VERCEL_ENV || process.env.NODE_ENV || "unknown";
    super(`DATABASE_URL is missing in the ${environment} environment.`);
    this.name = "MissingDatabaseUrlError";
  }
}

/** Create the existing Postgres/Drizzle connection only when an API route needs it. */
export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new MissingDatabaseUrlError();

  if (
    globalForDb.__arenaNextJsDrizzleDb &&
    globalForDb.__arenaNextJsDatabaseUrl === databaseUrl
  ) {
    return globalForDb.__arenaNextJsDrizzleDb;
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool);
  globalForDb.__arenaNextJsPostgresqlPool = pool;
  globalForDb.__arenaNextJsDrizzleDb = db;
  globalForDb.__arenaNextJsDatabaseUrl = databaseUrl;
  return db;
}
