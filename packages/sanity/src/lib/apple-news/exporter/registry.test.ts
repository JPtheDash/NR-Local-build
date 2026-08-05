import { describe, expect, it } from "vitest";

import { APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS } from "./input-types";
import {
  createAnfRegistry,
  getBundleEntries,
  maybeBundle,
  registerComponentLayout,
  registerComponentTextStyle,
} from "./registry";

describe("register-once semantics", () => {
  it("keeps the first registration for a name", () => {
    const registry = createAnfRegistry();
    registerComponentTextStyle(registry, "default-body", { fontSize: 18 });
    registerComponentTextStyle(registry, "default-body", { fontSize: 99 });
    expect(registry.componentTextStyles.get("default-body")).toEqual({
      fontSize: 18,
    });
  });

  it("returns the name on every registration", () => {
    const registry = createAnfRegistry();
    expect(registerComponentLayout(registry, "body-layout", {})).toBe(
      "body-layout",
    );
    expect(registerComponentLayout(registry, "body-layout", {})).toBe(
      "body-layout",
    );
  });
});

describe("maybeBundle", () => {
  it("returns the original URL when remote images are enabled", () => {
    const registry = createAnfRegistry();
    const url = "https://cdn.example.com/images/photo.jpg";
    expect(
      maybeBundle(url, registry, APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS),
    ).toBe(url);
    expect(getBundleEntries(registry)).toEqual([]);
  });

  it("returns a bundle URL and records the source when bundling", () => {
    const registry = createAnfRegistry();
    const settings = {
      ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      useRemoteImages: false,
    };
    const result = maybeBundle(
      "https://cdn.example.com/images/photo.jpg?w=100",
      registry,
      settings,
    );
    expect(result).toBe("bundle://photo.jpg");
    expect(getBundleEntries(registry)).toEqual([
      {
        filename: "photo.jpg",
        sourceUrl: "https://cdn.example.com/images/photo.jpg?w=100",
      },
    ]);
  });

  it("reuses the same filename for a repeated source URL", () => {
    const registry = createAnfRegistry();
    const settings = {
      ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      useRemoteImages: false,
    };
    const first = maybeBundle(
      "https://cdn.example.com/photo.jpg",
      registry,
      settings,
    );
    const second = maybeBundle(
      "https://cdn.example.com/photo.jpg",
      registry,
      settings,
    );
    expect(first).toBe(second);
    expect(getBundleEntries(registry)).toHaveLength(1);
  });

  it("uniquifies colliding filenames from different URLs", () => {
    const registry = createAnfRegistry();
    const settings = {
      ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      useRemoteImages: false,
    };
    expect(
      maybeBundle("https://a.example.com/photo.jpg", registry, settings),
    ).toBe("bundle://photo.jpg");
    expect(
      maybeBundle("https://b.example.com/photo.jpg", registry, settings),
    ).toBe("bundle://photo-1.jpg");
    expect(
      maybeBundle("https://c.example.com/photo.jpg", registry, settings),
    ).toBe("bundle://photo-2.jpg");
  });

  it("sanitizes unsafe filename characters", () => {
    const registry = createAnfRegistry();
    const settings = {
      ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      useRemoteImages: false,
    };
    expect(
      maybeBundle(
        "https://cdn.example.com/some%20file name.jpg",
        registry,
        settings,
      ),
    ).toBe("bundle://some-20file-name.jpg");
  });

  it("falls back to a default filename when the path is empty", () => {
    const registry = createAnfRegistry();
    const settings = {
      ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      useRemoteImages: false,
    };
    expect(maybeBundle("https://cdn.example.com/", registry, settings)).toBe(
      "bundle://cdn.example.com",
    );
  });
});
