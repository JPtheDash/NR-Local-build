"use client";

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import { PortableText } from "@portabletext/react";
import type { PortableTextComponents } from "@portabletext/react";
import { useT } from "next-i18next/client";

import type { AuthorBioValue } from "@/components/AuthorHeader/author-header-types";
import { Button } from "@/components/Button/Button";
import { MinusIcon } from "@/components/icons/minus";
import {
  richTextBlockComponents,
  richTextComponents,
} from "@/components/RichText/rich-text-components";
import { cn } from "@/lib/cn";

const bioComponents: PortableTextComponents = {
  ...richTextComponents,
  block: {
    ...richTextBlockComponents,
    normal: ({ children }) => (
      <p className="body-lg-regular mb-6 last:mb-0">{children}</p>
    ),
  },
};

type AuthorHeaderBioProps = Readonly<{
  shortBio: AuthorBioValue;
  bio?: AuthorBioValue;
}>;

export const AuthorHeaderBio = ({ shortBio, bio }: AuthorHeaderBioProps) => {
  const { t } = useT("author-header");

  if (bio == null || bio.length === 0) {
    return (
      <div className="body-lg-regular text-text-base-secondary m-0 w-full lg:max-w-187">
        <PortableText components={bioComponents} value={shortBio} />
      </div>
    );
  }

  return (
    <CollapsiblePrimitive.Root
      className={cn(
        "body-lg-regular text-text-base-secondary m-0 w-full lg:max-w-187",
        // Collapsed, the toggle continues the last line of the bio rather than
        // starting its own block.
        "[&[data-state=closed]_p:last-of-type]:inline",
      )}
    >
      <PortableText components={bioComponents} value={shortBio} />
      <CollapsiblePrimitive.Trigger
        className="ml-1 cursor-pointer underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer) data-[state=open]:hidden"
        data-testid="author-header-bio-expand"
      >
        {t("expandBio")}
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Content>
        <PortableText components={bioComponents} value={bio} />
        <CollapsiblePrimitive.Trigger asChild>
          <Button
            className="mt-6"
            data-testid="author-header-bio-collapse"
            rightIcon={<MinusIcon />}
            size="md"
            variant="tertiary"
          >
            {t("collapseBio")}
          </Button>
        </CollapsiblePrimitive.Trigger>
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  );
};

AuthorHeaderBio.displayName = "AuthorHeaderBio";
