import { Select } from "@sanity/ui";
import { useCallback, useEffect, useMemo, useState } from "react";
import { set, unset, useClient } from "sanity";
import type { StringInputProps } from "sanity";

import { fetchProjectUsers } from "../lib/person/fetch-project-users";
import type { StudioUser } from "../lib/person/user-options";
import { toUserOptions } from "../lib/person/user-options";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";

export function SanityUserInput(props: Readonly<StringInputProps>) {
  const { value, onChange, elementProps } = props;
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const [projectUsers, setProjectUsers] = useState<StudioUser[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchProjectUsers(client)
      .then((users) => {
        if (!cancelled) {
          setProjectUsers(users);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProjectUsers([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [client]);

  const options = useMemo(() => toUserOptions(projectUsers), [projectUsers]);

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const nextValue = event.currentTarget.value;
      onChange(nextValue ? set(nextValue) : unset());
    },
    [onChange],
  );

  return (
    <Select
      {...elementProps}
      value={value ?? ""}
      onChange={handleChange}
      disabled={!loaded}
    >
      <option value="">
        {loaded ? "Not linked to a Studio account" : "Loading accounts…"}
      </option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
