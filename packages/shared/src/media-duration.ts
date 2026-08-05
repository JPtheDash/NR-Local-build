const HOURS_PATTERN = /^(\d+)H/;
const MINUTES_PATTERN = /^(\d+)M/;
const SECONDS_PATTERN = /^([\d.]+)S/;

/** Parses an ISO 8601 duration (e.g. YouTube's "PT1H3M40S") into seconds. */
export const parseIso8601Duration = (value: string): number | undefined => {
  const trimmed = value.trim();
  if (!trimmed.startsWith("PT") || trimmed.length === 2) {
    return undefined;
  }

  let rest = trimmed.slice(2);
  let total = 0;

  const hours = HOURS_PATTERN.exec(rest);
  if (hours) {
    total += Number(hours[1]) * 3600;
    rest = rest.slice(hours[0].length);
  }

  const minutes = MINUTES_PATTERN.exec(rest);
  if (minutes) {
    total += Number(minutes[1]) * 60;
    rest = rest.slice(minutes[0].length);
  }

  const seconds = SECONDS_PATTERN.exec(rest);
  if (seconds) {
    const parsedSeconds = Number(seconds[1]);
    if (!Number.isFinite(parsedSeconds)) {
      return undefined;
    }
    total += Math.floor(parsedSeconds);
    rest = rest.slice(seconds[0].length);
  }

  return rest === "" ? total : undefined;
};

/** Formats seconds as a duration label: "0:45", "11:30", or "1:03:40". */
export const formatDurationLabel = (
  totalSeconds: number,
): string | undefined => {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return undefined;
  }

  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const paddedSeconds = String(seconds).padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${paddedSeconds}`;
  }
  return `${minutes}:${paddedSeconds}`;
};
