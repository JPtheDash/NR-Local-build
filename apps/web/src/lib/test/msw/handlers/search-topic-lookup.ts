import { http, HttpResponse } from "msw";

export const searchTopicLookupHandler = http.get(
  "/api/content-search/topics",
  ({ request }) => {
    const ids = (new URL(request.url).searchParams.get("ids") ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    return HttpResponse.json({
      topics: ids.map((id) => ({
        _id: id,
        title: id,
        href: `/topics/${encodeURIComponent(id)}`,
      })),
    });
  },
);
