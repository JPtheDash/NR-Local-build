export function buildMysqlInClause(
  prefix: string,
  values: readonly (string | number)[],
): { clause: string; binds: Record<string, string | number> } {
  const binds: Record<string, string | number> = {};
  const parts: string[] = [];
  for (let i = 0; i < values.length; i += 1) {
    const key = `${prefix}${i}`;
    binds[key] = values[i]!;
    parts.push(`:${key}`);
  }
  return { clause: parts.join(", "), binds };
}
