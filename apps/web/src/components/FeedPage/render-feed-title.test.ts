import { describe, expect, it } from "vitest";

import {
  greetingKeyForHour,
  renderFeedTitle,
} from "@/components/FeedPage/render-feed-title";

describe("renderFeedTitle", () => {
  it("expands greeting and first name", () => {
    expect(
      renderFeedTitle("{{greeting}}, {{firstName}}", {
        greeting: "Good Morning",
        firstName: "Josh",
      }),
    ).toBe("Good Morning, Josh");
  });

  it("drops the dangling separator when the name is empty", () => {
    expect(
      renderFeedTitle("{{greeting}}, {{firstName}}", {
        greeting: "Good Morning",
        firstName: "",
      }),
    ).toBe("Good Morning");
  });

  it("keeps plain editorial titles untouched", () => {
    expect(
      renderFeedTitle("Your Personalized Feed", {
        greeting: "Good Evening",
        firstName: "Josh",
      }),
    ).toBe("Your Personalized Feed");
  });

  it("does not treat replacement-pattern characters in names specially", () => {
    expect(
      renderFeedTitle("{{greeting}}, {{firstName}}", {
        greeting: "Good Morning",
        firstName: "J$&sh",
      }),
    ).toBe("Good Morning, J$&sh");
  });
});

describe("greetingKeyForHour", () => {
  it("maps 5am through 11am to morning", () => {
    expect(greetingKeyForHour(5)).toBe("greetingMorning");
    expect(greetingKeyForHour(11)).toBe("greetingMorning");
  });

  it("maps noon through 5pm to afternoon", () => {
    expect(greetingKeyForHour(12)).toBe("greetingAfternoon");
    expect(greetingKeyForHour(17)).toBe("greetingAfternoon");
  });

  it("maps evening and overnight hours to evening", () => {
    expect(greetingKeyForHour(18)).toBe("greetingEvening");
    expect(greetingKeyForHour(23)).toBe("greetingEvening");
    expect(greetingKeyForHour(2)).toBe("greetingEvening");
  });
});
