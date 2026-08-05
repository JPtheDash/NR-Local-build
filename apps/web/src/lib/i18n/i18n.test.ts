import { describe, expect, it } from "vitest";
import { getResources, getT } from "next-i18next/server";

describe("getT", () => {
  it("returns a translation from the common namespace", async () => {
    const { t } = await getT("common", { lng: "en" });

    expect(t("siteTitle")).toBe("National Review");
  });

  it("uses the default namespace when none is specified", async () => {
    const { t } = await getT(undefined, { lng: "en" });

    expect(t("siteTitle")).toBe("National Review");
  });

  it("resolves the requested language", async () => {
    const { lng } = await getT("common", { lng: "en" });

    expect(lng).toBe("en");
  });

  it("loads resources that can be passed to the client provider", async () => {
    const { i18n } = await getT("common", { lng: "en" });
    const resources = getResources(i18n, ["common"]);

    expect(resources).toMatchObject({
      en: { common: { siteTitle: "National Review" } },
    });
  });

  it("returns a translation from the byline namespace", async () => {
    const { t } = await getT("byline", { lng: "en" });

    expect(t("writtenBy")).toBe("Written by");
    expect(t("writtenAndNarratedBy")).toBe("Written & Narrated by");
  });

  it("returns a translation from the offline namespace", async () => {
    const { t } = await getT("offline", { lng: "en" });

    expect(t("heading")).toBe("You're offline");
    expect(t("message")).toBe(
      "It looks like you've lost your internet connection. Reconnect and try again.",
    );
  });
});
