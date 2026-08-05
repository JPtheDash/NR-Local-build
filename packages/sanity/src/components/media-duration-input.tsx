import { formatDurationLabel } from "@nr/shared/media-duration";
import { Button, Flex, Stack, Text } from "@sanity/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { set, useClient, useFormValue } from "sanity";
import type { SanityClient, StringInputProps } from "sanity";

import { SANITY_API_VERSION } from "../lib/sanity-api-version";

type FileAssetValue = Readonly<{ asset?: { _ref?: string } }>;

type DetectionStatus = "idle" | "detecting" | "failed";

const readMediaMetadataDurationSeconds = (
  url: string,
): Promise<number | undefined> =>
  new Promise((resolve) => {
    const media = document.createElement("video");
    media.preload = "metadata";
    media.onloadedmetadata = () => {
      resolve(Number.isFinite(media.duration) ? media.duration : undefined);
    };
    media.onerror = () => resolve(undefined);
    media.src = url;
  });

const fetchHostedVideoDurationSeconds = async (
  url: string,
): Promise<number | undefined> => {
  try {
    const response = await fetch(
      `/api/video-duration?url=${encodeURIComponent(url)}`,
    );
    if (!response.ok) {
      return undefined;
    }
    const data = (await response.json()) as { seconds?: unknown };
    return typeof data.seconds === "number" ? data.seconds : undefined;
  } catch {
    return undefined;
  }
};

const resolveFileAssetUrl = async (
  client: SanityClient,
  assetRef: string,
): Promise<string | undefined> => {
  const url = await client.fetch<string | null>(`*[_id == $id][0].url`, {
    id: assetRef,
  });
  return url ?? undefined;
};

const resolveDurationSeconds = async (
  client: SanityClient,
  fileAssetRef: string | undefined,
  hostedUrl: string | undefined,
): Promise<number | undefined> => {
  if (fileAssetRef) {
    const assetUrl = await resolveFileAssetUrl(client, fileAssetRef);
    if (assetUrl) {
      return readMediaMetadataDurationSeconds(assetUrl);
    }
  }
  if (hostedUrl) {
    return fetchHostedVideoDurationSeconds(hostedUrl);
  }
  return undefined;
};

// Duration is detectable from the media itself: uploaded audio is probed via
// the browser's metadata loader; hosted video URLs resolve through the
// web app's /api/video-duration route. Editors can always type over the value.
export function MediaDurationInput(props: StringInputProps) {
  const { onChange, value } = props;
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const featuredVideoUrl = useFormValue(["featuredVideo", "url"]);
  const featuredVideoFile = useFormValue(["featuredVideo", "file"]);
  const audioFile = useFormValue(["audioFile"]);

  const audioAssetRef = (audioFile as FileAssetValue | undefined)?.asset?._ref;
  const videoFileAssetRef = (featuredVideoFile as FileAssetValue | undefined)
    ?.asset?._ref;
  const fileAssetRef = audioAssetRef ?? videoFileAssetRef;
  const hostedUrl = [featuredVideoUrl].find(
    (candidate): candidate is string =>
      typeof candidate === "string" && candidate.trim().length > 0,
  );
  const sourceKey = fileAssetRef ?? hostedUrl;

  const [status, setStatus] = useState<DetectionStatus>("idle");
  const lastAttemptedSourceRef = useRef<string | undefined>(undefined);

  const detect = useCallback(async () => {
    if (!sourceKey) {
      return;
    }
    lastAttemptedSourceRef.current = sourceKey;
    setStatus("detecting");

    const seconds = await resolveDurationSeconds(
      client,
      fileAssetRef,
      hostedUrl,
    );
    const label = seconds == null ? undefined : formatDurationLabel(seconds);
    if (!label) {
      setStatus("failed");
      return;
    }

    setStatus("idle");
    onChange(set(label));
  }, [fileAssetRef, client, hostedUrl, onChange, sourceKey]);

  useEffect(() => {
    const shouldAutoDetect =
      !value && sourceKey && lastAttemptedSourceRef.current !== sourceKey;
    if (shouldAutoDetect) {
      void detect();
    }
  }, [detect, sourceKey, value]);

  return (
    <Stack space={2}>
      {props.renderDefault(props)}
      <Flex align="center" gap={2}>
        <Button
          disabled={!sourceKey || status === "detecting"}
          fontSize={1}
          mode="ghost"
          padding={2}
          text={status === "detecting" ? "Detecting…" : "Detect from media"}
          onClick={() => void detect()}
        />
        {status === "failed" ? (
          <Text muted size={1}>
            Could not detect the duration — enter it manually.
          </Text>
        ) : null}
      </Flex>
    </Stack>
  );
}
