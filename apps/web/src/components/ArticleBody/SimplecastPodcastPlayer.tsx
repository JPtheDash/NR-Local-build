import { getT } from "next-i18next/server";

import { SimplecastPodcastPlayerDisplay } from "./SimplecastPodcastPlayerDisplay";

type SimplecastPodcastPlayerProps = Readonly<{
  simplecastEpisodeId: string;
  simplecastMp3Url: string;
}>;

export const SimplecastPodcastPlayer = async ({
  simplecastEpisodeId,
  simplecastMp3Url,
}: SimplecastPodcastPlayerProps) => {
  const { t } = await getT("article-embeds", { lng: "en" });

  return (
    <SimplecastPodcastPlayerDisplay
      simplecastEpisodeId={simplecastEpisodeId}
      simplecastMp3Url={simplecastMp3Url}
      title={t("simplecastPlayerTitle")}
      downloadLabel={t("downloadMp3")}
      downloadErrorMessage={t("downloadMp3Error")}
    />
  );
};
