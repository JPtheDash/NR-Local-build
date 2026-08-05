type FeedTitleValues = Readonly<{
  greeting: string;
  firstName: string;
}>;

/**
 * Expands the Sanity title template's {{greeting}} / {{firstName}} tokens and
 * tidies the separators any empty value leaves behind (e.g. a signed-out
 * "{{greeting}}, {{firstName}}" renders as just the greeting).
 */
export function renderFeedTitle(
  template: string,
  { greeting, firstName }: FeedTitleValues,
): string {
  // split/join instead of replaceAll: user names may contain `$`, which
  // replaceAll would interpret as a replacement pattern.
  const expanded = template
    .split("{{greeting}}")
    .join(greeting)
    .split("{{firstName}}")
    .join(firstName);

  return expanded
    .split(",")
    .map((segment) => segment.replaceAll(/\s+/gu, " ").trim())
    .filter((segment) => segment !== "")
    .join(", ");
}

/** Bucket for the time-of-day greeting key: morning 5–11, afternoon 12–17. */
export function greetingKeyForHour(
  hour: number,
): "greetingMorning" | "greetingAfternoon" | "greetingEvening" {
  if (hour >= 5 && hour < 12) {
    return "greetingMorning";
  }
  if (hour >= 12 && hour < 18) {
    return "greetingAfternoon";
  }
  return "greetingEvening";
}
