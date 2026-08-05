// Studio role names as configured in Sanity Manage. These are matched against
// `useCurrentUser().roles[].name` to gate Studio UI by access level.
export const STUDIO_ROLES = {
  basicWriter: "basic-writer",
  editor: "editor",
  producer: "producer",
  administrator: "administrator",
  businessLeader: "business-leader",
} as const;

export type StudioRole = (typeof STUDIO_ROLES)[keyof typeof STUDIO_ROLES];

type RoleHolder = Readonly<{ roles?: readonly { name: string }[] }>;

export const userHasStudioRole = (
  user: RoleHolder | null | undefined,
  role: StudioRole,
): boolean => Boolean(user?.roles?.some((userRole) => userRole.name === role));
