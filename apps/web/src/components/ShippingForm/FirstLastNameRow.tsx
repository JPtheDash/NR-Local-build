import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";
import type { ShippingFormErrors } from "@/components/ShippingForm/ShippingForm.types";
import { Input } from "@/components/ui/input/input";
import { ShippingFieldLabel } from "@/components/ShippingForm/ShippingForm.shared";

type FirstLastNameField = "firstName" | "lastName";

type FirstLastNameRowProps = Readonly<{
  values: Pick<ShippingFormData, FirstLastNameField>;
  errors: Pick<ShippingFormErrors, FirstLastNameField>;
  ids: Record<string, string>;
  clearLabel: string;
  t: (key: string) => string;
  onUpdate: (field: FirstLastNameField, value: string) => void;
  onBlur: (field: FirstLastNameField) => void;
  onClear: (field: FirstLastNameField) => void;
}>;

export function FirstLastNameRow({
  values,
  errors,
  ids,
  clearLabel,
  t,
  onUpdate,
  onBlur,
  onClear,
}: FirstLastNameRowProps) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-1 flex-col gap-2">
        <ShippingFieldLabel htmlFor={ids.firstName}>
          {t("firstName")}
        </ShippingFieldLabel>
        <Input
          id={ids.firstName}
          type="text"
          autoComplete="given-name"
          placeholder={t("firstNamePlaceholder")}
          value={values.firstName}
          onChange={(e) => {
            onUpdate("firstName", e.target.value);
          }}
          onBlur={() => {
            onBlur("firstName");
          }}
          status={errors.firstName == null ? "default" : "error"}
          description={errors.firstName}
          appendIcon={null}
          clearLabel={clearLabel}
          onClear={() => {
            onClear("firstName");
          }}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <ShippingFieldLabel htmlFor={ids.lastName}>
          {t("lastName")}
        </ShippingFieldLabel>
        <Input
          id={ids.lastName}
          type="text"
          autoComplete="family-name"
          placeholder={t("lastNamePlaceholder")}
          value={values.lastName}
          onChange={(e) => {
            onUpdate("lastName", e.target.value);
          }}
          onBlur={() => {
            onBlur("lastName");
          }}
          status={errors.lastName == null ? "default" : "error"}
          description={errors.lastName}
          appendIcon={null}
          clearLabel={clearLabel}
          onClear={() => {
            onClear("lastName");
          }}
        />
      </div>
    </div>
  );
}
