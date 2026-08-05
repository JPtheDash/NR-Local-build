import { http, HttpResponse } from "msw";
import { z } from "zod";

// This email returns { exists: true }. Any other valid email returns { exists: false }.
export const LOOKUP_EMAIL_EXISTS = "existing@example.com";

// Pass this email to trigger a 500 response.
export const LOOKUP_EMAIL_SERVER_ERROR = "error@example.com";

const lookupEmailRequestSchema = z.object({
  email: z.string().trim().pipe(z.email()),
});

export const lookupEmailHandler = http.post(
  "/api/checkout/lookup-email",
  async ({ request }) => {
    const body: unknown = await request.json().catch(() => null);
    const parsed = lookupEmailRequestSchema.safeParse(body);

    if (!parsed.success) {
      return HttpResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Validation failed",
            details: { issues: z.treeifyError(parsed.error) },
          },
        },
        { status: 400 },
      );
    }

    if (parsed.data.email === LOOKUP_EMAIL_SERVER_ERROR) {
      return HttpResponse.json(
        {
          error: { code: "INTERNAL", message: "An unexpected error occurred." },
        },
        { status: 500 },
      );
    }

    return HttpResponse.json({
      exists: parsed.data.email === LOOKUP_EMAIL_EXISTS,
    });
  },
);
