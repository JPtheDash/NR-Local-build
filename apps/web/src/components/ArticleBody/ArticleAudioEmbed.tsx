import { isStandardArticle } from "@nr/sanity/lib/article/article-type-guards";

import { CarbonatixAudioEmbed } from "@/components/ArticleBody/CarbonatixAudioEmbed";
import { SimplecastPodcastPlayer } from "@/components/ArticleBody/SimplecastPodcastPlayer";

type ArticleAudioEmbedProps = Readonly<{
  articleType: string | null | undefined;
  simplecastEpisodeId: string | null;
  simplecastMp3Url: string | null;
}>;

export const ArticleAudioEmbed = ({
  articleType,
  simplecastEpisodeId,
  simplecastMp3Url,
}: ArticleAudioEmbedProps) => {
  if (simplecastEpisodeId && simplecastMp3Url) {
    return (
      <SimplecastPodcastPlayer
        simplecastEpisodeId={simplecastEpisodeId}
        simplecastMp3Url={simplecastMp3Url}
      />
    );
  }

  if (!isStandardArticle({ articleType })) {
    return null;
  }

  return <CarbonatixAudioEmbed />;
};
