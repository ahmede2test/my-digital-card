import { getDb, MissingDatabaseUrlError } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const environment = process.env.VERCEL_ENV || process.env.NODE_ENV || "unknown";
  const missingSettings = [
    ...(!process.env.DATABASE_URL ? ["DATABASE_URL"] : []),
    ...(!process.env.BLOB_READ_WRITE_TOKEN ? ["BLOB_READ_WRITE_TOKEN"] : []),
  ];

  if (missingSettings.includes("DATABASE_URL")) {
    return Response.json(
      { ok: false, environment, missingSettings },
      { status: 503 },
    );
  }

  try {
    await getDb().execute(sql`select 1`);
    return Response.json({
      ok: true,
      environment,
      database: "connected",
      blobStorageConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      missingSettings,
    });
  } catch (error) {
    if (error instanceof MissingDatabaseUrlError) {
      return Response.json({ ok: false, environment, missingSettings: ["DATABASE_URL"] }, { status: 503 });
    }
    return Response.json({
      ok: false,
      environment,
      database: "connection-failed",
      blobStorageConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      missingSettings,
    }, { status: 500 });
  }
}
