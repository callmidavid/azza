import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { DbAdapter } from "./index";
import { AWARD_TEMPLATES_SEED } from "./seed-data";

export async function runMigrations(db: DbAdapter): Promise<string[]> {
  const migrationsDir = join(process.cwd(), "src", "db", "migrations");
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  await db.execRaw(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(128) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const appliedRes = await db.query<{ version: string }>("SELECT version FROM schema_migrations");
  const applied = new Set(appliedRes.rows.map((r) => r.version));

  const newlyApplied: string[] = [];

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = readFileSync(join(migrationsDir, file), "utf8");
    await db.execRaw(sql);
    await db.query(
      "INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING",
      [file]
    );
    newlyApplied.push(file);
  }

  return newlyApplied;
}

export async function seedAwardTemplates(db: DbAdapter): Promise<number> {
  let count = 0;
  for (const tpl of AWARD_TEMPLATES_SEED) {
    await db.query(
      `INSERT INTO award_templates (key, title, category, default_copy, theme_key, badge_label, active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)
       ON CONFLICT (key) DO UPDATE SET
         title = EXCLUDED.title,
         category = EXCLUDED.category,
         default_copy = EXCLUDED.default_copy,
         theme_key = EXCLUDED.theme_key,
         badge_label = EXCLUDED.badge_label,
         sort_order = EXCLUDED.sort_order`,
      [
        tpl.key,
        tpl.title,
        tpl.category,
        tpl.defaultCopy,
        tpl.themeKey,
        tpl.badgeLabel,
        tpl.sortOrder,
      ]
    );
    count++;
  }
  return count;
}
