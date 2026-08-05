import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import { NewsletterSubscribeCard } from "@/components/NewsletterSubscribeCard/NewsletterSubscribeCard";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";

type StoriesPackageNewsletterProps = Readonly<{
  newsletter: TopicNewsletterData;
}>;

/**
 * The rail's newsletter slot: a compact card on small screens, and on large
 * ones a subscribe form when the newsletter is one we can actually record a
 * sign-up against, otherwise a plain card.
 */
export const StoriesPackageNewsletter = ({
  newsletter,
}: StoriesPackageNewsletterProps) => (
  <>
    <NewsletterCard
      className="w-full lg:hidden"
      frequencyLabel={newsletter.frequencyLabel}
      image={newsletter.image}
      showSelectControl={false}
      size="sm"
      title={newsletter.title}
      variant="default"
    />
    {newsletter.newsletterId == null ? (
      <NewsletterCard
        className="hidden w-full lg:block"
        description={newsletter.description}
        frequencyLabel={newsletter.frequencyLabel}
        image={newsletter.image}
        selected
        showSelectControl={false}
        size="lg"
        title={newsletter.title}
        variant="email"
      />
    ) : (
      <NewsletterSubscribeCard
        className="hidden w-full lg:block"
        description={newsletter.description}
        frequencyLabel={newsletter.frequencyLabel}
        image={newsletter.image}
        newsletterId={newsletter.newsletterId}
        selected
        showSelectControl={false}
        size="lg"
        title={newsletter.title}
        variant="email"
      />
    )}
  </>
);

StoriesPackageNewsletter.displayName = "StoriesPackageNewsletter";
