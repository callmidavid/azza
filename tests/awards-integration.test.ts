import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createInMemoryTestDb, type DbAdapter } from "@/db";
import { runMigrations, seedAwardTemplates } from "@/db/migrate";
import { renderAwardPng } from "@/lib/award-renderer";
import { resetEnvCacheForTests } from "@/lib/env";
import {
  createAward,
  getAwardBySlug,
  listActiveAwardTemplates,
  reportAward,
} from "@/services/awards";

function readPngDimensions(buf: Buffer): { width: number; height: number } {
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  expect(buf.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

describe("Friendship Awards integration & PNG export", () => {
  let db: DbAdapter;

  beforeEach(async () => {
    resetEnvCacheForTests();
    db = createInMemoryTestDb();
    await runMigrations(db);
    await seedAwardTemplates(db);
  });

  afterEach(async () => {
    await db.close();
  });

  it("seeds at least 12 active templates mixing funny and positive categories", async () => {
    const templates = await listActiveAwardTemplates(db);
    expect(templates.length).toBeGreaterThanOrEqual(12);
    expect(templates.some((t) => t.category === "funny")).toBe(true);
    expect(templates.some((t) => t.category === "positive")).toBe(true);
  });

  it("creates a public award with useazza.tech links and renders 4:5 & 9:16 PNGs", async () => {
    const created = await createAward(
      db,
      {
        templateKey: "ceo-talking-nonsense",
        recipientName: "Chisom Nwosu (Big Boss)",
        customMessage: "Never stops speaking on the group call <script>alert(1)</script>",
        themeKey: "evergreen-gold",
      },
      "https://useazza.tech"
    );

    expect(created.shareUrl).toBe(`https://useazza.tech/a/${created.shareSlug}`);
    expect(created.whatsappText).toContain("Chisom Nwosu (Big Boss)");
    expect(created.whatsappText).toContain("CEO of Talking Nonsense");
    expect(created.whatsappText).toContain("https://useazza.tech");

    const fetched = await getAwardBySlug(db, created.shareSlug, "https://useazza.tech");
    expect(fetched.recipientName).toBe("Chisom Nwosu (Big Boss)");

    // Render 1080x1350 (4:5) PNG
    const png4x5 = await renderAwardPng(fetched, "4x5");
    expect(readPngDimensions(png4x5)).toEqual({ width: 1080, height: 1350 });

    // Render 1080x1920 (9:16) Story PNG
    const png9x16 = await renderAwardPng(fetched, "9x16");
    expect(readPngDimensions(png9x16)).toEqual({ width: 1080, height: 1920 });

    // Report endpoint stores abuse report
    const reported = await reportAward(db, created.shareSlug, {
      reason: "spam",
      details: "Test report",
    });
    expect(reported.reported).toBe(true);
  });
});
