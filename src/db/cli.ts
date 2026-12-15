import { getDb } from "./index";
import { runMigrations, seedAwardTemplates } from "./migrate";

async function main() {
  const command = process.argv[2] || "migrate";
  const db = getDb();

  try {
    if (command === "migrate") {
      const applied = await runMigrations(db);
      console.log(
        applied.length > 0
          ? `Applied migrations: ${applied.join(", ")}`
          : "All migrations are already applied."
      );
    } else if (command === "seed") {
      await runMigrations(db);
      const seeded = await seedAwardTemplates(db);
      console.log(`Seeded ${seeded} award templates.`);
    } else {
      console.error(`Unknown command: ${command}. Use 'migrate' or 'seed'.`);
      process.exitCode = 1;
    }
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error("Database CLI failed:", err);
  process.exit(1);
});
