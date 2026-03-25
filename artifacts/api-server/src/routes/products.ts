import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable, reviewsTable } from "@workspace/db/schema";
import { eq, and, gte, lte, ilike, sql, desc, asc } from "drizzle-orm";
import { authenticate, requireAdmin } from "../middlewares/auth.js";
import { z } from "zod";

const router = Router();

const createProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  imageUrl: z.string().optional(),
  categoryId: z.number().int().optional(),
});

const updateProductSchema = createProductSchema.partial();

router.get("/", async (req, res) => {
  const { search, categoryId, minPrice, maxPrice, page = "1", limit = "12", sortBy = "createdAt", sortOrder = "desc" } = req.query as Record<string, string>;

  const conditions = [];
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (categoryId) conditions.push(eq(productsTable.categoryId, parseInt(categoryId)));
  if (minPrice) conditions.push(gte(productsTable.price, minPrice));
  if (maxPrice) conditions.push(lte(productsTable.price, maxPrice));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const offset = (pageNum - 1) * limitNum;

  const orderDir = sortOrder === "asc" ? asc : desc;
  const orderCol = sortBy === "price" ? productsTable.price :
                   sortBy === "name" ? productsTable.name :
                   productsTable.createdAt;

  const [products, totalResult] = await Promise.all([
    db.select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      stock: productsTable.stock,
      imageUrl: productsTable.imageUrl,
      categoryId: productsTable.categoryId,
      createdAt: productsTable.createdAt,
      averageRating: sql<number>`COALESCE(AVG(${reviewsTable.rating}), 0)`.as("averageRating"),
      reviewCount: sql<number>`COUNT(${reviewsTable.id})`.as("reviewCount"),
    })
      .from(productsTable)
      .leftJoin(reviewsTable, eq(reviewsTable.productId, productsTable.id))
      .where(whereClause)
      .groupBy(productsTable.id)
      .orderBy(orderDir(orderCol))
      .limit(limitNum)
      .offset(offset),
    db.select({ count: sql<number>`COUNT(*)` }).from(productsTable).where(whereClause),
  ]);

  const total = Number(totalResult[0]?.count ?? 0);
  res.json({
    products: products.map(p => ({ ...p, price: Number(p.price), averageRating: Number(Number(p.averageRating).toFixed(1)), reviewCount: Number(p.reviewCount) })),
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [product] = await db.select({
    id: productsTable.id,
    name: productsTable.name,
    description: productsTable.description,
    price: productsTable.price,
    stock: productsTable.stock,
    imageUrl: productsTable.imageUrl,
    categoryId: productsTable.categoryId,
    createdAt: productsTable.createdAt,
    averageRating: sql<number>`COALESCE(AVG(${reviewsTable.rating}), 0)`.as("averageRating"),
    reviewCount: sql<number>`COUNT(${reviewsTable.id})`.as("reviewCount"),
  })
    .from(productsTable)
    .leftJoin(reviewsTable, eq(reviewsTable.productId, productsTable.id))
    .where(eq(productsTable.id, id))
    .groupBy(productsTable.id)
    .limit(1);

  if (!product) { res.status(404).json({ error: "Not found", message: "Product not found" }); return; }

  const category = product.categoryId
    ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId)).limit(1).then(r => r[0])
    : null;

  const reviews = await db.select({
    id: reviewsTable.id,
    userId: reviewsTable.userId,
    productId: reviewsTable.productId,
    rating: reviewsTable.rating,
    comment: reviewsTable.comment,
    createdAt: reviewsTable.createdAt,
  }).from(reviewsTable).where(eq(reviewsTable.productId, id)).orderBy(desc(reviewsTable.createdAt));

  res.json({ ...product, price: Number(product.price), averageRating: Number(Number(product.averageRating).toFixed(1)), reviewCount: Number(product.reviewCount), category: category ?? null, reviews });
});

router.post("/", authenticate, requireAdmin, async (req, res) => {
  const parsed = createProductSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Validation error", message: parsed.error.message }); return; }

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    price: String(parsed.data.price),
  }).returning();

  res.status(201).json({ ...product, price: Number(product.price), averageRating: 0, reviewCount: 0 });
});

router.put("/:id", authenticate, requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = updateProductSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Validation error", message: parsed.error.message }); return; }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.price !== undefined) updateData.price = String(parsed.data.price);

  const [product] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Not found", message: "Product not found" }); return; }

  res.json({ ...product, price: Number(product.price), averageRating: 0, reviewCount: 0 });
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.json({ message: "Product deleted" });
});

export default router;
