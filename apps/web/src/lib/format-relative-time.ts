const UNITS = [
  { unit: "year", seconds: 31_536_000 },
  { unit: "month", seconds: 2_592_000 },
  { unit: "week", seconds: 604_800 },
  { unit: "day", seconds: 86_400 },
  { unit: "hour", seconds: 3600 },
  { unit: "minute", seconds: 60 },
] as const satisfies readonly {
  unit: Intl.RelativeTimeFormatUnit;
  seconds: number;
}[];

const relativeTimeFormat = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

/** "2 hours ago" style label for list-card timestamps. */
export function formatRelativeTime(iso: string, now: Date): string | undefined {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) {
    return undefined;
  }

  const elapsedSeconds = Math.max(
    0,
    Math.floor((now.getTime() - then.getTime()) / 1000),
  );
  for (const { unit, seconds } of UNITS) {
    if (elapsedSeconds >= seconds) {
      return relativeTimeFormat.format(
        -Math.floor(elapsedSeconds / seconds),
        unit,
      );
    }
  }
  return relativeTimeFormat.format(-elapsedSeconds, "second");
}
