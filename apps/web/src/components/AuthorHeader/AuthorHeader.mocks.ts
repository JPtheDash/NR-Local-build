import type {
  AuthorBioValue,
  AuthorSocialLink,
  AuthorSubNavSection,
} from "@/components/AuthorHeader/author-header-types";

const bioBlock = (key: string, text: string) => ({
  _type: "block",
  _key: key,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
});

export const mockShortBio: AuthorBioValue = [
  bioBlock(
    "short-bio",
    "Charles C. W. Cooke is a senior writer for National Review and the host of the Charles C. W. Cooke Podcast.",
  ),
];

export const mockFullBio: AuthorBioValue = [
  bioBlock(
    "full-bio-1",
    "He is a graduate of the University of Oxford, at which he studied modern history and politics.",
  ),
  bioBlock(
    "full-bio-2",
    "His work has focused especially on Anglo-American history, British liberty, free speech, the Second Amendment, and American exceptionalism.",
  ),
];

export const mockSocialLinks: AuthorSocialLink[] = [
  { platform: "facebook", url: "https://www.facebook.com/charlescwcooke" },
  { platform: "twitter", url: "https://x.com/charlescwcooke" },
  { platform: "instagram", url: "https://www.instagram.com/charlescwcooke" },
  { platform: "linkedin", url: "https://www.linkedin.com/in/charlescwcooke" },
];

export const mockSections: AuthorSubNavSection[] = [
  { id: "stories", label: "Articles" },
  { id: "media", label: "Podcasts" },
  { id: "media", label: "Videos" },
  { id: "social-feed", label: "Social Feed" },
];
