import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable, usersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middlewares/auth.js";
import { z } from "zod";

const router = Router({ mergeParams: true });

const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

router.get("/", async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const reviews = await db.select({
    id: reviewsTable.id,
    userId: reviewsTable.userId,
    productId: reviewsTable.productId,
    rating: reviewsTable.rating,
    comment: reviewsTable.comment,
    createdAt: reviewsTable.createdAt,
    userName: usersTable.name,
  })
    .from(reviewsTable)
    .leftJoin(usersTable, eq(usersTable.id, reviewsTable.userId))
    .where(eq(reviewsTable.productId, productId))
    .orderBy(reviewsTable.createdAt);

  res.json(reviews.map(r => ({
    ...r,
    user: { id: r.userId, name: r.userName },
  })));
});

router.post("/", authenticate, async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = createReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation error", message: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;

  const [existing] = await db.select().from(reviewsTable)
    .where(and(eq(reviewsTable.userId, userId), eq(reviewsTable.productId, productId)))
    .limit(1);

  if (existing) {
    res.status(409).json({ error: "Conflict", message: "You have already reviewed this product" });
    return;
  }

  const [review] = await db.insert(reviewsTable).values({
    userId,
    productId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  }).returning();

  const [user] = await db.select({ id: usersTable.id, name: usersTable.name })
    .from(usersTable).where(eq(usersTable.id, userId)).limit(1);

  res.status(201).json({ ...review, user });
});

export default router;
