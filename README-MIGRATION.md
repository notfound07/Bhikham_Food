# Ecommerce Website Migrated to Next.js + TypeScript + MySQL

This version keeps the existing frontend design/components and replaces the Python FastAPI + MongoDB backend with Node.js API routes inside Next.js and MySQL.

## What changed

- Removed Python/FastAPI backend requirement.
- Removed MongoDB requirement.
- Added Next.js pages routing.
- Added TypeScript API/backend files.
- Added MySQL schema in `database.sql`.
- Existing UI components, pages, Tailwind styles, layout, and design are reused.

## Local setup

```bash
npm install
cp .env.example .env.local
# edit MySQL credentials in .env.local
npm run db:init
npm run db:seed
npm run dev
```

Open: `http://localhost:3000`

## Important environment variables

```bash
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=your_mysql_user
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=ecommerce_db
JWT_SECRET=replace_with_long_random_secret
NEXT_PUBLIC_API_URL=/api
STRIPE_SECRET_KEY=sk_test_or_live_key
PAYMENT_CURRENCY=usd
```

## Hostinger deployment notes

Use a Hostinger plan that supports Node.js apps. Upload this project, install dependencies, run the database SQL in MySQL/phpMyAdmin, add environment variables, build with `npm run build`, and start with `npm start`.

If your Hostinger plan only supports static hosting/PHP, this Next.js Node backend will not run there. In that case use Hostinger VPS or a Node.js-supported hosting plan.

## Main backend API endpoints kept same

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/products`
- `GET /api/products/:id`
- `GET/POST/DELETE /api/cart`
- `GET/POST/DELETE /api/wishlist`
- `GET/POST /api/orders`
- `GET/POST /api/reviews`
- `GET /api/blog`
- `POST /api/newsletter/subscribe`
- `POST /api/contact`
- `POST /api/payment/checkout`
- `GET /api/payment/status/:session_id`
