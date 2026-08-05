import { env } from "@/env";

const CUSTOMERIO_APP_API_BASE = "https://api.customer.io/v1";

export type CustomerIoRecipient = {
  email: string;
  customerId: string;
};

export type SendTransactionalEmailInput = {
  recipient: CustomerIoRecipient;
  transactionalMessageId: string;
  messageData: Record<string, unknown>;
  deduplicateId?: string;
  sendAt?: number;
};

export function guestCustomerId(email: string): string {
  return `guest:${email}`;
}

function getCustomerIoAppApiKey(): string {
  const apiKey = env.CUSTOMERIO_API_KEY;
  if (apiKey == null || apiKey.length === 0) {
    throw new Error("Customer.io API key is not configured.");
  }
  return apiKey;
}

async function customerIoAppRequest(
  path: string,
  init: RequestInit,
): Promise<Response> {
  return fetch(`${CUSTOMERIO_APP_API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getCustomerIoAppApiKey()}`,
      ...init.headers,
    },
  });
}

export async function sendTransactionalEmail(
  input: SendTransactionalEmailInput,
): Promise<void> {
  const response = await customerIoAppRequest("/send/email", {
    method: "POST",
    body: JSON.stringify({
      transactional_message_id: input.transactionalMessageId,
      to: input.recipient.email,
      identifiers: {
        id: input.recipient.customerId,
        email: input.recipient.email,
      },
      message_data: input.messageData,
      ...(input.deduplicateId == null
        ? {}
        : { deduplicate_id: input.deduplicateId }),
      ...(input.sendAt == null ? {} : { send_at: input.sendAt }),
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Customer.io transactional send failed (${response.status}): ${text}`,
    );
  }
}
