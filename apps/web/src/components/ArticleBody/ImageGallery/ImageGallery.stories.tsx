import type { Decorator, Meta, StoryObj } from "@storybook/nextjs-vite";

import { ImageGallery } from "./ImageGallery";

const galleryImage = (seed: number) => ({
  alt: `Soldiers take part in training exercises, image ${seed}`,
  sizes: "(min-width: 90rem) 60vw, 100vw",
  src: `https://placeholdit.com/800x450/dddddd/999999?text=Image+${seed}`,
  width: 800,
  height: 450,
});

const imagesWithCaptions = [
  {
    image: galleryImage(1),
    byline: "Fabian Bimmer/Pool via Reuters",
    caption:
      "Soldiers take part in NATO Steadfast Dart 26 exercises in Putlos, Germany, February 18, 2026.",
  },
  {
    image: galleryImage(2),
    byline: "Fabian Bimmer/Pool via Reuters",
    caption: "A soldier scans the treeline during a patrol exercise.",
  },
  {
    image: galleryImage(3),
    byline: "Marko Djurica/Reuters",
    caption: "Armored vehicles move through a snow-covered training ground.",
  },
];

const imagesWithoutCaptions = [
  { image: galleryImage(1), byline: "Fabian Bimmer/Pool via Reuters" },
  { image: galleryImage(2), byline: "Marko Djurica/Reuters" },
];

// Simulates the 6-of-12 article body slot the gallery renders inside.
const articleBodySlot: Decorator = (Story) => (
  <div className="grid-standard py-8">
    <div className="col-span-4 md:col-span-6 md:col-start-4">
      <Story />
    </div>
  </div>
);

const desktopViewport = { viewport: { isRotated: false, value: "desktop" } };
const mobileViewport = { viewport: { isRotated: false, value: "mobile" } };

const meta = {
  title: "Article Body/Image Gallery",
  component: ImageGallery,
  decorators: [articleBodySlot],
} satisfies Meta<typeof ImageGallery>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {
  args: {
    images: imagesWithCaptions,
    layout: "standard",
    title: "NATO Steadfast Dart 26 Exercises",
  },
  globals: desktopViewport,
};

export const Immersive: Story = {
  args: {
    images: imagesWithCaptions,
    layout: "immersive",
    title: "NATO Steadfast Dart 26 Exercises",
  },
  globals: desktopViewport,
};

export const Mobile: Story = {
  args: {
    images: imagesWithCaptions,
    layout: "immersive",
    title: "NATO Steadfast Dart 26 Exercises",
  },
  globals: mobileViewport,
};

export const WithoutCaptions: Story = {
  args: {
    images: imagesWithoutCaptions,
    layout: "standard",
    title: "NATO Steadfast Dart 26 Exercises",
  },
  globals: desktopViewport,
};
