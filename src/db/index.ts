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
  execRaw(sql: string): Promise<void>;
}

export interface DbAdapter extends DbClient {
  withTransaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

const globalForDb = globalThis as unknown as {
  __azzaDbAdapter?: DbAdapter | null;
  __azzaDbUrl?: string | undefined;
  __azzaTestOverride?: boolean;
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
          async execRaw(sql: string) {
            await client.query(sql);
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
          async execRaw(sql: string) {
            await tx.exec(sql);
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
  if (globalForDb.__azzaTestOverride && globalForDb.__azzaDbAdapter) {
    return globalForDb.__azzaDbAdapter;
  }

  const env = getEnv();
  const url = env.DATABASE_URL;
  const resolvedKey = url || "__default_pglite__";

  if (globalForDb.__azzaDbAdapter && globalForDb.__azzaDbUrl === resolvedKey) {
    return globalForDb.__azzaDbAdapter;
  }

  // If DATABASE_URL changed (e.g. .env.local reloaded in dev), reset init state
  if (globalForDb.__azzaDbAdapter && globalForDb.__azzaDbUrl !== resolvedKey) {
    const old = globalForDb.__azzaDbAdapter;
    globalForDb.__azzaDbAdapter = null;
    globalForDb.__azzaAutoInitPromise = null;
    globalForDb.__azzaMigrationCount = undefined;
    void old.close().catch(() => {});
  }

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
    globalForDb.__azzaDbUrl = resolvedKey;
    return globalForDb.__azzaDbAdapter;
  }

  globalForDb.__azzaDbAdapter = createPgAdapter(url);
  globalForDb.__azzaDbUrl = resolvedKey;
  return globalForDb.__azzaDbAdapter;
}

/**
 * Allows tests to inject a clean isolated in-memory PostgreSQL (PGlite) instance.
 */
export function setDbForTests(adapter: DbAdapter | null): void {
  globalForDb.__azzaDbAdapter = adapter;
  globalForDb.__azzaTestOverride = Boolean(adapter);
  globalForDb.__azzaDbUrl = adapter ? "memory://" : undefined;
  globalForDb.__azzaAutoInitPromise = null;
  globalForDb.__azzaMigrationCount = undefined;
}

export function createInMemoryTestDb(): DbAdapter {
  return createPgliteAdapter("memory://");
}

/**
 * Ensures schema migrations and award template seeds are applied on first boot
 * (for both embedded dev DB and freshly connected PostgreSQL databases).
 */
export async function ensureDbReady(): Promise<DbAdapter> {
  const db = getDb();

  if (!globalForDb.__azzaAutoInitPromise) {
    globalForDb.__azzaAutoInitPromise = (async () => {
      const { runMigrations, seedAwardTemplates } = await import("./migrate");
      const { AWARD_TEMPLATES_SEED } = await import("./seed-data");
      await runMigrations(db);
      const countRes = await db.query<{ cnt: string }>(
        "SELECT COUNT(*)::text AS cnt FROM award_templates WHERE active = TRUE"
      );
      if (Number(countRes.rows[0]?.cnt || 0) < AWARD_TEMPLATES_SEED.length) {
        await seedAwardTemplates(db);
      }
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
    const { runMigrations, seedAwardTemplates } = await import("./migrate");
    const { AWARD_TEMPLATES_SEED } = await import("./seed-data");
    await runMigrations(db);
    const countRes = await db.query<{ cnt: string }>(
      "SELECT COUNT(*)::text AS cnt FROM award_templates WHERE active = TRUE"
    );
    if (Number(countRes.rows[0]?.cnt || 0) < AWARD_TEMPLATES_SEED.length) {
      await seedAwardTemplates(db);
    }
    globalForDb.__azzaMigrationCount = migrationFilesCount;
  }

  return db;
}

export function loadMigrationSql(filename: string): string {
  return readFileSync(join(process.cwd(), "src", "db", "migrations", filename), "utf8");
}
