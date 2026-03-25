import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, cartTable, productsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { authenticate } from "../middlewares/auth.js";
import { z } from "zod";

const router = Router();

const createOrderSchema = z.object({
  shippingAddress: z.string().min(1),
});

async function getOrderWithItems(orderId: number, userId: number) {
  const [order] = await db.select().from(ordersTable)
    .where(and(eq(ordersTable.id, orderId), eq(ordersTable.userId, userId)))
    .limit(1);

  if (!order) return null;

  const items = await db.select({
    id: orderItemsTable.id,
    productId: orderItemsTable.productId,
    quantity: orderItemsTable.quantity,
    priceAtPurchase: orderItemsTable.priceAtPurchase,
    productName: productsTable.name,
    productImageUrl: productsTable.imageUrl,
  })
    .from(orderItemsTable)
    .leftJoin(productsTable, eq(productsTable.id, orderItemsTable.productId))
    .where(eq(orderItemsTable.orderId, orderId));

  return {
    ...order,
    total: Number(order.total),
    items: items.map(item => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      priceAtPurchase: Number(item.priceAtPurchase),
      product: { id: item.productId, name: item.productName, imageUrl: item.productImageUrl },
    })),
  };
}

router.get("/", authenticate, async (req, res) => {
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userId, req.user!.userId))
    .orderBy(ordersTable.createdAt);

  res.json(orders.map(o => ({ ...o, total: Number(o.total) })));
});

router.post("/", authenticate, async (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation error", message: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;

  const cartItems = await db.select({
    id: cartTable.id,
    productId: cartTable.productId,
    quantity: cartTable.quantity,
    productPrice: productsTable.price,
    productStock: productsTable.stock,
  })
    .from(cartTable)
    .leftJoin(productsTable, eq(productsTable.id, cartTable.productId))
    .where(eq(cartTable.userId, userId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Bad request", message: "Cart is empty" });
    return;
  }

  const total = cartItems.reduce((sum, item) => sum + (Number(item.productPrice) * item.quantity), 0);

  const [order] = await db.insert(ordersTable).values({
    userId,
    total: String(Math.round(total * 100) / 100),
    shippingAddress: parsed.data.shippingAddress,
    status: "pending",
  }).returning();

  await db.insert(orderItemsTable).values(
    cartItems.map(item => ({
      orderId: order.id,
      productId: item.productId!,
      quantity: item.quantity,
      priceAtPurchase: String(Number(item.productPrice)),
    }))
  );

  await db.delete(cartTable).where(eq(cartTable.userId, userId));

  const fullOrder = await getOrderWithItems(order.id, userId);
  res.status(201).json(fullOrder);
});

router.get("/:id", authenticate, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const order = await getOrderWithItems(id, req.user!.userId);
  if (!order) { res.status(404).json({ error: "Not found", message: "Order not found" }); return; }

  res.json(order);
});

export default router;
