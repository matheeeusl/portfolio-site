import { defineConfig } from "vitest/config";
import path from "path";

// Integration tests run against the docker Postgres (`docker compose up -d`),
// in a database whose name must end in _test: see src/test/integration/.
const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ??
  "postgresql://portfolio:portfolio_dev@localhost:5433/portfolio_test";
// Set here, not in test.env, so globalSetup's migration sees it too.
process.env.DATABASE_URL = testDatabaseUrl;

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.integration.test.ts"],
    // The tests share one database, so files run one at a time.
    fileParallelism: false,
    globalSetup: "./src/test/integration/globalSetup.ts",
    setupFiles: "./src/test/integration/resetDatabase.ts",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
