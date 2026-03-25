import { db } from "@workspace/db";
import {
  usersTable,
  categoriesTable,
  productsTable,
} from "@workspace/db/schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  const existingCategories = await db.select().from(categoriesTable).limit(1);
  if (existingCategories.length > 0) {
    console.log("Database already seeded, skipping.");
    return;
  }

  const adminHash = await bcrypt.hash("admin1234", 12);
  const userHash = await bcrypt.hash("user1234", 12);

  await db.insert(usersTable).values([
    { email: "admin@shopease.com", passwordHash: adminHash, name: "Admin User", role: "admin" },
    { email: "john@example.com", passwordHash: userHash, name: "John Doe", role: "user" },
  ]).onConflictDoNothing();

  const [electronics, clothing, books, homeKitchen, sports] = await db.insert(categoriesTable).values([
    { name: "Electronics", description: "Gadgets and electronic devices", imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400" },
    { name: "Clothing", description: "Fashion and apparel", imageUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400" },
    { name: "Books", description: "Fiction, non-fiction and educational books", imageUrl: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400" },
    { name: "Home & Kitchen", description: "Furniture and kitchen essentials", imageUrl: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400" },
    { name: "Sports", description: "Sports gear and fitness equipment", imageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400" },
  ]).returning();

  await db.insert(productsTable).values([
    {
      name: "Wireless Bluetooth Headphones",
      description: "Premium noise-cancelling headphones with 30-hour battery life and crystal-clear sound quality.",
      price: "89.99",
      stock: 50,
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
      categoryId: electronics.id,
    },
    {
      name: "Smartphone Pro Max",
      description: "Latest flagship smartphone with 6.7-inch OLED display, 108MP camera, and 5G connectivity.",
      price: "999.99",
      stock: 30,
      imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
      categoryId: electronics.id,
    },
    {
      name: "Laptop Ultra Slim",
      description: "Powerful ultrabook with Intel Core i7, 16GB RAM, 512GB SSD, and all-day battery life.",
      price: "1299.99",
      stock: 20,
      imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
      categoryId: electronics.id,
    },
    {
      name: "Smart Watch Series 8",
      description: "Health and fitness tracking smartwatch with GPS, heart rate monitor, and sleep tracking.",
      price: "299.99",
      stock: 45,
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
      categoryId: electronics.id,
    },
    {
      name: "Classic Denim Jacket",
      description: "Timeless denim jacket made from 100% organic cotton, perfect for casual wear.",
      price: "59.99",
      stock: 80,
      imageUrl: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=400",
      categoryId: clothing.id,
    },
    {
      name: "Premium Running Shoes",
      description: "Lightweight performance running shoes with advanced cushioning technology.",
      price: "129.99",
      stock: 60,
      imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
      categoryId: clothing.id,
    },
    {
      name: "Casual Summer Dress",
      description: "Breezy floral dress perfect for summer outings, available in multiple colors.",
      price: "39.99",
      stock: 100,
      imageUrl: "https://images.unsplash.com/photo-1495385794356-15371f348c31?w=400",
      categoryId: clothing.id,
    },
    {
      name: "The JavaScript Handbook",
      description: "Comprehensive guide to modern JavaScript development including ES6+ features.",
      price: "29.99",
      stock: 150,
      imageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400",
      categoryId: books.id,
    },
    {
      name: "Clean Code",
      description: "A handbook of agile software craftsmanship by Robert C. Martin.",
      price: "34.99",
      stock: 120,
      imageUrl: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400",
      categoryId: books.id,
    },
    {
      name: "Non-Stick Cookware Set",
      description: "12-piece premium non-stick cookware set with tempered glass lids.",
      price: "149.99",
      stock: 35,
      imageUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400",
      categoryId: homeKitchen.id,
    },
    {
      name: "Coffee Maker Deluxe",
      description: "Programmable coffee maker with built-in grinder and 12-cup capacity.",
      price: "79.99",
      stock: 40,
      imageUrl: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=400",
      categoryId: homeKitchen.id,
    },
    {
      name: "Yoga Mat Premium",
      description: "Eco-friendly non-slip yoga mat with alignment lines, 6mm thickness.",
      price: "49.99",
      stock: 75,
      imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400",
      categoryId: sports.id,
    },
    {
      name: "Adjustable Dumbbells Set",
      description: "Space-saving adjustable dumbbells from 5-52.5 lbs, perfect for home gym.",
      price: "299.99",
      stock: 25,
      imageUrl: "https://images.unsplash.com/photo-1585152968992-d2b9444408cc?w=400",
      categoryId: sports.id,
    },
    {
      name: "Portable Bluetooth Speaker",
      description: "Waterproof portable speaker with 360-degree sound and 24-hour playtime.",
      price: "49.99",
      stock: 90,
      imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400",
      categoryId: electronics.id,
    },
    {
      name: "Minimalist Leather Wallet",
      description: "Slim RFID-blocking wallet made from genuine leather, holds up to 12 cards.",
      price: "34.99",
      stock: 200,
      imageUrl: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400",
      categoryId: clothing.id,
    },
  ]);

  console.log("Database seeded successfully!");
  console.log("Admin: admin@shopease.com / admin1234");
  console.log("User: john@example.com / user1234");
}

seed().catch(console.error).finally(() => process.exit(0));
