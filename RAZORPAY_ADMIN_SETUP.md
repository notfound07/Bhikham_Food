# Admin + Razorpay Setup

## 1. Update database

For an existing database, run:

```bash
mysql -u root ecommerce_db < upgrade-admin-razorpay.sql
```

For a fresh database, run:

```bash
mysql -u root ecommerce_db < database.sql
```

## 2. Environment variables

Use these values in `.env.local`:

```env
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=ecommerce_db
JWT_SECRET=replace_with_long_random_secret
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_STORE_NAME=Your Store Name

RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

## 3. Create owner/admin account

```bash
ADMIN_NAME="Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="admin12345" npm run admin:create
```

Only users with `is_admin = 1` can access admin APIs and see the admin dashboard.

## 4. Product image upload

Admin panel uses an image file upload. Images are stored as a Base64 data URL in MySQL `products.image_url`. Keep images under 2 MB.
