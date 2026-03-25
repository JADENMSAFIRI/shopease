import { Router } from "express";
import { db } from "@workspace/db";
import { wishlistTable, productsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middlewares/auth.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  const userId = req.user!.userId;
  const items = await db.select({
    id: wishlistTable.id,
    productId: wishlistTable.productId,
    createdAt: wishlistTable.createdAt,
    productName: productsTable.name,
    productPrice: productsTable.price,
    productImageUrl: productsTable.imageUrl,
    productStock: productsTable.stock,
  })
    .from(wishlistTable)
    .leftJoin(productsTable, eq(productsTable.id, wishlistTable.productId))
    .where(eq(wishlistTable.userId, userId))
    .orderBy(wishlistTable.createdAt);

  res.json(items.map(item => ({
    id: item.id,
    productId: item.productId,
    createdAt: item.createdAt,
    product: {
      id: item.productId,
      name: item.productName,
      price: Number(item.productPrice),
      imageUrl: item.productImageUrl,
      stock: item.productStock,
    },
  })));
});

router.post("/:productId", authenticate, async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const userId = req.user!.userId;

  const [existing] = await db.select().from(wishlistTable)
    .where(and(eq(wishlistTable.userId, userId), eq(wishlistTable.productId, productId)))
    .limit(1);

  if (existing) {
    res.status(409).json({ error: "Conflict", message: "Already in wishlist" });
    return;
  }

  await db.insert(wishlistTable).values({ userId, productId });
  res.status(201).json({ message: "Added to wishlist" });
});

router.delete("/:productId", authenticate, async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const userId = req.user!.userId;
  await db.delete(wishlistTable).where(and(eq(wishlistTable.userId, userId), eq(wishlistTable.productId, productId)));
  res.json({ message: "Removed from wishlist" });
});

export default router;
