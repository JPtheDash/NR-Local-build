import { Select } from "@sanity/ui";
import { defineQuery } from "groq";
import { useCallback, useEffect, useMemo, useState } from "react";
import { set, unset, useClient, type StringInputProps } from "sanity";

import type { REPORT_COLUMN_KEYS_QUERY_RESULT } from "../../sanity.types";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";

export const REPORT_COLUMN_KEYS_QUERY = defineQuery(
  `*[_type == "authorReport" && !(_id in path("drafts.**"))].columns[]{ key, title }`,
);

type ReportColumnOption = NonNullable<REPORT_COLUMN_KEYS_QUERY_RESULT[number]>;

const toOptions = (
  columns: ReportColumnOption[],
  currentValue: string | undefined,
): { value: string; label: string }[] => {
  const byKey = new Map<string, string>();
  for (const column of columns) {
    if (column.key && !byKey.has(column.key)) {
      byKey.set(column.key, column.title ?? column.key);
    }
  }
  if (currentValue && !byKey.has(currentValue)) {
    byKey.set(currentValue, currentValue);
  }
  return [...byKey.entries()]
    .map(([value, title]) => ({ value, label: `${title} (${value})` }))
    .sort((a, b) => a.label.localeCompare(b.label));
};

export function ReportColumnKeyInput(props: Readonly<StringInputProps>) {
  const { value, onChange, elementProps } = props;
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const [columns, setColumns] = useState<ReportColumnOption[]>([]);

  useEffect(() => {
    let cancelled = false;

    client
      .fetch<REPORT_COLUMN_KEYS_QUERY_RESULT>(REPORT_COLUMN_KEYS_QUERY)
      .then((result) => {
        if (!cancelled) {
          setColumns(
            (result ?? []).filter(
              (column): column is ReportColumnOption => column !== null,
            ),
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setColumns([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [client]);

  const options = useMemo(() => toOptions(columns, value), [columns, value]);

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const nextValue = event.currentTarget.value;
      onChange(nextValue ? set(nextValue) : unset());
    },
    [onChange],
  );

  return (
    <Select {...elementProps} value={value ?? ""} onChange={handleChange}>
      <option value="">Select a report section…</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
