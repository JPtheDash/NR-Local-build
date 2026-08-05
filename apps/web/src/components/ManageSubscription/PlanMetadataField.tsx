import { cn } from "@/lib/cn";

type PlanMetadataFieldProps = Readonly<{
  label: string;
  value: string;
  className?: string;
}>;

export const PlanMetadataField = ({
  label,
  value,
  className,
}: PlanMetadataFieldProps) => (
  <div className={cn("flex flex-col gap-1", className)}>
    <p className="body-sm-medium">{label}</p>
    <p className="body-sm-regular">{value}</p>
  </div>
);

PlanMetadataField.displayName = "PlanMetadataField";
