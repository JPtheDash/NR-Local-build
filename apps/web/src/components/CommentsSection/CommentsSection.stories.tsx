import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { CommentsSection } from "@/components/CommentsSection/CommentsSection";
import { CommentsAccountOverrideProvider } from "@/components/CommentsSection/use-comments-account";

const meta = {
  title: "Custom Components/Comments Section",
  component: CommentsSection,
  parameters: {
    docs: {
      description: {
        component:
          "Article comments powered by the Viafoura Conversations widget. Logged-out visitors see a gate instead of the widget; the widget itself only renders content on a Viafoura-provisioned domain. In development builds (local Storybook and `next dev`) the section renders a notice instead of loading Viafoura at all.",
      },
    },
  },
  args: {
    containerId: "storybook-comments-demo",
  },
} satisfies Meta<typeof CommentsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LoggedOut: Story = {
  decorators: [
    (Story) => (
      <CommentsAccountOverrideProvider
        value={{ isLoaded: true, isSignedIn: false }}
      >
        <Story />
      </CommentsAccountOverrideProvider>
    ),
  ],
};

export const LoggedIn: Story = {
  decorators: [
    (Story) => (
      <CommentsAccountOverrideProvider
        value={{ isLoaded: true, isSignedIn: true }}
      >
        <Story />
      </CommentsAccountOverrideProvider>
    ),
  ],
};
