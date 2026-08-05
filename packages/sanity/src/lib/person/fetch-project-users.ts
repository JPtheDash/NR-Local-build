import type { SanityClient } from "sanity";

import type { StudioUser } from "./user-options";

const MANAGEMENT_API_VERSION = "v2021-06-07";

type AclEntry = { projectUserId: string; isRobot: boolean };

const isAclEntry = (value: unknown): value is AclEntry =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { projectUserId?: unknown }).projectUserId === "string" &&
  typeof (value as { isRobot?: unknown }).isRobot === "boolean";

const isStudioUser = (value: unknown): value is StudioUser =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { id?: unknown }).id === "string";

async function requestProjectManagementApi(
  projectId: string,
  path: string,
): Promise<unknown> {
  const response = await fetch(
    `https://${projectId}.api.sanity.io/${MANAGEMENT_API_VERSION}${path}`,
    { credentials: "include", headers: { Accept: "application/json" } },
  );
  if (!response.ok) {
    throw new Error(
      `Sanity management API request failed with ${response.status}`,
    );
  }
  return response.json();
}

// The bare api.sanity.io management-API host only allows browser CORS from
// Sanity's own domains and localhost, so it's silently blocked from any
// deployed Studio. Its per-project mirror (this function's target) exposes
// the same endpoints but honors the project's own CORS-origin allowlist —
// and, since it's the same session-cookie auth, still requires the caller
// to actually be a signed-in Sanity project member.
export async function fetchProjectUsers(
  client: SanityClient,
): Promise<StudioUser[]> {
  const { projectId } = client.config();
  if (!projectId) {
    return [];
  }

  const acl = await requestProjectManagementApi(
    projectId,
    `/projects/${projectId}/acl`,
  );
  const nonRobotIds = Array.isArray(acl)
    ? acl
        .filter(isAclEntry)
        .filter((entry) => !entry.isRobot)
        .map((entry) => entry.projectUserId)
    : [];
  if (nonRobotIds.length === 0) {
    return [];
  }

  const users = await requestProjectManagementApi(
    projectId,
    `/projects/${projectId}/users/${nonRobotIds.join(",")}`,
  );
  return Array.isArray(users) ? users.filter(isStudioUser) : [];
}
