type DurationParts = { hours: number; minutes: number; seconds: number };

const parseDurationParts = (duration: string): DurationParts => {
  const parts = duration.split(":").map(Number);
  if (parts.length === 3) {
    return {
      hours: parts[0] ?? 0,
      minutes: parts[1] ?? 0,
      seconds: parts[2] ?? 0,
    };
  }
  return { hours: 0, minutes: parts[0] ?? 0, seconds: parts[1] ?? 0 };
};

export const buildSpokenDuration = (
  duration: string,
  t: (key: string, opts: { count: number }) => string,
): string => {
  const { hours, minutes, seconds } = parseDurationParts(duration);
  const parts: string[] = [];
  if (hours > 0) {
    parts.push(t("durationHour", { count: hours }));
  }
  if (minutes > 0) {
    parts.push(t("durationMinute", { count: minutes }));
  }
  if (seconds > 0) {
    parts.push(t("durationSecond", { count: seconds }));
  }
  return parts.join(" ");
};
