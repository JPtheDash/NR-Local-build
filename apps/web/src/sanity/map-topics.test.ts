import { describe, expect, it } from "vitest";

import { mapTopicList } from "./map-topics";

describe("mapTopicList", () => {
  it("returns an empty array when topics is null", () => {
    expect(mapTopicList(null)).toEqual([]);
  });

  it("returns an empty array when topics is undefined", () => {
    expect(mapTopicList(undefined)).toEqual([]);
  });

  it("returns an empty array when topics is empty", () => {
    expect(mapTopicList([])).toEqual([]);
  });

  it("maps a topic to an id, label, and href built from its slug", () => {
    expect(
      mapTopicList([
        { _id: "topic-1", title: "Politics & Government", slug: "politics" },
      ]),
    ).toEqual([
      {
        id: "topic-1",
        label: "Politics & Government",
        href: "/topics/politics",
      },
    ]);
  });

  it("returns only the first topic when multiple exist", () => {
    expect(
      mapTopicList([
        { _id: "topic-1", title: "Politics", slug: "politics" },
        { _id: "topic-2", title: "Economy", slug: "economy" },
      ]),
    ).toEqual([{ id: "topic-1", label: "Politics", href: "/topics/politics" }]);
  });

  it("filters out a topic with a null title", () => {
    expect(
      mapTopicList([{ _id: "topic-1", title: null, slug: "politics" }]),
    ).toEqual([]);
  });

  it("filters out a topic with a null slug", () => {
    expect(
      mapTopicList([{ _id: "topic-1", title: "Politics", slug: null }]),
    ).toEqual([]);
  });

  it("filters out a topic with an empty title", () => {
    expect(
      mapTopicList([{ _id: "topic-1", title: "", slug: "politics" }]),
    ).toEqual([]);
  });

  it("filters out a topic with an empty slug", () => {
    expect(
      mapTopicList([{ _id: "topic-1", title: "Politics", slug: "" }]),
    ).toEqual([]);
  });

  it("filters out a topic with an empty id", () => {
    expect(
      mapTopicList([{ _id: "", title: "Politics", slug: "politics" }]),
    ).toEqual([]);
  });

  it("filters out a null entry in the topics array", () => {
    expect(
      mapTopicList([
        null,
        { _id: "topic-1", title: "Politics", slug: "politics" },
      ]),
    ).toEqual([{ id: "topic-1", label: "Politics", href: "/topics/politics" }]);
  });

  it("trims whitespace from title and slug", () => {
    expect(
      mapTopicList([
        { _id: "topic-1", title: "  Politics  ", slug: "  politics  " },
      ]),
    ).toEqual([{ id: "topic-1", label: "Politics", href: "/topics/politics" }]);
  });
});
