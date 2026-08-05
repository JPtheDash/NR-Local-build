import CreatableSelect from "react-select/creatable";
import type { CSSObjectWithLabel, GroupBase, StylesConfig } from "react-select";
import { useCallback, useEffect, useState } from "react";
import { set, unset, useClient, useCurrentUser } from "sanity";
import type { ArrayOfObjectsInputProps, CurrentUser } from "sanity";

import {
  fetchSharedTagPool,
  SHARED_TAG_POOL_PARAMS,
  SHARED_TAG_POOL_QUERY,
} from "../lib/shared-tag-pool";
import type { TagOption } from "../lib/shared-tag-pool";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";
import { STUDIO_ROLES } from "../lib/studio-roles";
import { slugify } from "../lib/urls/slugify";

const LISTEN_OPTIONS = {
  includeResult: false,
  visibility: "query" as const,
};

const withInputFg = (base: CSSObjectWithLabel) => ({
  ...base,
  color: "var(--input-fg-color)",
});

const selectStyles: StylesConfig<TagOption, true, GroupBase<TagOption>> = {
  control: (base: CSSObjectWithLabel) => ({
    ...base,
    backgroundColor: "var(--card-bg-color)",
    borderColor: "var(--card-border-color)",
    transition: "none",
    boxShadow: "none",
    "&:hover": {
      borderColor: "var(--card-border-color)",
    },
  }),
  input: withInputFg,
  menu: (base: CSSObjectWithLabel) => ({
    ...base,
    backgroundColor: "var(--card-bg-color)",
    border: "1px solid var(--card-border-color)",
    zIndex: 15,
  }),
  option: (base: CSSObjectWithLabel, state) => ({
    ...base,
    backgroundColor: state.isFocused
      ? "var(--card-border-color)"
      : "var(--card-bg-color)",
    color: "var(--input-fg-color)",
  }),
  indicatorSeparator: (base: CSSObjectWithLabel) => ({
    ...base,
    backgroundColor: "var(--card-border-color)",
  }),
  dropdownIndicator: withInputFg,
  clearIndicator: withInputFg,
  placeholder: withInputFg,
  singleValue: withInputFg,
  multiValue: (base: CSSObjectWithLabel) => ({
    ...base,
    backgroundColor: "var(--card-border-color)",
  }),
  multiValueLabel: (base: CSSObjectWithLabel) => ({
    ...base,
    color: "var(--card-fg-color)",
  }),
  multiValueRemove: (base: CSSObjectWithLabel) => ({
    ...base,
    color: "var(--card-fg-color)",
    "&:hover": {
      backgroundColor: "var(--card-border-color)",
      color: "#de350b",
    },
  }),
};

const normalizeTagOption = (tag: {
  label?: string;
  value?: string;
}): TagOption => ({
  label: tag.label ?? "",
  value: tag.value ?? "",
});

const ROLES_ALLOWED_TO_CREATE_TAGS: Set<string> = new Set([
  STUDIO_ROLES.producer,
  STUDIO_ROLES.administrator,
]);

const canCreateNewTags = (currentUser: CurrentUser | null): boolean =>
  (currentUser?.roles ?? []).some((role) =>
    ROLES_ALLOWED_TO_CREATE_TAGS.has(role.name),
  );

export function SharedTagsInput(props: Readonly<ArrayOfObjectsInputProps>) {
  const { value, onChange, readOnly } = props;
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const currentUser = useCurrentUser();
  const canCreateTags = canCreateNewTags(currentUser);
  const [options, setOptions] = useState<readonly TagOption[]>([]);

  useEffect(() => {
    const load = async () => {
      setOptions(await fetchSharedTagPool(client));
    };

    void load();

    const subscription = client
      .listen(SHARED_TAG_POOL_QUERY, SHARED_TAG_POOL_PARAMS, LISTEN_OPTIONS)
      .subscribe(() => {
        void load();
      });

    return () => subscription.unsubscribe();
  }, [client]);

  const selected = (
    (value ?? []) as readonly { label?: string; value?: string }[]
  ).map(normalizeTagOption);

  const handleChange = useCallback(
    (next: readonly TagOption[] | null) => {
      const tags = next ?? [];
      if (tags.length === 0) {
        onChange(unset());
        return;
      }

      onChange(
        set(
          tags.map((tag) => ({
            _type: "tag",
            _key: tag.value,
            label: tag.label,
            value: tag.value,
          })),
        ),
      );
    },
    [onChange],
  );

  return (
    <CreatableSelect
      isMulti
      options={options}
      value={selected}
      onChange={(next) => handleChange(next)}
      isValidNewOption={() => canCreateTags}
      onCreateOption={(inputValue) => {
        if (!canCreateTags) {
          return;
        }

        const trimmed = inputValue.trim();
        const slug = slugify(trimmed);
        if (!trimmed || !slug) {
          return;
        }

        handleChange([...selected, { label: trimmed, value: slug }]);
      }}
      isDisabled={readOnly}
      styles={selectStyles}
    />
  );
}
