import { DownloadButton } from "@/components/DownloadButton/DownloadButton";

type SimplecastPodcastPlayerDisplayProps = Readonly<{
  simplecastEpisodeId: string;
  simplecastMp3Url: string;
  title: string;
  downloadLabel: string;
  downloadErrorMessage: string;
}>;

export const SimplecastPodcastPlayerDisplay = ({
  simplecastEpisodeId,
  simplecastMp3Url,
  title,
  downloadLabel,
  downloadErrorMessage,
}: SimplecastPodcastPlayerDisplayProps) => (
  <div>
    <iframe
      loading="lazy"
      src={`https://player.simplecast.com/${simplecastEpisodeId}?dark=false`}
      title={title}
      width="100%"
      height="200px"
      // eslint-disable-next-line @eslint-react/dom-no-unsafe-iframe-sandbox -- Simplecast's player needs its own scripts and same-origin access to render
      sandbox="allow-scripts allow-same-origin allow-presentation"
      className="border-0"
    />
    <DownloadButton
      href={simplecastMp3Url}
      label={downloadLabel}
      errorMessage={downloadErrorMessage}
      variant="tertiary"
      className="mt-4"
    />
  </div>
);
