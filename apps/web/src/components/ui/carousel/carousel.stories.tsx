/* Storybook demos use plain img placeholders until carousel card content is defined. */
/* eslint-disable @next/next/no-img-element -- intentional placeholder media in stories */

import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  CarouselContent,
  CarouselControls,
  CarouselItem,
} from "@/components/ui/carousel/carousel-components";
import { Carousel } from "@/components/ui/carousel/carousel";
import type { CarouselNavSize } from "@/components/ui/carousel/carousel-nav-button-variants";

const carouselNavSizeOptions = [
  "sm",
  "md",
  "lg",
] as const satisfies readonly CarouselNavSize[];

type CarouselStoryProps = {
  label: string;
  size: CarouselNavSize;
  showSlides?: boolean;
};

const slideImages = [
  {
    alt: "Landscape photograph",
    src: "https://picsum.photos/seed/nr-carousel-1/960/540",
  },
  {
    alt: "City street photograph",
    src: "https://picsum.photos/seed/nr-carousel-2/960/540",
  },
  {
    alt: "Nature photograph",
    src: "https://picsum.photos/seed/nr-carousel-3/960/540",
  },
  {
    alt: "Architecture photograph",
    src: "https://picsum.photos/seed/nr-carousel-4/960/540",
  },
  {
    alt: "Coastal photograph",
    src: "https://picsum.photos/seed/nr-carousel-5/960/540",
  },
] as const;

const CarouselSlides = ({ hidden = false }: { hidden?: boolean }) => (
  <CarouselContent
    aria-hidden={hidden ? true : undefined}
    className={hidden ? "sr-only" : undefined}
  >
    {slideImages.map((image, index) => (
      <CarouselItem key={image.src} slideIndex={index}>
        <img
          alt={hidden ? "" : image.alt}
          className={hidden ? undefined : "aspect-video w-full object-cover"}
          src={image.src}
        />
      </CarouselItem>
    ))}
  </CarouselContent>
);

const CarouselStory = ({
  label,
  size,
  showSlides = true,
}: CarouselStoryProps) => (
  <Carousel label={label} className="max-w-3xl">
    <CarouselSlides hidden={!showSlides} />
    <CarouselControls size={size} />
  </Carousel>
);

const meta = {
  title: "Base Components/Carousel",
  component: CarouselStory,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Horizontal carousel with previous and next controls in sm, md, and lg sizes. Pass a descriptive label for the carousel region. Use the stories in the sidebar to preview each variant.",
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    size: {
      control: "select",
      options: [...carouselNavSizeOptions],
    },
    showSlides: { control: "boolean", table: { category: "Layout" } },
  },
  args: {
    label: "Featured images",
    size: "md",
    showSlides: true,
  },
} satisfies Meta<typeof CarouselStory>;

export default meta;

type Story = StoryObj<typeof meta>;

const carouselStoryRender = (args: CarouselStoryProps) => (
  <CarouselStory {...args} />
);

export const Default: Story = {
  render: carouselStoryRender,
};

export const ControlsOnly: Story = {
  name: "Controls only",
  args: {
    label: "Carousel controls",
    showSlides: false,
  },
  render: carouselStoryRender,
};

export const Sizes: Story = {
  render: ({ label }: CarouselStoryProps) => (
    <div className="flex max-w-3xl flex-col gap-8">
      {carouselNavSizeOptions.map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <p className="body-xs-regular-italic capitalize">{size}</p>
          <Carousel label={`${label} (${size})`}>
            <CarouselSlides hidden />
            <CarouselControls size={size} />
          </Carousel>
        </div>
      ))}
    </div>
  ),
  parameters: {
    controls: { exclude: ["size", "showSlides"] },
  },
};
