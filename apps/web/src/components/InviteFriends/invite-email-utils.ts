import { z } from "zod";

const emailSchema = z.email();

export const isValidEmail = (email: string) =>
  emailSchema.safeParse(email.trim()).success;

export const canSubmitInvites = (emails: readonly string[]): boolean => {
  const filledEmails = emails
    .map((email) => email.trim())
    .filter((email) => email !== "");

  return filledEmails.length > 0 && filledEmails.every(isValidEmail);
};
