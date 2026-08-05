import Link from "next/link";

import { Button } from "@/components/Button/Button";

export type NotFoundPageDisplayProps = Readonly<{
  heading: string;
  message: string;
  homeLabel: string;
}>;

export const NotFoundPageDisplay = ({
  heading,
  message,
  homeLabel,
}: NotFoundPageDisplayProps) => (
  <div className="grid-standard py-16 text-center">
    <h1 className="heading-lg-regular font-body-bold col-span-12 md:col-span-8 md:col-start-3">
      {heading}
    </h1>
    <p className="body-md-regular text-text-base-secondary col-span-12 md:col-span-8 md:col-start-3">
      {message}
    </p>
    <Button
      asChild
      className="col-span-12 justify-self-center"
      size="md"
      variant="primary"
    >
      <Link href="/">{homeLabel}</Link>
    </Button>
  </div>
);
