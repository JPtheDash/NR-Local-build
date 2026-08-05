import { Label } from "@/components/Label/Label";

export function ShippingFieldLabel({
  htmlFor,
  children,
}: Readonly<{ htmlFor: string; children: string }>) {
  return (
    <Label htmlFor={htmlFor} size="md" className="label-md-regular">
      {children}
    </Label>
  );
}

export function FieldError({
  id,
  message,
}: Readonly<{ id: string; message: string | undefined }>) {
  if (message == null) {
    return null;
  }
  return (
    <p
      id={id}
      role="alert"
      className="body-xs-regular text-text-base-destructive"
    >
      {message}
    </p>
  );
}
