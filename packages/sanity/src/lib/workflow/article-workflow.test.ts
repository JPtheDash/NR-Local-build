import { describe, expect, it } from "vitest";

import {
  isArticleStageOnPath,
  nextArticleStageSlug,
  previousArticleStageSlug,
  resolveArticleStageSlugs,
} from "./article-workflow";

describe("resolveArticleStageSlugs", () => {
  it("scheduled, no-proof section: draft → review → scheduled → final → published", () => {
    expect(
      resolveArticleStageSlugs({
        sectionRequiresProof: false,
        isForFastTrack: false,
      }),
    ).toEqual([
      "draft",
      "review",
      "scheduled",
      "final-production",
      "published",
    ]);
  });

  it("ASAP, no-proof section: draft → review → final → published (no scheduled)", () => {
    expect(
      resolveArticleStageSlugs({
        sectionRequiresProof: false,
        isForFastTrack: true,
      }),
    ).toEqual(["draft", "review", "final-production", "published"]);
  });

  it("scheduled, proof section: draft → review → scheduled → proof → final → published", () => {
    expect(
      resolveArticleStageSlugs({
        sectionRequiresProof: true,
        isForFastTrack: false,
      }),
    ).toEqual([
      "draft",
      "review",
      "scheduled",
      "proof",
      "final-production",
      "published",
    ]);
  });

  it("ASAP, proof section: draft → review → proof → final → published (no scheduled)", () => {
    expect(
      resolveArticleStageSlugs({
        sectionRequiresProof: true,
        isForFastTrack: true,
      }),
    ).toEqual(["draft", "review", "proof", "final-production", "published"]);
  });

  it("treats null/undefined as a scheduled, no-proof post", () => {
    expect(
      resolveArticleStageSlugs({
        sectionRequiresProof: null,
        isForFastTrack: undefined,
      }),
    ).toEqual([
      "draft",
      "review",
      "scheduled",
      "final-production",
      "published",
    ]);
  });
});

describe("isArticleStageOnPath", () => {
  it("blocks Proof for a section that doesn't require it", () => {
    expect(
      isArticleStageOnPath("proof", {
        sectionRequiresProof: false,
        isForFastTrack: false,
      }),
    ).toBe(false);
  });

  it("allows Proof for a section that requires it", () => {
    expect(
      isArticleStageOnPath("proof", {
        sectionRequiresProof: true,
        isForFastTrack: false,
      }),
    ).toBe(true);
  });

  it("blocks Scheduled for an ASAP article", () => {
    expect(
      isArticleStageOnPath("scheduled", {
        sectionRequiresProof: true,
        isForFastTrack: true,
      }),
    ).toBe(false);
  });

  it("allows Scheduled for a non-ASAP article", () => {
    expect(
      isArticleStageOnPath("scheduled", {
        sectionRequiresProof: false,
        isForFastTrack: false,
      }),
    ).toBe(true);
  });

  it("returns false for an unknown stage slug", () => {
    expect(
      isArticleStageOnPath("spiked", {
        sectionRequiresProof: true,
        isForFastTrack: false,
      }),
    ).toBe(false);
  });
});

describe("nextArticleStageSlug", () => {
  it("advances a proof-section piece from review to scheduled", () => {
    expect(
      nextArticleStageSlug("review", {
        sectionRequiresProof: true,
        isForFastTrack: false,
      }),
    ).toBe("scheduled");
  });

  it("advances a proof-section piece from scheduled to proof", () => {
    expect(
      nextArticleStageSlug("scheduled", {
        sectionRequiresProof: true,
        isForFastTrack: false,
      }),
    ).toBe("proof");
  });

  it("advances an ASAP post from review straight to final-production", () => {
    expect(
      nextArticleStageSlug("review", {
        sectionRequiresProof: false,
        isForFastTrack: true,
      }),
    ).toBe("final-production");
  });

  it("returns null at the end of the path", () => {
    expect(
      nextArticleStageSlug("published", {
        sectionRequiresProof: false,
        isForFastTrack: false,
      }),
    ).toBeNull();
  });

  it("starts a new (statusless) article at draft", () => {
    expect(
      nextArticleStageSlug(null, {
        sectionRequiresProof: false,
        isForFastTrack: false,
      }),
    ).toBe("draft");
  });
});

describe("previousArticleStageSlug", () => {
  it("sends a proof-section piece back from proof to scheduled", () => {
    expect(
      previousArticleStageSlug("proof", {
        sectionRequiresProof: true,
        isForFastTrack: false,
      }),
    ).toBe("scheduled");
  });

  it("returns null at the start of the path", () => {
    expect(
      previousArticleStageSlug("draft", {
        sectionRequiresProof: false,
        isForFastTrack: false,
      }),
    ).toBeNull();
  });
});
