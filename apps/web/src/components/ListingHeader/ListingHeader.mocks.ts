import type {
  ListingHeaderImage,
  ListingHeaderTopic,
} from "@/components/ListingHeader/listing-header-types";

export const mockL1Topic: ListingHeaderTopic = {
  id: "topic-politics",
  title: "Politics & Government",
  href: "/topic/politics-government",
  description:
    "Coverage of Washington, the states, and the people shaping American public life.",
};

export const mockSubTopics: ListingHeaderTopic[] = [
  {
    id: "topic-white-house",
    title: "White House",
    href: "/topic/politics-government/white-house",
    description: "The administration, its appointments, and its agenda.",
  },
  {
    id: "topic-congress",
    title: "Congress",
    href: "/topic/politics-government/congress",
    description:
      "Floor votes, committee fights, and the appropriations calendar.",
  },
  {
    id: "topic-state-local",
    title: "State & Local",
    href: "/topic/politics-government/state-local",
  },
  {
    id: "topic-parties",
    title: "Political Parties & Ideology",
    href: "/topic/politics-government/parties-ideology",
  },
  {
    id: "topic-investigations",
    title: "Investigations & Oversight",
    href: "/topic/politics-government/investigations-oversight",
  },
];

// Dimensions are the asset's own; a mismatch here distorts the wordmark.
export const mockSeriesLogo: ListingHeaderImage = {
  alt: "Capital Matters",
  src: "/images/nr-plus-logo.svg",
  width: 300,
  height: 150,
};

export const mockMagazineCover: ListingHeaderImage = {
  alt: "National Review, June 2026: War of the Lawyers",
  src: "/images/donation-thumbnail.png",
  width: 300,
  height: 396,
  sizes: "(min-width: 1024px) 300px, 100vw",
};

export const mockDescription =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
