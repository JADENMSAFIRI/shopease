# Workspace

## Overview

Full-stack e-commerce system (ShopEase) built as a pnpm workspace monorepo using TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **Frontend**: React + Vite, TanStack Query, Wouter, Tailwind CSS, shadcn/ui

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (JWT auth, CRUD, security)
│   └── ecommerce/          # React + Vite frontend (ShopEase)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
│   └── src/seed.ts         # Database seeding script
```

## Database Schema (3NF)

- `users` — id, email, password_hash, name, role (user/admin)
- `categories` — id, name, description, image_url
- `products` — id, name, description, price, stock, image_url, category_id
- `cart` — id, user_id, product_id, quantity
- `orders` — id, user_id, status, total, shipping_address
- `order_items` — id, order_id, product_id, quantity, price_at_purchase
- `reviews` — id, user_id, product_id, rating, comment
- `wishlist` — id, user_id, product_id

## API Routes

- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login (returns JWT)
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Get current user
- `GET /api/products` — List with search/filter/sort/pagination
- `POST /api/products` — Create (admin only)
- `GET/PUT/DELETE /api/products/:id` — CRUD
- `GET /api/categories` — List categories
- `POST /api/categories` — Create (admin only)
- `GET/POST /api/cart` — Get/clear cart
- `POST /api/cart/items` — Add to cart
- `PUT/DELETE /api/cart/items/:productId` — Update/remove
- `GET/POST /api/orders` — List/create orders
- `GET /api/orders/:id` — Get order
- `GET/POST /api/products/:productId/reviews` — Reviews
- `GET /api/wishlist` — Get wishlist
- `POST/DELETE /api/wishlist/:productId` — Add/remove

## Security Features

- JWT authentication (7-day tokens)
- bcrypt password hashing (12 rounds)
- Role-Based Access Control (user/admin)
- XSS protection headers (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection)
- SQL injection prevention via Drizzle ORM parameterized queries
- CSRF: stateless JWT (no cookies for auth)
- Input validation via Zod schemas on all routes
- Request body size limit (10kb)
- Proper CORS configuration

## Frontend Features

- Responsive mobile-first design
- Product grid with search, category filter, price filter, sorting
- Add-to-cart with real-time cart counter
- Wishlist (heart icon toggle)
- Product reviews and star ratings
- Login/Register with client-side validation
- Loading spinners for API calls
- Toast notifications for user actions
- Lazy loading images
- ARIA labels and accessibility
- Admin dashboard (products/categories CRUD)

## Seed Data

Run: `pnpm --filter @workspace/scripts run seed`

- Admin: `admin@shopease.com` / `admin1234`
- User: `john@example.com` / `user1234`
- 5 categories, 15 products

## Commands

- `pnpm --filter @workspace/db run push` — Push DB schema
- `pnpm --filter @workspace/scripts run seed` — Seed database
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API client
- `pnpm --filter @workspace/api-server run dev` — Start API server
- `pnpm --filter @workspace/ecommerce run dev` — Start frontend
