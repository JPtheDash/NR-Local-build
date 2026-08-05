import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

import { getRevalidateSecret } from "@/sanity/revalidate-secret";

type WebhookPayload = Readonly<{
  paths?: readonly string[];
  tags?: readonly string[];
}>;

const nonEmptyStrings = (values: readonly string[] | undefined): string[] =>
  (values ?? []).filter(
    (value): value is string => typeof value === "string" && value.length > 0,
  );

export async function POST(request: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(
      request,
      getRevalidateSecret(),
      true,
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { message: "Invalid signature" },
        { status: 401 },
      );
    }

    const paths = nonEmptyStrings(body?.paths);
    const tags = nonEmptyStrings(body?.tags);

    if (paths.length === 0 && tags.length === 0) {
      return NextResponse.json({ message: "Bad Request" }, { status: 400 });
    }

    for (const path of paths) {
      revalidatePath(path);
    }
    // { expire: 0 } forces immediate expiry so the next read can't serve stale.
    for (const tag of tags) {
      revalidateTag(tag, { expire: 0 });
    }

    return NextResponse.json({
      message: `Revalidated ${paths.length} path(s) and ${tags.length} tag(s)`,
      paths,
      tags,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error(error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ message }, { status: 500 });
  }
}
