import { configureIndex } from "@nr/algolia/configure-index";
import { configureQuerySuggestions } from "@nr/algolia/configure-query-suggestions";
import { describe, expect, it, vi } from "vitest";

import { runConfigureArticles } from "./run-configure-articles";

vi.mock("@nr/algolia/configure-index", () => ({
  configureIndex: vi.fn(),
}));
vi.mock("@nr/algolia/configure-query-suggestions", () => ({
  configureQuerySuggestions: vi.fn(),
}));

describe("runConfigureArticles", () => {
  it("applies index settings before Query Suggestions", async () => {
    const calls: string[] = [];
    // eslint-disable-next-line @typescript-eslint/require-await
    vi.mocked(configureIndex).mockImplementation(async () => {
      calls.push("index");
    });
    // eslint-disable-next-line @typescript-eslint/require-await
    vi.mocked(configureQuerySuggestions).mockImplementation(async () => {
      calls.push("query-suggestions");
    });

    const indexName = await runConfigureArticles("production");

    expect(calls).toEqual(["index", "query-suggestions"]);
    expect(configureIndex).toHaveBeenCalledWith("production");
    expect(configureQuerySuggestions).toHaveBeenCalledWith("production");
    expect(indexName).toBe("production_articles");
  });

  it("propagates failures from configureIndex", async () => {
    vi.mocked(configureIndex).mockImplementation(() => {
      throw new Error("Algolia error");
    });

    await expect(runConfigureArticles("production")).rejects.toThrow(
      "Algolia error",
    );
  });
});
