export type StudioUser = Readonly<{
  id: string;
  displayName?: string;
  email?: string;
}>;

export type StudioUserOption = Readonly<{
  value: string;
  label: string;
}>;

const labelForUser = ({ id, displayName, email }: StudioUser): string =>
  displayName ?? email ?? id;

export const toUserOptions = (
  users: readonly StudioUser[],
): StudioUserOption[] =>
  users
    .map((user) => ({ value: user.id, label: labelForUser(user) }))
    .toSorted((a, b) => a.label.localeCompare(b.label));
