import { clerkClient } from "@clerk/nextjs/server";
import { z } from "zod";

export const lookupEmailResponseSchema = z.object({ exists: z.boolean() });

export type LookupEmailResponse = z.infer<typeof lookupEmailResponseSchema>;

export async function lookupEmailExists(email: string): Promise<boolean> {
  const client = await clerkClient();
  const { data: users } = await client.users.getUserList({
    emailAddress: [email],
  });

  return users.length > 0;
}
