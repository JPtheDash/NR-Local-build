const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const pad2 = (value: number): string => String(value).padStart(2, "0");

const ordinalSuffix = (day: number): string => {
  if (day % 100 >= 11 && day % 100 <= 13) {
    return "th";
  }
  if (day % 10 === 1) {
    return "st";
  }
  if (day % 10 === 2) {
    return "nd";
  }
  if (day % 10 === 3) {
    return "rd";
  }
  return "th";
};

const dayOfYear = (date: Date): number => {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
  const startOfDay = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  return Math.round((startOfDay - startOfYear) / 86_400_000);
};

const isoWeekNumber = (date: Date): number => {
  const target = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const dayNumber = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNumber + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const firstDayNumber = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNumber + 3);
  return (
    1 + Math.round((target.getTime() - firstThursday.getTime()) / 604_800_000)
  );
};

const daysInMonth = (date: Date): number =>
  new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();

const hour12 = (date: Date): number => date.getUTCHours() % 12 || 12;

const formatToken = (token: string, date: Date): string | undefined => {
  switch (token) {
    case "d": {
      return pad2(date.getUTCDate());
    }
    case "j": {
      return String(date.getUTCDate());
    }
    case "D": {
      return (DAY_NAMES.at(date.getUTCDay()) ?? "").slice(0, 3);
    }
    case "l": {
      return DAY_NAMES.at(date.getUTCDay()) ?? "";
    }
    case "N": {
      return String(date.getUTCDay() === 0 ? 7 : date.getUTCDay());
    }
    case "S": {
      return ordinalSuffix(date.getUTCDate());
    }
    case "w": {
      return String(date.getUTCDay());
    }
    case "z": {
      return String(dayOfYear(date));
    }
    case "W": {
      return pad2(isoWeekNumber(date));
    }
    case "F": {
      return MONTH_NAMES.at(date.getUTCMonth()) ?? "";
    }
    case "m": {
      return pad2(date.getUTCMonth() + 1);
    }
    case "M": {
      return (MONTH_NAMES.at(date.getUTCMonth()) ?? "").slice(0, 3);
    }
    case "n": {
      return String(date.getUTCMonth() + 1);
    }
    case "t": {
      return String(daysInMonth(date));
    }
    case "Y": {
      return String(date.getUTCFullYear());
    }
    case "y": {
      return pad2(date.getUTCFullYear() % 100);
    }
    case "a": {
      return date.getUTCHours() < 12 ? "am" : "pm";
    }
    case "A": {
      return date.getUTCHours() < 12 ? "AM" : "PM";
    }
    case "g": {
      return String(hour12(date));
    }
    case "G": {
      return String(date.getUTCHours());
    }
    case "h": {
      return pad2(hour12(date));
    }
    case "H": {
      return pad2(date.getUTCHours());
    }
    case "i": {
      return pad2(date.getUTCMinutes());
    }
    case "s": {
      return pad2(date.getUTCSeconds());
    }
    default: {
      return undefined;
    }
  }
};

// Mirrors PHP date(): unknown tokens pass through, backslash escapes the next char.
export const formatPhpDate = (format: string, date: Date): string => {
  let output = "";
  let index = 0;
  while (index < format.length) {
    const character = format.charAt(index);
    if (character === "\\") {
      output += format.charAt(index + 1);
      index += 2;
      continue;
    }
    output += formatToken(character, date) ?? character;
    index += 1;
  }
  return output;
};

// WP joins author names as "A", "A and B", "A, B and C".
export const joinAuthorNames = (authors: string[]): string => {
  if (authors.length <= 1) {
    return authors.at(0) ?? "";
  }
  return `${authors.slice(0, -1).join(", ")} and ${authors.at(-1) ?? ""}`;
};

export const applyAuthorFormat = (format: string, authors: string[]): string =>
  format.replaceAll("#author#", joinAuthorNames(authors));

// Any #...# run that is not #author# is a PHP date format applied to the date.
export const applyDateFormat = (
  format: string,
  date: Date | undefined,
): string =>
  format.replaceAll(/#([^#]*)#/g, (match, inner: string) => {
    if (inner === "author") {
      return match;
    }
    return date === undefined ? "" : formatPhpDate(inner, date);
  });
