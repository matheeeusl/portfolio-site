import { execSync } from "node:child_process";
import { assertTestDatabase } from "./assertTestDatabase";

/** Brings the test database up to the current migrations, once per run. */
export default function setup() {
  const url = assertTestDatabase(process.env.DATABASE_URL);
  execSync("pnpm prisma migrate deploy", {
    // DATABASE_URL_UNPOOLED wins in prisma.config.ts, so set both.
    env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url },
    stdio: "inherit",
  });
}
