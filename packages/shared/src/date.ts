export function toUnixSeconds(value: Date | null | undefined): number | null {
  if (value == null) {
    return null;
  }
  return Math.floor(value.getTime() / 1000);
}
