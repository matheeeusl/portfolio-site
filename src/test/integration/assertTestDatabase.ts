/**
 * Refuses any database whose name doesn't end in _test, so the integration
 * tests can never wipe a dev or production database.
 */
export function assertTestDatabase(databaseUrl: string | undefined): string {
  if (!databaseUrl) throw new Error("Integration tests need DATABASE_URL");
  const name = new URL(databaseUrl).pathname.slice(1);
  if (!name.endsWith("_test")) {
    throw new Error(`Refusing to run integration tests against "${name}": its name must end in _test`);
  }
  return databaseUrl;
}
