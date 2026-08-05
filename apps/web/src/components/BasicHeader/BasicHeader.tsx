import { NationalReviewLogo } from "@/components/icons/national-review-logo";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

type BasicHeaderProps = {
  color?: "default" | "blue";
  subheading?: string;
};

export const BasicHeader = ({
  color = "default",
  subheading,
}: BasicHeaderProps) => {
  const isBlue = color === "blue";

  return (
    <header
      className={cn(
        isBlue && "bg-bg-base-information themedark text-text-base-primary",
      )}
    >
      <div className="grid-standard gap-6 py-6">
        <div className="col-span-12 flex justify-center">
          <NationalReviewLogo className="[&_path]:fill-bg-logo-default h-4.5 w-auto md:h-8.5" />
        </div>
        <div className="col-span-12 flex w-full flex-col gap-0.75">
          <Separator decorative />
          <Separator decorative />
        </div>
        {subheading && (
          <h1 className="heading-lg-regular lg:display-sm-regular col-span-12 text-center">
            {subheading}
          </h1>
        )}
      </div>
    </header>
  );
};
