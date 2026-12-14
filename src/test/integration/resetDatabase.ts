import { beforeEach } from "vitest";
import { db } from "@/lib/db";
import { assertTestDatabase } from "./assertTestDatabase";

assertTestDatabase(process.env.DATABASE_URL);

// Every integration test starts from empty analytics tables.
beforeEach(async () => {
  await db.$executeRawUnsafe('TRUNCATE "Click", "PageView", "Visit", "BotViewDay" CASCADE');
});
