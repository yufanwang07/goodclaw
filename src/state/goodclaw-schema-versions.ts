export type GoodClawSchemaVersions = {
  state: number;
  agent: number;
};

export function parseGoodClawSchemaVersions(value: unknown): GoodClawSchemaVersions | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }
  const record = value as Record<string, unknown>;
  if (
    !Number.isInteger(record.state) ||
    (record.state as number) < 0 ||
    !Number.isInteger(record.agent) ||
    (record.agent as number) < 0
  ) {
    return undefined;
  }
  return { state: record.state as number, agent: record.agent as number };
}

export function parsePackageGoodClawSchemaVersions(
  packageJson: unknown,
): GoodClawSchemaVersions | undefined {
  if (!packageJson || typeof packageJson !== "object" || Array.isArray(packageJson)) {
    return undefined;
  }
  const goodclaw = (packageJson as Record<string, unknown>).goodclaw;
  if (!goodclaw || typeof goodclaw !== "object" || Array.isArray(goodclaw)) {
    return undefined;
  }
  return parseGoodClawSchemaVersions((goodclaw as Record<string, unknown>).schemaVersions);
}
