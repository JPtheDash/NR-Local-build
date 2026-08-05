"use client";

import { useT } from "next-i18next/client";
import { startTransition, useState } from "react";
import type { ReactNode, SubmitEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/Button/Button";
import { MailIcon } from "@/components/icons/mail";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog/dialog";
import { Input } from "@/components/ui/input/input";

type GiftArticleDialogProps = Readonly<{
  articleId: string;
  articlePath: string;
  title: string;
  children?: ReactNode;
}>;

type GiftStatus = "idle" | "submitting" | "success" | "error";

const isValidEmail = (email: string) => {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  const domain = atIndex === -1 ? "" : trimmed.slice(atIndex + 1);

  return (
    atIndex > 0 &&
    !trimmed.includes(" ") &&
    domain.includes(".") &&
    !domain.startsWith(".") &&
    !domain.endsWith(".")
  );
};

const giftArticleSuccessSchema = z.object({
  recipientEmail: z.string(),
});

const giftArticleErrorSchema = z.object({
  error: z.object({ message: z.string() }).optional(),
  message: z.string().optional(),
});

async function parseGiftErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  const parsed = giftArticleErrorSchema.safeParse(body);

  if (!parsed.success) {
    return fallback;
  }

  return parsed.data.error?.message ?? parsed.data.message ?? fallback;
}

export const GiftArticleDialog = ({
  articleId,
  articlePath,
  title,
  children,
}: GiftArticleDialogProps) => {
  const { t } = useT("article-toolbar");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<GiftStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recipientEmail, setRecipientEmail] = useState("");

  const isSubmitting = status === "submitting";
  const canSubmit = !isSubmitting && isValidEmail(email);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setEmail("");
      setStatus("idle");
      setErrorMessage(null);
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setStatus("submitting");
    setErrorMessage(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/gifts/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, articleId, articlePath, title }),
        });

        if (!response.ok) {
          setErrorMessage(
            await parseGiftErrorMessage(response, t("giftDialog.genericError")),
          );
          setStatus("error");
          return;
        }

        const data: unknown = await response.json();
        const parsed = giftArticleSuccessSchema.safeParse(data);
        setRecipientEmail(parsed.success ? parsed.data.recipientEmail : email);
        setStatus("success");
      } catch {
        setErrorMessage(t("giftDialog.genericError"));
        setStatus("error");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {children != null && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent>
        {status === "success" ? (
          <div className="flex flex-col gap-6">
            <DialogHeader>
              <DialogTitle>{t("giftDialog.successTitle")}</DialogTitle>
              <DialogDescription>
                {t("giftDialog.successDescription", { email: recipientEmail })}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => handleOpenChange(false)}
              >
                {t("giftDialog.done")}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{t("giftDialog.title")}</DialogTitle>
              <DialogDescription>
                {t("giftDialog.description")}
              </DialogDescription>
            </DialogHeader>
            <Input
              type="email"
              label={t("giftDialog.emailLabel")}
              appendIcon={<MailIcon />}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              status={status === "error" ? "error" : "default"}
              description={
                status === "error" ? (errorMessage ?? undefined) : undefined
              }
              disabled={isSubmitting}
              required
            />
            <DialogFooter>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                aria-busy={isSubmitting}
              >
                {t(isSubmitting ? "giftDialog.sending" : "giftDialog.send")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

GiftArticleDialog.displayName = "GiftArticleDialog";
