# NovaMart — Full-Stack Next.js E-Commerce Store

A complete full-stack e-commerce application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js v5**, **Zustand**, **React Hook Form**, and **Zod**, featuring both a **Storefront** and an **Admin Panel** with Cash on Delivery (COD) checkout.

---

## Features

### Storefront (Customer Side)
- **Browse & Discover**: Home page (featured products, categories, new arrivals), product listing with server-side pagination, search, sorting, category/subcategory/brand/price filters, and nested category routes (`/categories/[...slug]`).
- **Product Details**: Image gallery, stock status, variant & quantity selectors, wishlist toggle, specifications, related products, and verified-buyer reviews.
- **Cart & Wishlist**: Guest cart persisted in `localStorage` via Zustand; automatically synced and merged with the MongoDB cart on login. Wishlist persisted locally with `/wishlist`.
- **Checkout (Cash on Delivery)**: Protected `/checkout` form using React Hook Form + Zod; server-side price calculation, atomic stock deduction, and order confirmation page.
- **Order Tracking & Actions**: `/orders` with status tabs, `/orders/[id]` with full `statusHistory` timeline, user cancellation (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED`).
- **Verified Reviews**: Only users with a `DELIVERED` order for a product can add, edit, or delete a review; product `rating` and `numReviews` recalculate automatically.

### Admin Panel (`/admin`)
- **Dashboard**: Order statistics via MongoDB aggregation, revenue ledger cards (Today, Yesterday, This Week, Last Week, This Month, Total Net) inside a `Suspense` boundary, recent orders, and low-stock alerts (`stock <= 5`).
- **Order Management**: Filterable and searchable orders table (defaults to `PENDING`), detail view showing only allowed next-status transitions, reason prompts for reject/cancel/return actions, automatic stock restoration, and `RevenueEntry` ledger writes.
- **Product Management**: Searchable/filterable product table, React Hook Form + Zod Add/Edit forms, soft delete (`isActive: false`) when a product has existing orders, and on-demand cache revalidation.
- **Users & Reviews**: View registered users with order counts and moderate/delete inappropriate reviews.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript, Turbopack)
- **Styling**: Tailwind CSS v4, Lucide Icons
- **Database**: MongoDB with Mongoose
- **Authentication**: Auth.js (`next-auth@beta`) — Credentials (bcryptjs) + Google OAuth, JWT session
- **Client State**: Zustand (`persist` middleware)
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your real values:
   ```bash
   cp .env.example .env.local
   ```
   Required variables (see `.env.example`):
   - `MONGODB_URI` — MongoDB Atlas or local connection string
   - `AUTH_SECRET` — Generate with `npx auth secret`
   - `AUTH_GOOGLE_ID` — Google OAuth Client ID
   - `AUTH_GOOGLE_SECRET` — Google OAuth Client Secret
   - `NEXT_PUBLIC_APP_URL` — `http://localhost:3000` (or production URL)

3. **Seed the database** (products, test admin, and demo customer):
   ```bash
   npm run seed
   ```

4. **Run locally**:
   ```bash
   npm run dev
   ```

---

## Test Accounts (Created by `npm run seed`)

- **Admin**: `admin@novamart.com` / `Admin@12345`
- **Customer**: `user@novamart.com` / `User@12345`

---

## Order Status Transition Table

Defined once in `src/lib/order-status.ts` and enforced on both the server and UI:

| From | To | Who | Notes |
| --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | — |
| `PENDING` | `REJECTED` | Admin | Reason required, stock restored |
| `PENDING` | `CANCELLED` | User or Admin | Reason required, stock restored |
| `CONFIRMED` | `SHIPPED` | Admin | — |
| `CONFIRMED` | `REJECTED` | Admin | Reason required, stock restored |
| `CONFIRMED` | `CANCELLED` | User or Admin | Reason required, stock restored |
| `SHIPPED` | `DELIVERED` | Admin | Sets `deliveredAt`, records `SALE` |
| `DELIVERED` | `RETURN_REQUESTED` | User | Within 7 days of `deliveredAt`, reason required |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Reason required, stock restored, records `REFUND` |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Reason required |

Terminal statuses: `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

Revenue is recorded as an immutable ledger in the `RevenueEntry` collection (using `Asia/Kolkata` timezone ranges in `src/lib/date-ranges.ts`):

- **`DELIVERED`**: Creates a `SALE` entry with `+order.total`.
- **`RETURNED`**: Creates a `REFUND` entry with `-order.total`.
- **`PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`**: Do **not** count toward revenue (Cash on Delivery — payment is collected upon delivery).
- Dashboard cards sum `RevenueEntry.amount` via MongoDB `aggregate` for Today, Yesterday, This Week (Monday 00:00 IST to now), Last Week (previous Monday–Sunday IST), This Month, and Total Net.

---

## State Management (Zustand + Cart Sync)

- **Why Zustand for Cart & Wishlist**: Cart and wishlist items are client-side user preferences that guests need before creating an account. Using Zustand with `persist` (`localStorage`) keeps guest carts intact across page refreshes without requiring a React Context `Provider` around the app.
- **Why Local UI State Stays Local**: Ephemeral UI state (active image thumbnail, selected variant, modal open/close, form pending flags) belongs in React `useState` / `useActionState` rather than a global store.
- **Why Backend Product Data Is Not Stored as Source of Truth in Zustand**: Product catalog data, prices, and stock are fetched from MongoDB on the server. During checkout, the server always reads the database cart and current product prices/stock rather than trusting client-side Zustand values.
- **How Cart Sync Works**:
  1. Guests shop with Zustand + `localStorage`.
  2. When a user logs in (at any point — before shopping, while browsing, or during checkout), `CartSync` sends local items to `syncCartOnLoginAction` (`mergeAndSaveCart`), which merges same product+variant quantities (clamped to stock), drops inactive/missing products, saves to MongoDB, and updates the Zustand store.
  3. While logged in, cart updates are synced to MongoDB via `PUT /api/cart`, making the database cart the source of truth.
  4. On logout, the local Zustand cart is cleared while the user's database cart remains saved for their next login.

---

## Screenshots

- Storefront Home & Product Listing: _Add screenshot here_
- Product Details & Cart: _Add screenshot here_
- Admin Dashboard & Order Management: _Add screenshot here_

## Deployed Link

- Live URL: _Add Vercel deployment URL here_
