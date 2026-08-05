const EDITORIAL_TIME_ZONE = "America/New_York";
const DAY_MS = 86_400_000;
const AVERAGE_DAYS_PER_MONTH = 30.4375;

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export const isIsoDate = (value: string): boolean => isoDatePattern.test(value);

const formatterCache = new Map<string, Intl.DateTimeFormat>();

const getWallTimeFormatter = (timeZone: string): Intl.DateTimeFormat => {
  const cached = formatterCache.get(timeZone);
  if (cached) {
    return cached;
  }
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  formatterCache.set(timeZone, formatter);
  return formatter;
};

const wallTimeAsUtcMs = (utcMs: number, timeZone: string): number => {
  const parts = getWallTimeFormatter(timeZone).formatToParts(new Date(utcMs));
  const byType = new Map(parts.map((part) => [part.type, part.value]));
  return Date.UTC(
    Number(byType.get("year")),
    Number(byType.get("month")) - 1,
    Number(byType.get("day")),
    Number(byType.get("hour")),
    Number(byType.get("minute")),
    Number(byType.get("second")),
  );
};

const parseIsoDate = (isoDate: string): [number, number, number] => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return [year, month, day];
};

// Two-pass conversion: the second pass corrects the guess when the first one
// lands on the other side of a DST transition.
const zonedMidnightUtcMs = (isoDate: string, timeZone: string): number => {
  const [year, month, day] = parseIsoDate(isoDate);
  const wallMs = Date.UTC(year, month - 1, day);
  const firstGuess = wallMs - (wallTimeAsUtcMs(wallMs, timeZone) - wallMs);
  return wallMs - (wallTimeAsUtcMs(firstGuess, timeZone) - firstGuess);
};

export const addDays = (isoDate: string, days: number): string => {
  const [year, month, day] = parseIsoDate(isoDate);
  const shifted = new Date(Date.UTC(year, month - 1, day) + days * DAY_MS);
  return shifted.toISOString().slice(0, 10);
};

/**
 * Bounds for the report's inclusive editorial date range. `publicationDate` is
 * a date-only editorial wall-date, so it is compared against date-only bounds —
 * a piece dated on the range's first day must be included, which a datetime
 * instant comparison would drop. Undated pieces fall back to `_createdAt`, a UTC
 * instant, compared against midnight in the newsroom's time zone so a piece
 * created late in the evening ET on the end date still lands inside the range.
 */
export const inclusiveRangeToQueryBounds = (
  startDate: string,
  endDate: string,
): {
  startDate: string;
  endExclusiveDate: string;
  startInstant: string;
  endExclusiveInstant: string;
} => {
  const endExclusiveDate = addDays(endDate, 1);
  return {
    startDate,
    endExclusiveDate,
    startInstant: new Date(
      zonedMidnightUtcMs(startDate, EDITORIAL_TIME_ZONE),
    ).toISOString(),
    endExclusiveInstant: new Date(
      zonedMidnightUtcMs(endExclusiveDate, EDITORIAL_TIME_ZONE),
    ).toISOString(),
  };
};

const isFirstDayOfMonth = (isoDate: string): boolean => isoDate.endsWith("-01");

const isLastDayOfMonth = (isoDate: string): boolean =>
  isFirstDayOfMonth(addDays(isoDate, 1));

const monthsSpanned = (startDate: string, endDate: string): number => {
  const [startYear, startMonth] = parseIsoDate(startDate);
  const [endYear, endMonth] = parseIsoDate(endDate);
  return endYear * 12 + endMonth - (startYear * 12 + startMonth) + 1;
};

const daysSpanned = (startDate: string, endDate: string): number => {
  const [startYear, startMonth, startDay] = parseIsoDate(startDate);
  const [endYear, endMonth, endDay] = parseIsoDate(endDate);
  const startMs = Date.UTC(startYear, startMonth - 1, startDay);
  const endMs = Date.UTC(endYear, endMonth - 1, endDay);
  return Math.round((endMs - startMs) / DAY_MS) + 1;
};

/**
 * How many months' worth of target the range represents. Whole calendar
 * months multiply exactly; partial ranges are prorated by average month
 * length so targets stay meaningful for ad-hoc ranges.
 */
export const targetMultiplier = (
  startDate: string,
  endDate: string,
): number => {
  if (isFirstDayOfMonth(startDate) && isLastDayOfMonth(endDate)) {
    return monthsSpanned(startDate, endDate);
  }
  return daysSpanned(startDate, endDate) / AVERAGE_DAYS_PER_MONTH;
};

/** First day (YYYY-MM-DD) of a 1-based calendar month. */
export const firstDayOfMonth = (year: number, month: number): string =>
  `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-01`;

/** Last day (YYYY-MM-DD) of a 1-based calendar month. */
export const lastDayOfMonth = (year: number, month: number): string =>
  new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
