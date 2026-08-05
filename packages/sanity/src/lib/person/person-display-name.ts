export type PersonNameParts = {
  displayNameByline?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
};

export const personDisplayName = (person: PersonNameParts): string => {
  if (person.displayNameByline) {
    return person.displayNameByline;
  }

  return [person.firstName, person.middleName, person.lastName]
    .filter(Boolean)
    .join(" ");
};
