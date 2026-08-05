import { NextResponse } from "next/server";
import { z } from "zod";

import { env } from "@/env";
import { parseIso8601Duration } from "@nr/shared/media-duration";
import {
  extractVimeoVideoId,
  extractYouTubeVideoId,
} from "@nr/shared/video-embed";

const youTubeResponseSchema = z.object({
  items: z
    .array(
      z.object({
        contentDetails: z.object({ duration: z.string() }).optional(),
      }),
    )
    .optional(),
});

const vimeoResponseSchema = z.object({
  duration: z.number().optional(),
});

async function fetchYouTubeDurationSeconds(
  videoId: string,
  apiKey: string,
): Promise<number | undefined> {
  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoId}&key=${apiKey}`,
  );
  if (!response.ok) {
    return undefined;
  }

  const parsed = youTubeResponseSchema.safeParse(await response.json());
  const iso = parsed.success
    ? parsed.data.items?.[0]?.contentDetails?.duration
    : undefined;
  return iso ? parseIso8601Duration(iso) : undefined;
}

async function fetchVimeoDurationSeconds(
  url: string,
): Promise<number | undefined> {
  const response = await fetch(
    `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`,
  );
  if (!response.ok) {
    return undefined;
  }

  const parsed = vimeoResponseSchema.safeParse(await response.json());
  return parsed.success ? parsed.data.duration : undefined;
}

/** Resolves the runtime of a hosted video for the Studio's duration auto-fill. */
export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url")?.trim();
  if (!url) {
    return NextResponse.json({ error: "Missing url" }, { status: 400 });
  }

  const youTubeId = extractYouTubeVideoId(url);
  if (youTubeId) {
    if (!env.YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: "YouTube duration lookup is not configured" },
        { status: 501 },
      );
    }
    const seconds = await fetchYouTubeDurationSeconds(
      youTubeId,
      env.YOUTUBE_API_KEY,
    );
    return seconds == null
      ? NextResponse.json({ error: "Duration unavailable" }, { status: 404 })
      : NextResponse.json({ seconds });
  }

  const vimeoId = extractVimeoVideoId(url);
  if (vimeoId) {
    const seconds = await fetchVimeoDurationSeconds(url);
    return seconds == null
      ? NextResponse.json({ error: "Duration unavailable" }, { status: 404 })
      : NextResponse.json({ seconds });
  }

  return NextResponse.json({ error: "Unsupported video URL" }, { status: 422 });
}
