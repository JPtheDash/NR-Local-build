import { describe, expect, it } from "vitest";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { RecommendedEntityList } from "@/components/RecommendedFollows/RecommendedEntityList";
import { RecommendedTopicCards } from "@/components/RecommendedFollows/RecommendedTopicCards";
import type { FollowEntity } from "@/lib/follows/follow-entity";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import { fulfilledFollowState } from "@/lib/test/follow-state";
import { render, screen } from "@/lib/test/test-utils";

const topics: FollowEntity[] = [
  {
    targetType: "topic",
    targetId: "topic-politics",
    title: "Politics & Government",
    subtitle: "Elections and Congress",
  },
  { targetType: "topic", targetId: "topic-economy", title: "Economy" },
];

describe("RecommendedTopicCards", () => {
  it("renders a card with title, subtitle, and a follow action per entity", async () => {
    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <RecommendedTopicCards heading="Recommended Topics" entities={topics} />
      </FollowsProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Recommended Topics" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Politics & Government")).toBeInTheDocument();
    expect(screen.getByText("Elections and Congress")).toBeInTheDocument();
    expect(
      await screen.findByRole("switch", {
        name: "Follow Politics & Government",
      }),
    ).toBeInTheDocument();
  });

  it("renders nothing without entities", () => {
    const { container } = render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <RecommendedTopicCards heading="Recommended Topics" entities={[]} />
      </FollowsProvider>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("links the Manage Feed shortcut to the given href", () => {
    render(
      <FollowsProvider statePromise={fulfilledFollowState(EMPTY_FOLLOW_STATE)}>
        <RecommendedTopicCards
          heading="Recommended Topics"
          entities={topics}
          manageFeedHref="/me/manage"
        />
      </FollowsProvider>,
    );

    expect(screen.getByRole("link", { name: "Manage Feed" })).toHaveAttribute(
      "href",
      "/me/manage",
    );
  });
});

describe("RecommendedEntityList", () => {
  it("renders rows with follow buttons reflecting followed state", async () => {
    render(
      <FollowsProvider
        statePromise={fulfilledFollowState({
          ...EMPTY_FOLLOW_STATE,
          authors: ["person-1"],
        })}
      >
        <RecommendedEntityList
          heading="Recommended Authors"
          entities={[
            {
              targetType: "author",
              targetId: "person-1",
              title: "Charles C. W. Cooke",
            },
            {
              targetType: "author",
              targetId: "person-2",
              title: "Jack Crowe",
            },
          ]}
        />
      </FollowsProvider>,
    );

    const followingButton = await screen.findByRole("switch", {
      name: "Unfollow Charles C. W. Cooke",
    });
    expect(followingButton).toHaveTextContent("Following");
    expect(
      await screen.findByRole("switch", { name: "Follow Jack Crowe" }),
    ).toHaveTextContent("Follow");
  });
});
