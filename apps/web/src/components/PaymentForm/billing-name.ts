export type BillingName = Readonly<{
  firstName: string;
  lastName: string;
}>;

export function resolveBillingName(
  options: Readonly<{
    firstName: string | null;
    lastName: string | null;
    email: string;
  }>,
): BillingName {
  const firstName = options.firstName?.trim();
  const lastName = options.lastName?.trim();
  const email = options.email.trim();

  return {
    firstName: (firstName?.length ? firstName : email).slice(0, 50),
    lastName: (lastName?.length ? lastName : email).slice(0, 50),
  };
}
