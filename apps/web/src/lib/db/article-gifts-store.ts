import { and, count, eq } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import { articleGifts } from "@/lib/db/schema";

export type ArticleGiftRecord = {
  id: number;
  clerkUserId: string;
  recipientEmail: string;
  articleId: string;
  articleSlug: string;
  meterMonth: string;
  expiresAt: string;
  createdAt: string;
};

export type InsertArticleGiftInput = {
  clerkUserId: string;
  recipientEmail: string;
  articleId: string;
  articleSlug: string;
  meterMonth: string;
  expiresAt: Date;
};

/** The article_gifts slice of the application store (see dbStore). */
export const articleGiftsStore = {
  async insert(record: InsertArticleGiftInput): Promise<number> {
    const rows = await getDb()
      .insert(articleGifts)
      .values({
        clerkUserId: record.clerkUserId,
        recipientEmail: record.recipientEmail,
        articleId: record.articleId,
        articleSlug: record.articleSlug,
        meterMonth: record.meterMonth,
        expiresAt: record.expiresAt,
      })
      .returning({ id: articleGifts.id });

    const id = rows[0]?.id;
    if (id == null) {
      throw new Error("Failed to insert article gift");
    }
    return id;
  },

  async countForUserMonth(
    clerkUserId: string,
    meterMonth: string,
  ): Promise<number> {
    const rows = await getDb()
      .select({ total: count() })
      .from(articleGifts)
      .where(
        and(
          eq(articleGifts.clerkUserId, clerkUserId),
          eq(articleGifts.meterMonth, meterMonth),
        ),
      );
    return rows[0]?.total ?? 0;
  },

  async get(id: number): Promise<ArticleGiftRecord | null> {
    const rows = await getDb()
      .select({
        id: articleGifts.id,
        clerkUserId: articleGifts.clerkUserId,
        recipientEmail: articleGifts.recipientEmail,
        articleId: articleGifts.articleId,
        articleSlug: articleGifts.articleSlug,
        meterMonth: articleGifts.meterMonth,
        expiresAt: articleGifts.expiresAt,
        createdAt: articleGifts.createdAt,
      })
      .from(articleGifts)
      .where(eq(articleGifts.id, id))
      .limit(1);

    const row = rows[0];
    if (row == null) {
      return null;
    }

    return {
      id: row.id,
      clerkUserId: row.clerkUserId,
      recipientEmail: row.recipientEmail,
      articleId: row.articleId,
      articleSlug: row.articleSlug,
      meterMonth: row.meterMonth,
      expiresAt: row.expiresAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    };
  },
};
