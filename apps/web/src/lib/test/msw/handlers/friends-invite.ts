import { http, HttpResponse } from "msw";
import { z } from "zod";

export const INVITE_EMAIL_VALIDATION_ERROR = "invalid-invite@example.com";
export const INVITE_EMAIL_UNAUTHORIZED = "unauthorized@example.com";
export const INVITE_EMAIL_SERVICE_UNAVAILABLE = "unavailable@example.com";

const friendsInviteRequestSchema = z.object({
  emails: z.array(z.string()),
  daisyChainId: z.string().trim().min(1),
});

export const friendsInviteHandler = http.post(
  "/api/friends/invite",
  async ({ request }) => {
    const body = friendsInviteRequestSchema.parse(await request.json());

    if (body.emails.includes(INVITE_EMAIL_VALIDATION_ERROR)) {
      return HttpResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Validation failed",
            details: { invalidEmails: [INVITE_EMAIL_VALIDATION_ERROR] },
          },
        },
        { status: 400 },
      );
    }

    if (body.emails.includes(INVITE_EMAIL_UNAUTHORIZED)) {
      return HttpResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Unauthorized" } },
        { status: 401 },
      );
    }

    if (body.emails.includes(INVITE_EMAIL_SERVICE_UNAVAILABLE)) {
      return HttpResponse.json(
        {
          error: {
            code: "SERVICE_UNAVAILABLE",
            message: "Service unavailable",
          },
        },
        { status: 503 },
      );
    }

    return HttpResponse.json({
      sentCount: body.emails.length,
      emails: body.emails,
    });
  },
);
