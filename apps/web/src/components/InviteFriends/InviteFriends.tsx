"use client";

import type { ComponentRef } from "react";
import { useEffect, useReducer, useRef, useState, useTransition } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { InviteEmailInput } from "@/components/InviteFriends/InviteEmailInput";
import {
  canSubmitInvites,
  isValidEmail,
} from "@/components/InviteFriends/invite-email-utils";
import { ScrollArea } from "@/components/ui/scroll-area/scroll-area";
import { useDaisyChain } from "@/hooks/use-daisy-chain";
import { ApiRequestError } from "@/lib/checkout-api";
import { postInvite } from "@/lib/friends-api";
import { MAX_FRIEND_INVITES_PER_REQUEST } from "@/lib/friends/constants";

const BATCH_SIZE = 3;
const INITIAL_COUNT = 3;

const emptyStrings = (count: number): string[] =>
  Array.from({ length: count }, () => "");

const falseBooleans = (count: number): boolean[] =>
  Array.from({ length: count }, () => false);

type State = Readonly<{
  emails: string[];
  touched: boolean[];
}>;

type Action =
  | { type: "change"; index: number; value: string }
  | { type: "clear"; index: number }
  | { type: "touch"; index: number }
  | { type: "addMore" };

const initialState: State = {
  emails: emptyStrings(INITIAL_COUNT),
  touched: falseBooleans(INITIAL_COUNT),
};

function readInvalidEmails(
  details: Record<string, unknown> | undefined,
): string[] {
  const invalidEmails = details?.invalidEmails;
  return Array.isArray(invalidEmails)
    ? invalidEmails.filter(
        (email): email is string => typeof email === "string",
      )
    : [];
}

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "change": {
      const emails = [...state.emails];
      emails[action.index] = action.value;
      return { ...state, emails };
    }
    case "clear": {
      const emails = [...state.emails];
      emails[action.index] = "";
      return { ...state, emails };
    }
    case "touch": {
      const touched = [...state.touched];
      touched[action.index] = true;
      return { ...state, touched };
    }
    case "addMore": {
      const toAdd = Math.min(
        BATCH_SIZE,
        MAX_FRIEND_INVITES_PER_REQUEST - state.emails.length,
      );
      return {
        emails: [...state.emails, ...emptyStrings(toAdd)],
        touched: [...state.touched, ...falseBooleans(toAdd)],
      };
    }
  }
};

export const InviteFriends = () => {
  const { t } = useT("invite-friends");
  const { stepData, advanceStep } = useDaisyChain();
  const daisyChainId = stepData.share?.daisyChainId;
  const [state, dispatch] = useReducer(reducer, initialState);
  const [announcement, setAnnouncement] = useState("");
  const [isPending, startTransition] = useTransition();
  const [pageError, setPageError] = useState<string | null>(null);
  const [invalidEmails, setInvalidEmails] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const inputsRef = useRef<(ComponentRef<typeof InviteEmailInput> | null)[]>(
    [],
  );
  const previousEmailCountRef = useRef(state.emails.length);

  const canSubmit = canSubmitInvites(state.emails);
  const canAddMore = state.emails.length < MAX_FRIEND_INVITES_PER_REQUEST;

  const handleSendInvites = () => {
    if (daisyChainId == null) {
      setPageError(t("sendInvitesError"));
      return;
    }

    const validEmails = state.emails.filter(
      (email) => email.trim() !== "" && isValidEmail(email),
    );

    startTransition(async () => {
      setPageError(null);
      setInvalidEmails(new Set());

      try {
        await postInvite({
          emails: validEmails,
          daisyChainId,
        });
        advanceStep();
      } catch (error) {
        if (error instanceof ApiRequestError) {
          if (error.httpStatus === 400 && error.code === "VALIDATION_ERROR") {
            setInvalidEmails(new Set(readInvalidEmails(error.details)));
            setPageError(t("sendInvitesValidationError"));
          } else if (error.httpStatus === 401) {
            setPageError(t("sendInvitesAuthError"));
          } else if (error.httpStatus === 503) {
            setPageError(t("sendInvitesServiceUnavailable"));
          } else {
            setPageError(t("sendInvitesError"));
          }
        } else {
          setPageError(t("sendInvitesError"));
        }
      }
    });
  };

  useEffect(() => {
    const previousCount = previousEmailCountRef.current;
    const addedCount = state.emails.length - previousCount;
    previousEmailCountRef.current = state.emails.length;

    if (addedCount > 0) {
      // eslint-disable-next-line @eslint-react/set-state-in-effect -- must run post-commit alongside the focus() call below, once refs are attached
      setAnnouncement(t("moreEmailsAdded", { count: addedCount }));
      inputsRef.current[previousCount]?.focus();
    }
  }, [state.emails.length, t]);

  return (
    <main className="flex flex-col items-center px-5 pt-0 pb-6 md:pt-10 md:pb-16">
      <section className="flex w-full flex-col gap-6 md:w-103">
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>

        <h2 className="heading-md-regular themelight text-text-base-primary">
          {t("heading")}
        </h2>

        <div className="border-border-base-primary flex flex-col gap-4 rounded-sm border border-solid p-6">
          <div className="flex flex-col gap-2">
            <p className="heading-xs-regular themelight text-text-base-primary">
              {t("cardTitle")}
            </p>
            <p className="body-xs-regular text-text-base-secondary">
              {t("cardDescription")}
            </p>
          </div>

          <ScrollArea type="auto" className="max-h-72">
            <div className="flex flex-col gap-2.5 p-2">
              {state.emails.map((email, index) => (
                <InviteEmailInput
                  // eslint-disable-next-line @eslint-react/no-array-index-key -- stable ordered slots; inputs are never reordered
                  key={index}
                  ref={(inputRef) => {
                    inputsRef.current[index] = inputRef;
                  }}
                  email={email}
                  index={index + 1}
                  isTouched={state.touched[index] ?? false}
                  hasServerError={invalidEmails.has(email.trim())}
                  label={t("emailLabel", { index: index + 1 })}
                  placeholder={t("emailPlaceholder")}
                  clearLabel={t("emailClearLabel", { index: index + 1 })}
                  errorText={t("emailError")}
                  onClear={() => dispatch({ type: "clear", index })}
                  onChange={(value) =>
                    dispatch({ type: "change", index, value })
                  }
                  onBlur={() => dispatch({ type: "touch", index })}
                />
              ))}
            </div>
          </ScrollArea>

          {pageError != null && (
            <p
              role="alert"
              className="body-xs-regular text-text-base-destructive"
            >
              {pageError}
            </p>
          )}

          <div className="flex flex-col items-center gap-4">
            <Button
              variant="tertiary"
              size="sm"
              disabled={!canAddMore}
              onClick={() => dispatch({ type: "addMore" })}
            >
              {t("inviteMore")}
            </Button>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!canSubmit || isPending}
              onClick={handleSendInvites}
            >
              {t("sendInvites")}
            </Button>
            <Button variant="tertiary" size="sm" onClick={advanceStep}>
              {t("skip")}
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
};

InviteFriends.displayName = "InviteFriends";
