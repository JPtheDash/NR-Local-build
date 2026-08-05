import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { SimplecastPodcastPlayerDisplay } from "./SimplecastPodcastPlayerDisplay";

const meta = {
  title: "Article Body/Simplecast Podcast Player",
  component: SimplecastPodcastPlayerDisplay,
} satisfies Meta<typeof SimplecastPodcastPlayerDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    simplecastEpisodeId: "abcd1234-ab12-ab12-ab12-abcdef123456",
    simplecastMp3Url: "https://media.simplecast.com/episode.mp3",
    title: "Podcast episode player",
    downloadLabel: "Download MP3",
    downloadErrorMessage: "Couldn't download the episode. Please try again.",
  },
};
