import { Select } from "@sanity/ui";
import { useCallback, useEffect, useState } from "react";
import { set, unset, useClient, useCurrentUser } from "sanity";
import type { ObjectInputProps } from "sanity";

import { fetchAssignableUsers } from "../lib/person/assignable-users";
import type { AssignableUser } from "../lib/person/assignable-users";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";

type AssignedTo = {
  user?: string;
  assignedBy?: string;
};

export function AssignedToInput(props: Readonly<ObjectInputProps>) {
  const { value, onChange, elementProps } = props;
  const assignment = value as AssignedTo | undefined;
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const currentUser = useCurrentUser();
  const [users, setUsers] = useState<AssignableUser[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAssignableUsers(client)
      .then((result) => {
        if (active) {
          setUsers(result);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) {
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, [client]);

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const nextUser = event.currentTarget.value;
      if (!nextUser) {
        onChange(unset());
        return;
      }
      // `user` holds the assignee's linked Studio account id. Stamp the acting
      // user alongside it so the notification webhook can skip self-assignments
      // without a server-side audit trail.
      onChange(
        set({
          user: nextUser,
          ...(currentUser?.id ? { assignedBy: currentUser.id } : {}),
        }),
      );
    },
    [onChange, currentUser],
  );

  return (
    <Select
      {...elementProps}
      value={assignment?.user ?? ""}
      onChange={handleChange}
      disabled={!loaded}
    >
      <option value="">{loaded ? "Unassigned" : "Loading authors…"}</option>
      {users.map((user) => (
        <option key={user.sanityUserId} value={user.sanityUserId}>
          {user.name}
        </option>
      ))}
    </Select>
  );
}
