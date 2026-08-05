import type {
  StandardCardPackageFeaturedArticle,
  StandardCardPackageSecondaryArticle,
} from "@/components/StandardCardPackage/standard-card-package-types";
import { singleBlockPortableText } from "@/lib/test/portable-text";

export const mockAuthors = [
  {
    _id: "author-1",
    href: "/author/first-last-name",
    name: "First Last Name",
  },
] as const;

export const mockCardTitles = [
  "A Short Headline",
  "Card Title Lorem Ipsum Dolor Sit Amet",
  "A Considerably Longer Headline That Runs Onto Several Lines Before It Ends",
  "Two Words",
] as const;

export const mockFeaturedTitle =
  "The Latest Outlook for Trump's Impact on the Judiciary";

export const mockFeaturedDek =
  "President Donald Trump's impact on the judiciary during his second term is developing much more slowly than it did in his first.";

export const mockHeroImage = {
  alt: "American flag draped against a blue sky",
  height: 400,
  src: "/featured-hero.png",
  width: 600,
};

export const mockCardImage = {
  alt: "Article thumbnail",
  height: 90,
  src: "/featured-hero.png",
  width: 160,
};

export const mockFeatured: StandardCardPackageFeaturedArticle = {
  authors: [...mockAuthors],
  dek: singleBlockPortableText(mockFeaturedDek),
  href: "/articles/trump-judiciary-outlook",
  image: mockHeroImage,
  title: mockFeaturedTitle,
};

export const createStandardCardPackageSecondaryArticle = (
  prefix: string,
  index: number,
): StandardCardPackageSecondaryArticle => ({
  authors: [...mockAuthors],
  id: `${prefix}-${index}`,
  image: mockCardImage,
  link: { href: `/articles/${prefix}-${index}` },
  title: mockCardTitles[index % mockCardTitles.length],
});

export const createStandardCardPackageSecondaryArticles = (
  prefix: string,
  count = 4,
): readonly StandardCardPackageSecondaryArticle[] =>
  Array.from({ length: count }, (_, index) =>
    createStandardCardPackageSecondaryArticle(prefix, index),
  );
