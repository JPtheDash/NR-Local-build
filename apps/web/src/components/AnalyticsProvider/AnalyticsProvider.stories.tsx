import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { useTracking } from "@/components/AnalyticsProvider/tracking-context";

function TrackDemo() {
  const track = useTracking();
  return (
    <button
      type="button"
      className="rounded-sm bg-black px-4 py-2 text-white"
      onClick={() =>
        track({
          type: "article_viewed",
          properties: { articleId: "demo-article" },
        })
      }
    >
      Track article view
    </button>
  );
}

const meta = {
  title: "Analytics/AnalyticsProvider",
  component: AnalyticsProvider,
  parameters: {
    docs: {
      description: {
        component:
          "Client-side event layer. Resolves identity from Clerk and the first-party anonymous-id cookie, holds the consent gate in context, and exposes useTracking(); components call one typed track(event) and the dispatcher routes it to the configured lanes. Lanes only fire when their env keys are set, so this demo button is a no-op in Storybook.",
      },
    },
  },
  args: {
    // Overridden by each story's render; present only to satisfy the required prop.
    children: null,
  },
} satisfies Meta<typeof AnalyticsProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <AnalyticsProvider>
      <TrackDemo />
    </AnalyticsProvider>
  ),
};
