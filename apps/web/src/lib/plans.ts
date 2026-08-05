export function isGiftPlanCode(planCode: string): boolean {
  return /-gift(?:-|$)/.test(planCode);
}

export function packSize(creditItemCode: string): number | null {
  const match = /-(\d+)$/.exec(creditItemCode);
  if (match == null) {
    return null;
  }

  const size = Number.parseInt(match[1], 10);
  if (!Number.isFinite(size) || size <= 0) {
    return null;
  }

  return size;
}
