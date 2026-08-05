import {
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  Select,
  Stack,
  Text,
  useToast,
} from "@sanity/ui";
import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import type { SanityDocument } from "sanity";
import { useDocumentOperation } from "sanity";

import { EXAMPLE_THEMES } from "../../lib/apple-news/example-themes";
import {
  parseImportedTheme,
  serializeThemeForExport,
  validateThemeValues,
} from "../../lib/apple-news/theme";
import type { AppleNewsThemeValues } from "../../lib/apple-news/theme-types";
import { slugify } from "../../lib/urls/slugify";
import {
  buildThemeValuesFromDocument,
  readThemeName,
} from "./theme-document-values";

const DRAFT_PREFIX = "drafts.";
const MAX_IMPORT_FILE_BYTES = 1024 * 1024;

const baseId = (id: string) =>
  id.startsWith(DRAFT_PREFIX) ? id.slice(DRAFT_PREFIX.length) : id;

const slugifyThemeName = (value: string) => {
  const slug = slugify(value);
  return slug === "" ? "theme" : slug;
};

const downloadJson = (filename: string, payload: Record<string, unknown>) => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

const hasInvalidJsonTemplates = (
  displayed: Partial<SanityDocument>,
): boolean => {
  const raw = displayed.json_templates;
  if (typeof raw !== "string" || raw.trim() === "") {
    return false;
  }
  try {
    JSON.parse(raw);
    return false;
  } catch {
    return true;
  }
};

type PendingTheme = {
  name: string;
  values: Partial<AppleNewsThemeValues>;
  sourceLabel: string;
};

const buildPatchSet = (pending: PendingTheme): Record<string, unknown> => {
  const set: Record<string, unknown> = { name: pending.name };
  for (const [key, value] of Object.entries(pending.values)) {
    set[key] =
      key === "json_templates" ? JSON.stringify(value, null, 2) : value;
  }
  return set;
};

type AppleNewsThemeToolsProps = Readonly<{
  document: {
    displayed: Partial<SanityDocument>;
  };
  documentId: string;
}>;

export const AppleNewsThemeTools = ({
  document,
  documentId,
}: AppleNewsThemeToolsProps) => {
  const toast = useToast();
  const { patch } = useDocumentOperation(baseId(documentId), "appleNewsTheme");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [pending, setPending] = useState<PendingTheme | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [selectedExample, setSelectedExample] = useState("");

  const { displayed } = document;
  const themeName = readThemeName(displayed);

  const validationErrors = useMemo(() => {
    const errors = validateThemeValues(buildThemeValuesFromDocument(displayed));
    return hasInvalidJsonTemplates(displayed)
      ? [...errors, "json_templates: must be valid JSON"]
      : errors;
  }, [displayed]);

  const handleExport = useCallback(() => {
    const name = themeName === "" ? "Untitled Theme" : themeName;
    const exported = serializeThemeForExport(
      name,
      buildThemeValuesFromDocument(displayed),
    );
    downloadJson(`apple-news-theme-${slugifyThemeName(name)}.json`, exported);
  }, [displayed, themeName]);

  const handleImportFile = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (!file) {
        return;
      }
      if (file.size > MAX_IMPORT_FILE_BYTES) {
        setImportError("Theme file is too large (max 1MB).");
        return;
      }
      const text = await file.text();
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        setImportError("File is not valid JSON.");
        return;
      }
      const parsed = parseImportedTheme(json);
      if ("error" in parsed) {
        setImportError(parsed.error);
        return;
      }
      setImportError(null);
      setPending({
        name: parsed.name,
        values: parsed.values,
        sourceLabel: `the imported theme "${parsed.name}"`,
      });
    },
    [],
  );

  const handleExampleChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const name = event.currentTarget.value;
      setSelectedExample(name);
      const example = EXAMPLE_THEMES.find((theme) => theme.name === name);
      if (example) {
        setPending({
          name: example.name,
          values: example.values,
          sourceLabel: `the "${example.name}" example theme`,
        });
      }
    },
    [],
  );

  const closePending = useCallback(() => {
    setPending(null);
    setSelectedExample("");
  }, []);

  const applyPending = useCallback(() => {
    if (!pending) {
      return;
    }
    patch.execute([{ set: buildPatchSet(pending) }]);
    toast.push({
      status: "success",
      title: `Applied ${pending.sourceLabel}.`,
      description: "Review the changes, then publish the theme.",
    });
    closePending();
  }, [closePending, patch, pending, toast]);

  return (
    <Box padding={4}>
      <Stack space={4}>
        <Card padding={4} radius={2} shadow={1}>
          <Stack space={4}>
            <Text weight="semibold">Export</Text>
            <Text size={1} muted>
              Download this theme as a JSON file compatible with the WordPress
              Publish to Apple News plugin.
            </Text>
            <Flex>
              <Button
                mode="ghost"
                fontSize={1}
                padding={3}
                text="Export theme"
                onClick={handleExport}
              />
            </Flex>
          </Stack>
        </Card>
        <Card padding={4} radius={2} shadow={1}>
          <Stack space={4}>
            <Text weight="semibold">Import</Text>
            <Text size={1} muted>
              Import a theme JSON file. Applying it overwrites every theme
              setting on this document.
            </Text>
            <Flex>
              <Button
                mode="ghost"
                fontSize={1}
                padding={3}
                text="Choose file…"
                onClick={() => fileInputRef.current?.click()}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: "none" }}
                onChange={(event) => void handleImportFile(event)}
              />
            </Flex>
            {importError ? (
              <Card padding={3} radius={2} tone="critical">
                <Text size={1}>{importError}</Text>
              </Card>
            ) : null}
          </Stack>
        </Card>
        <Card padding={4} radius={2} shadow={1}>
          <Stack space={4}>
            <Text weight="semibold">Load example theme</Text>
            <Text size={1} muted>
              Start from one of the bundled example themes. Applying it
              overwrites every theme setting on this document.
            </Text>
            <Select value={selectedExample} onChange={handleExampleChange}>
              <option value="">Select an example theme…</option>
              {EXAMPLE_THEMES.map((theme) => (
                <option key={theme.name} value={theme.name}>
                  {theme.name}
                </option>
              ))}
            </Select>
          </Stack>
        </Card>
        <Card padding={4} radius={2} shadow={1}>
          <Stack space={4}>
            <Text weight="semibold">Validation</Text>
            {validationErrors.length === 0 ? (
              <Card padding={3} radius={2} tone="positive">
                <Text size={1}>All theme values are valid.</Text>
              </Card>
            ) : (
              <Card padding={3} radius={2} tone="critical">
                <Stack space={2}>
                  {validationErrors.map((error) => (
                    <Text key={error} size={1}>
                      • {error}
                    </Text>
                  ))}
                </Stack>
              </Card>
            )}
          </Stack>
        </Card>
      </Stack>
      {pending ? (
        <Dialog
          id="apple-news-theme-apply-dialog"
          header="Overwrite theme settings"
          width={1}
          onClose={closePending}
          footer={
            <Flex justify="flex-end" gap={2} padding={3}>
              <Button mode="bleed" text="Cancel" onClick={closePending} />
              <Button tone="critical" text="Overwrite" onClick={applyPending} />
            </Flex>
          }
        >
          <Box padding={4}>
            <Text size={1}>
              Applying {pending.sourceLabel} overwrites the name and every theme
              setting on this document. This cannot be undone from this view.
            </Text>
          </Box>
        </Dialog>
      ) : null}
    </Box>
  );
};
