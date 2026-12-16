import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";

const migration = readFileSync(
  join(process.cwd(), "prisma/migrations/20261216120000_site_on_visits/migration.sql"),
  "utf8",
);

/** The migration's statements, without comments. */
const statements = migration
  .split(";")
  .map((statement) => statement.replace(/--.*$/gm, "").trim())
  .filter((statement) => statement !== "");

class Rollback extends Error {}

describe("the migration that adds the Site to Visits", () => {
  it("puts Visits recorded before it on the Owner's Site, and then needs a Site for new ones", async () => {
    let backfilled: unknown;
    let newRowWithoutSite: unknown;

    // A temporary "Visit" with the old shape shadows the real one inside this
    // transaction, so the real SQL runs against it; the rollback drops it.
    await db
      .$transaction(async (tx) => {
        await tx.$executeRawUnsafe(
          'CREATE TEMP TABLE "Visit" (id TEXT PRIMARY KEY, source TEXT NOT NULL, "deviceClass" TEXT NOT NULL, "startedAt" TIMESTAMP(3) NOT NULL) ON COMMIT DROP',
        );
        await tx.$executeRawUnsafe(
          `INSERT INTO "Visit" VALUES ('old', 'direct', 'desktop', now())`,
        );
        for (const statement of statements) await tx.$executeRawUnsafe(statement);

        backfilled = await tx.$queryRawUnsafe('SELECT site FROM "Visit" WHERE id = \'old\'');
        newRowWithoutSite = await tx
          .$executeRawUnsafe(`INSERT INTO "Visit" (id, source, "deviceClass", "startedAt") VALUES ('new', 'direct', 'desktop', now())`)
          .catch((error: unknown) => error);
        throw new Rollback();
      })
      .catch((error: unknown) => {
        if (!(error instanceof Rollback)) throw error;
      });

    expect(backfilled).toEqual([{ site: "matheus" }]);
    expect(newRowWithoutSite).toBeInstanceOf(Error);
  });
});
