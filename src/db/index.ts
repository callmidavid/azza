import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { PGlite } from "@electric-sql/pglite";
import { getEnv } from "@/lib/env";

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number | null;
}

export interface DbClient {
  query<T extends QueryResultRow = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<QueryResult<T>>;
}

export interface DbAdapter extends DbClient {
  withTransaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T>;
  execRaw(sql: string): Promise<void>;
  close(): Promise<void>;
}

const globalForDb = globalThis as unknown as {
  __azzaDbAdapter?: DbAdapter | null;
  __azzaAutoInitPromise?: Promise<void> | null;
  __azzaMigrationCount?: number;
};

function createPgAdapter(connectionString: string): DbAdapter {
  const pool = new Pool({
    connectionString,
    max: 15,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  return {
    async query<T extends QueryResultRow = Record<string, unknown>>(sql: string, params?: unknown[]) {
      const res = await pool.query<T>(sql, params);
      return { rows: res.rows, rowCount: res.rowCount };
    },
    async withTransaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
      const client: PoolClient = await pool.connect();
      try {
        await client.query("BEGIN");
        const txClient: DbClient = {
          async query<R extends QueryResultRow = Record<string, unknown>>(
            sql: string,
            params?: unknown[]
          ) {
            const res = await client.query<R>(sql, params);
            return { rows: res.rows, rowCount: res.rowCount };
          },
        };
        const result = await fn(txClient);
        await client.query("COMMIT");
        return result;
      } catch (err) {
        try {
          await client.query("ROLLBACK");
        } catch {
          // ignore rollback error
        }
        throw err;
      } finally {
        client.release();
      }
    },
    async execRaw(sql: string) {
      await pool.query(sql);
    },
    async close() {
      await pool.end();
    },
  };
}

function createPgliteAdapter(dataDir?: string): DbAdapter {
  if (dataDir && dataDir !== "memory://") {
    mkdirSync(dataDir, { recursive: true });
  }
  const db = dataDir && dataDir !== "memory://" ? new PGlite(dataDir) : new PGlite();

  return {
    async query<T extends QueryResultRow = Record<string, unknown>>(sql: string, params?: unknown[]) {
      const res = await db.query<T>(sql, params);
      return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
    },
    async withTransaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T> {
      return db.transaction(async (tx) => {
        const txClient: DbClient = {
          async query<R extends QueryResultRow = Record<string, unknown>>(
            sql: string,
            params?: unknown[]
          ) {
            const res = await tx.query<R>(sql, params);
            return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
          },
        };
        return fn(txClient);
      });
    },
    async execRaw(sql: string) {
      await db.exec(sql);
    },
    async close() {
      await db.close();
    },
  };
}

export function getDb(): DbAdapter {
  if (globalForDb.__azzaDbAdapter) return globalForDb.__azzaDbAdapter;

  const env = getEnv();
  const url = env.DATABASE_URL;

  if (!url || url.startsWith("pglite://") || url === "memory://") {
    if (env.APP_ENV === "production" || env.APP_ENV === "staging") {
      throw new Error("A real PostgreSQL DATABASE_URL is required in staging/production.");
    }
    const dir =
      url === "memory://"
        ? "memory://"
        : url?.startsWith("pglite://")
          ? url.replace(/^pglite:\/\//, "")
          : join(process.cwd(), ".azza-data", "pg");
    globalForDb.__azzaDbAdapter = createPgliteAdapter(dir);
    return globalForDb.__azzaDbAdapter;
  }

  globalForDb.__azzaDbAdapter = createPgAdapter(url);
  return globalForDb.__azzaDbAdapter;
}

/**
 * Allows tests to inject a clean isolated in-memory PostgreSQL (PGlite) instance.
 */
export function setDbForTests(adapter: DbAdapter | null): void {
  globalForDb.__azzaDbAdapter = adapter;
  globalForDb.__azzaAutoInitPromise = null;
}

export function createInMemoryTestDb(): DbAdapter {
  return createPgliteAdapter("memory://");
}

/**
 * Ensures schema + seed data are initialized in local development/test PGlite mode.
 * In staging/production, migrations must be run via `bun run db:migrate`.
 */
export async function ensureDbReady(): Promise<DbAdapter> {
  const db = getDb();
  const env = getEnv();
  const usingEmbeddedDevDb =
    !env.DATABASE_URL || env.DATABASE_URL.startsWith("pglite://") || env.DATABASE_URL === "memory://";

  if (usingEmbeddedDevDb) {
    if (!globalForDb.__azzaAutoInitPromise) {
      globalForDb.__azzaAutoInitPromise = (async () => {
        const { runMigrations, seedAwardTemplates } = await import("./migrate");
        await runMigrations(db);
        await seedAwardTemplates(db);
      })().catch((err) => {
        globalForDb.__azzaAutoInitPromise = null;
        throw err;
      });
    }
    await globalForDb.__azzaAutoInitPromise;

    const migrationFilesCount = readdirSync(
      join(process.cwd(), "src", "db", "migrations")
    ).filter((f) => f.endsWith(".sql")).length;
    if (globalForDb.__azzaMigrationCount !== migrationFilesCount) {
      const { runMigrations } = await import("./migrate");
      await runMigrations(db);
      globalForDb.__azzaMigrationCount = migrationFilesCount;
    }

    // If templates were updated during dev hot-reload, ensure latest seed is present
    const { AWARD_TEMPLATES_SEED } = await import("./seed-data");
    const countRes = await db.query<{ cnt: string }>(
      "SELECT COUNT(*)::text AS cnt FROM award_templates WHERE active = TRUE"
    );
    if (Number(countRes.rows[0]?.cnt || 0) < AWARD_TEMPLATES_SEED.length) {
      const { seedAwardTemplates } = await import("./migrate");
      await seedAwardTemplates(db);
    }
  }

  return db;
}

export function loadMigrationSql(filename: string): string {
  return readFileSync(join(process.cwd(), "src", "db", "migrations", filename), "utf8");
}
