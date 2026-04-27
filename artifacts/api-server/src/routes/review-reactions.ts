import { Router } from "express";
import { db } from "@workspace/db";
import { reviewReactionsTable, reviewsTable, usersTable, REACTION_TYPES } from "@workspace/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { authenticate } from "../middlewares/auth.js";
import { z } from "zod";

const router = Router({ mergeParams: true });

const createReactionSchema = z.object({
  type: z.number().int().min(1).max(4),
});

// Get reactions for a review
router.get("/:reviewId/reactions", async (req, res) => {
  const reviewId = parseInt(req.params.reviewId);
  if (isNaN(reviewId)) {
    res.status(400).json({ error: "Invalid review ID" });
    return;
  }

  try {
    const reactions = await db.select({
      id: reviewReactionsTable.id,
      userId: reviewReactionsTable.userId,
      reviewId: reviewReactionsTable.reviewId,
      type: reviewReactionsTable.type,
      createdAt: reviewReactionsTable.createdAt,
      userName: usersTable.name,
    })
      .from(reviewReactionsTable)
      .leftJoin(usersTable, eq(usersTable.id, reviewReactionsTable.userId))
      .where(eq(reviewReactionsTable.reviewId, reviewId))
      .orderBy(desc(reviewReactionsTable.createdAt));

    res.json(reactions.map(r => ({
      ...r,
      user: { id: r.userId, name: r.userName },
    })));
  } catch (error) {
    console.error("Error fetching reactions:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Add or remove a reaction
router.post("/:reviewId/reactions", authenticate, async (req, res) => {
  const reviewId = parseInt(req.params.reviewId);
  if (isNaN(reviewId)) {
    res.status(400).json({ error: "Invalid review ID" });
    return;
  }

  const parsed = createReactionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation error", message: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;
  const reactionType = parsed.data.type;

  try {
    // Check if review exists
    const [review] = await db.select().from(reviewsTable).where(eq(reviewsTable.id, reviewId)).limit(1);
    if (!review) {
      res.status(404).json({ error: "Review not found" });
      return;
    }

    // Check if user already reacted with this type
    const [existingReaction] = await db.select()
      .from(reviewReactionsTable)
      .where(and(
        eq(reviewReactionsTable.userId, userId),
        eq(reviewReactionsTable.reviewId, reviewId),
        eq(reviewReactionsTable.type, reactionType)
      ))
      .limit(1);

    if (existingReaction) {
      // Remove existing reaction (toggle)
      await db.delete(reviewReactionsTable).where(eq(reviewReactionsTable.id, existingReaction.id));
      res.json({ action: "removed", reaction: existingReaction });
    } else {
      // Add new reaction
      const [reaction] = await db.insert(reviewReactionsTable).values({
        userId,
        reviewId,
        type: reactionType,
      }).returning();

      const [user] = await db.select({ id: usersTable.id, name: usersTable.name })
        .from(usersTable).where(eq(usersTable.id, userId)).limit(1);

      res.status(201).json({ 
        action: "added", 
        reaction: { ...reaction, user } 
      });
    }
  } catch (error) {
    console.error("Error handling reaction:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
