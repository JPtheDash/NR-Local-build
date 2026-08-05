import { NextResponse } from "next/server";

import type { AppleNewsErrorCode } from "@/lib/apple-news/error-codes";
import type { ErrorCode } from "@/lib/recurly/errors";

export function apiError(
  code: ErrorCode | AppleNewsErrorCode,
  message: string,
  httpStatus: number,
  details?: Record<string, unknown>,
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(details == null ? {} : { details }),
      },
    },
    { status: httpStatus },
  );
}
