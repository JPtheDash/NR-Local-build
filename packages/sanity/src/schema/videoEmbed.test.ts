import { describe, expect, it } from "vitest";

import { isConnatixVideoId } from "@nr/shared/video-embed";

import { videoEmbed } from "./videoEmbed";

describe("videoEmbed schema", () => {
  it("uses a string input so bare Connatix ids reach custom validation", () => {
    const urlField = videoEmbed.fields.find((field) => field.name === "url");

    expect(urlField?.type).toBe("string");
    expect(isConnatixVideoId("396cd9ec-bf91-4f11-9dc0-d63405ca5ac5")).toBe(
      true,
    );
  });
});
