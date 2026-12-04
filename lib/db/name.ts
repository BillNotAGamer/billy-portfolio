/**
 * The PostgreSQL schema that holds every Museum table. `billy` in normal use; integration tests
 * point BILLY_DB_SCHEMA at a disposable, uniquely named schema (`billy_it_<run>`), which is the only
 * kind of schema test cleanup may ever drop.
 */
export const DEFAULT_DB_SCHEMA = "billy";
export const TEST_SCHEMA = /^billy_it_[a-z0-9]{6,32}$/;

export function dbSchemaName(value = process.env.BILLY_DB_SCHEMA): string {
  const name = value?.trim() || DEFAULT_DB_SCHEMA;
  if (name !== DEFAULT_DB_SCHEMA && !TEST_SCHEMA.test(name))
    throw new Error(
      "BILLY_DB_SCHEMA must be 'billy' or a test schema named billy_it_<6–32 lowercase letters or digits>",
    );
  return name;
}
