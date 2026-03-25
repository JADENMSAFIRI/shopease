import { Router } from "express";
import { db } from "@workspace/db";
import { cartTable, productsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middlewares/auth.js";
import { z } from "zod";

const router = Router();

const addToCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1),
});

const updateCartSchema = z.object({
  quantity: z.number().int().min(0),
});

async function getCartWithProducts(userId: number) {
  const items = await db
    .select({
      id: cartTable.id,
      productId: cartTable.productId,
      quantity: cartTable.quantity,
      productName: productsTable.name,
      productPrice: productsTable.price,
      productImageUrl: productsTable.imageUrl,
      productStock: productsTable.stock,
    })
    .from(cartTable)
    .leftJoin(productsTable, eq(productsTable.id, cartTable.productId))
    .where(eq(cartTable.userId, userId));

  const mappedItems = items.map(item => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    product: {
      id: item.productId,
      name: item.productName,
      price: Number(item.productPrice),
      imageUrl: item.productImageUrl,
      stock: item.productStock,
    },
  }));

  const total = mappedItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const itemCount = mappedItems.reduce((sum, item) => sum + item.quantity, 0);

  return { items: mappedItems, total: Math.round(total * 100) / 100, itemCount };
}

router.get("/", authenticate, async (req, res) => {
  const cart = await getCartWithProducts(req.user!.userId);
  res.json(cart);
});

router.post("/items", authenticate, async (req, res) => {
  const parsed = addToCartSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation error", message: parsed.error.message });
    return;
  }

  const { productId, quantity } = parsed.data;
  const userId = req.user!.userId;

  const [existing] = await db.select().from(cartTable)
    .where(and(eq(cartTable.userId, userId), eq(cartTable.productId, productId)))
    .limit(1);

  if (existing) {
    await db.update(cartTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartTable.id, existing.id));
  } else {
    await db.insert(cartTable).values({ userId, productId, quantity });
  }

  const cart = await getCartWithProducts(userId);
  res.json(cart);
});

router.put("/items/:productId", authenticate, async (req, res) => {
  const productId = parseInt(req.params.productId);
  const parsed = updateCartSchema.safeParse(req.body);
  if (!parsed.success || isNaN(productId)) {
    res.status(400).json({ error: "Validation error" });
    return;
  }

  const userId = req.user!.userId;
  const { quantity } = parsed.data;

  if (quantity === 0) {
    await db.delete(cartTable).where(and(eq(cartTable.userId, userId), eq(cartTable.productId, productId)));
  } else {
    await db.update(cartTable).set({ quantity })
      .where(and(eq(cartTable.userId, userId), eq(cartTable.productId, productId)));
  }

  const cart = await getCartWithProducts(userId);
  res.json(cart);
});

router.delete("/items/:productId", authenticate, async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const userId = req.user!.userId;
  await db.delete(cartTable).where(and(eq(cartTable.userId, userId), eq(cartTable.productId, productId)));

  const cart = await getCartWithProducts(userId);
  res.json(cart);
});

router.delete("/", authenticate, async (req, res) => {
  await db.delete(cartTable).where(eq(cartTable.userId, req.user!.userId));
  res.json({ message: "Cart cleared" });
});

export default router;
