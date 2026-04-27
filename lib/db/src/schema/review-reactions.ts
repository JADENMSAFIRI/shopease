import { pgTable, serial, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { reviewsTable } from "./reviews";

export const reviewReactionsTable = pgTable("review_reactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  reviewId: integer("review_id").notNull().references(() => reviewsTable.id),
  type: integer("type").notNull(), // 1: Helpful, 2: Funny, 3: Love, 4: Angry
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  uniqueUserReviewReaction: uniqueIndex("unique_user_review_reaction").on(table.userId, table.reviewId, table.type),
}));

export const insertReviewReactionSchema = createInsertSchema(reviewReactionsTable).omit({ id: true, createdAt: true });
export type InsertReviewReaction = z.infer<typeof insertReviewReactionSchema>;
export type ReviewReaction = typeof reviewReactionsTable.$inferSelect;

export const REACTION_TYPES = {
  HELPFUL: 1,
  FUNNY: 2,
  LOVE: 3,
  ANGRY: 4,
} as const;

export const REACTION_EMOJIS = {
  [REACTION_TYPES.HELPFUL]: '👍',
  [REACTION_TYPES.FUNNY]: '😄',
  [REACTION_TYPES.LOVE]: '❤️',
  [REACTION_TYPES.ANGRY]: '😠',
} as const;
