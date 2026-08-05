import type { AuthorSocialQuote } from "@/components/AuthorSocialQuotesPackage/AuthorSocialQuotesPackage";

const quoteImage = {
  alt: "Article thumbnail",
  height: 80,
  src: "https://picsum.photos/seed/quote/160/160",
  width: 80,
};

const quoteAuthors = [
  {
    _id: "person-1",
    name: "Charles C. W. Cooke",
    href: "/author/charles-cooke",
  },
];

export const mockQuotes: AuthorSocialQuote[] = [
  {
    id: "quote-1",
    quote: "“A security win can look and feel like a loss”",
    quoteAuthor: "Andrew C. McCarthy",
    articleTitle: "The Case for Cautious Optimism",
    articleAuthors: quoteAuthors,
    image: quoteImage,
    link: { href: "/article/cautious-optimism" },
  },
  {
    id: "quote-2",
    quote: "“A casualty win can look and feel like a loss”",
    quoteAuthor: "Charles C. W. Cooke",
    articleTitle: "What the Debate Actually Settled",
    articleAuthors: quoteAuthors,
    image: quoteImage,
    link: { href: "/article/debate-settled" },
  },
  {
    id: "quote-3",
    quote: "“A scarcity win can look and feel like a loss”",
    quoteAuthor: "Charles C. W. Cooke",
    articleTitle: "On the Limits of Executive Power",
    articleAuthors: quoteAuthors,
    image: quoteImage,
    link: { href: "/article/executive-power" },
  },
  {
    id: "quote-4",
    quote: "“A curiosity win can look and feel like a loss”",
    quoteAuthor: "Charles C. W. Cooke",
    articleTitle: "The Judiciary in the Balance",
    articleAuthors: quoteAuthors,
    image: quoteImage,
    link: { href: "/article/judiciary-balance" },
  },
];
