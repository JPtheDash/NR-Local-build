import { Box, Button, Dialog, Flex, Stack, Text } from "@sanity/ui";
import { useMemo, useState } from "react";

const toDatetimeLocalValue = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

type PublishDateDialogProps = Readonly<{
  title: string;
  busy: boolean;
  onConfirm: (scheduledPublishAt: string) => void;
  onCancel: () => void;
}>;

// Collects the required Publish Date before an article enters Scheduled. The
// other required fields are completed later, in Ready for Final Production.
export const PublishDateDialog = ({
  title,
  busy,
  onConfirm,
  onCancel,
}: PublishDateDialogProps) => {
  const [value, setValue] = useState("");
  const minValue = useMemo(
    () => toDatetimeLocalValue(new Date(Date.now() + 60_000)),
    [],
  );
  const timeValid = value !== "" && new Date(value).getTime() > Date.now();
  const canConfirm = timeValid && !busy;
  return (
    <Dialog
      id="workflow-publish-date-dialog"
      header={`Publish date for "${title}"`}
      width={1}
      onClose={busy ? undefined : onCancel}
      footer={
        <Flex justify="flex-end" gap={2} padding={3}>
          <Button
            mode="bleed"
            text="Cancel"
            disabled={busy}
            onClick={onCancel}
          />
          <Button
            tone="primary"
            text={busy ? "Saving…" : "Set & move to Scheduled"}
            disabled={!canConfirm}
            onClick={() => onConfirm(new Date(value).toISOString())}
          />
        </Flex>
      }
    >
      <Box padding={4}>
        <Stack space={3}>
          <Text size={1} muted>
            Scheduled articles need a planned publish date. Set one to move this
            article to Scheduled — the remaining fields can be completed later
            in Ready for Final Production.
          </Text>
          <input
            type="datetime-local"
            aria-label="Publish date and time"
            value={value}
            min={minValue}
            disabled={busy}
            onChange={(event) => setValue(event.currentTarget.value)}
            style={{ padding: 8, fontSize: 14 }}
          />
        </Stack>
      </Box>
    </Dialog>
  );
};
