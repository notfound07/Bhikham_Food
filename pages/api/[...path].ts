import type { NextApiRequest, NextApiResponse } from 'next';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { query, parseJsonFields } from '@/lib/db';
import { comparePassword, createToken, getCurrentUser, hashPassword } from '@/lib/auth';

export const config = { api: { bodyParser: { sizeLimit: '10mb' } } };

function methodNotAllowed(res: NextApiResponse) { return res.status(405).json({ message: 'Method not allowed' }); }
function bad(res: NextApiResponse, message: string, code = 400) { return res.status(code).json({ detail: message, message }); }
function pathParts(req: NextApiRequest): string[] { return Array.isArray(req.query.path) ? req.query.path : []; }
function cleanProduct(row: any) { return parseJsonFields(row, ['nutrition_facts']); }
function cleanOrder(row: any) { return parseJsonFields(row, ['items']); }

async function requireUser(req: NextApiRequest, res: NextApiResponse) {
  const user = await getCurrentUser(req);
  if (!user) { bad(res, 'Unauthorized', 401); return null; }
  return user;
}

async function requireAdmin(req: NextApiRequest, res: NextApiResponse) {
  const user = await requireUser(req, res);
  if (!user) return null;
  if (!user.is_admin) { bad(res, 'Admin access only', 403); return null; }
  return user;
}

function calcDiscount(mrp: number, price: number, discountPercent: number) {
  if (discountPercent > 0) return discountPercent;
  if (mrp > 0 && price > 0 && mrp > price) return Math.round(((mrp - price) / mrp) * 100);
  return 0;
}

async function createRazorpayOrder(amount: number, receipt: string) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error('Razorpay is not configured on server');

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt,
      payment_capture: 1,
    }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.description || 'Failed to create Razorpay order');
  return data;
}

function verifyRazorpaySignature(razorpayOrderId: string, razorpayPaymentId: string, signature: string) {
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  return expected === signature;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const parts = pathParts(req);
    const route = '/' + parts.join('/');

    // AUTH
    if (route === '/auth/register' && req.method === 'POST') {
      const { name, email, password, phone } = req.body || {};
      if (!name || !email || !password) return bad(res, 'Name, email and password are required');
      const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length) return bad(res, 'Email already registered');
      const id = uuidv4();
      const passwordHash = await hashPassword(password);
      await query('INSERT INTO users (id, name, email, phone, password_hash, is_admin) VALUES (?, ?, ?, ?, ?, FALSE)', [id, name, email, phone || null, passwordHash]);
      const user = { id, name, email, phone: phone || null, address: null, is_admin: false, created_at: new Date().toISOString() };
      return res.json({ token: createToken(user), user });
    }
    if (route === '/auth/login' && req.method === 'POST') {
      const { email, password } = req.body || {};
      const rows = await query<any>('SELECT * FROM users WHERE email = ?', [email]);
      const userDoc = rows[0];
      if (!userDoc || !(await comparePassword(password, userDoc.password_hash))) return bad(res, 'Invalid credentials', 401);
      const user = { id: userDoc.id, name: userDoc.name, email: userDoc.email, phone: userDoc.phone, address: userDoc.address, is_admin: !!userDoc.is_admin, created_at: userDoc.created_at };
      return res.json({ token: createToken(user), user });
    }
    if (route === '/auth/me' && req.method === 'GET') {
      const user = await requireUser(req, res); if (!user) return;
      return res.json(user);
    }

    // ADMIN DASHBOARD
    if (route === '/admin/stats' && req.method === 'GET') {
      await requireAdmin(req, res); if (res.writableEnded) return;
      const products = await query<any>('SELECT COUNT(*) AS total FROM products');
      const orders = await query<any>('SELECT COUNT(*) AS total FROM orders');
      const paidSales = await query<any>("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE status IN ('paid','completed','success')");
      const pending = await query<any>("SELECT COUNT(*) AS total FROM orders WHERE status = 'pending'");
      return res.json({
        products: Number(products[0]?.total || 0),
        orders: Number(orders[0]?.total || 0),
        sales: Number(paidSales[0]?.total || 0),
        pending: Number(pending[0]?.total || 0),
      });
    }
    if (route === '/admin/orders' && req.method === 'GET') {
      await requireAdmin(req, res); if (res.writableEnded) return;
      const rows = await query<any>(`SELECT o.*, u.name AS customer_name, u.email AS customer_email
        FROM orders o LEFT JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC LIMIT 100`);
      return res.json(rows.map(cleanOrder));
    }
    if (parts[0] === 'admin' && parts[1] === 'orders' && parts[2] && req.method === 'PUT') {
      await requireAdmin(req, res); if (res.writableEnded) return;
      const { status } = req.body || {};
      await query('UPDATE orders SET status = ? WHERE id = ?', [status || 'pending', parts[2]]);
      return res.json({ message: 'Order status updated' });
    }

    // PRODUCTS
    if (route === '/products' && req.method === 'GET') {
      const { flavor, min_price, max_price, search, sort } = req.query;
      const where: string[] = [];
      const params: any[] = [];
      if (flavor) { where.push('flavor = ?'); params.push(flavor); }
      if (min_price) { where.push('price >= ?'); params.push(Number(min_price)); }
      if (max_price) { where.push('price <= ?'); params.push(Number(max_price)); }
      if (search) { where.push('(name LIKE ? OR description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
      let order = 'created_at DESC';
      if (sort === 'price_asc') order = 'price ASC';
      if (sort === 'price_desc') order = 'price DESC';
      if (sort === 'rating') order = 'rating DESC';
      const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`;
      const rows = await query<any>(sql, params);
      return res.json(rows.map(cleanProduct));
    }
    if (route === '/products' && req.method === 'POST') {
      await requireAdmin(req, res); if (res.writableEnded) return;
      const { name, description, flavor, category, mrp, price, discount_percent, stock, image_url, nutrition_facts } = req.body || {};
      if (!name || !description || !price) return bad(res, 'Product name, description and discounted price are required');
      const id = uuidv4();
      const finalMrp = Number(mrp || price || 0);
      const finalPrice = Number(price || 0);
      const discount = calcDiscount(finalMrp, finalPrice, Number(discount_percent || 0));
      await query(`INSERT INTO products (id, name, description, flavor, price, mrp, discount_percent, stock, image_url, nutrition_facts, category)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [id, name, description, flavor || category || null, finalPrice, finalMrp, discount, Number(stock || 0), image_url || null, JSON.stringify(nutrition_facts || {}), category || 'general']);
      return res.json({ message: 'Product added', product: { id, name, description, price: finalPrice, mrp: finalMrp, discount_percent: discount, stock, image_url, category } });
    }
    if (parts[0] === 'products' && parts[1] && req.method === 'GET') {
      const rows = await query<any>('SELECT * FROM products WHERE id = ?', [parts[1]]);
      if (!rows[0]) return bad(res, 'Product not found', 404);
      return res.json(cleanProduct(rows[0]));
    }
    if (parts[0] === 'products' && parts[1] && req.method === 'PUT') {
      await requireAdmin(req, res); if (res.writableEnded) return;
      const { name, description, flavor, category, mrp, price, discount_percent, stock, image_url, nutrition_facts } = req.body || {};
      const finalMrp = Number(mrp || price || 0);
      const finalPrice = Number(price || 0);
      const discount = calcDiscount(finalMrp, finalPrice, Number(discount_percent || 0));
      await query(`UPDATE products SET name = ?, description = ?, flavor = ?, price = ?, mrp = ?, discount_percent = ?, stock = ?, image_url = ?, nutrition_facts = ?, category = ? WHERE id = ?`,
        [name, description, flavor || category || null, finalPrice, finalMrp, discount, Number(stock || 0), image_url || null, JSON.stringify(nutrition_facts || {}), category || 'general', parts[1]]);
      return res.json({ message: 'Product updated' });
    }
    if (parts[0] === 'products' && parts[1] && req.method === 'DELETE') {
      await requireAdmin(req, res); if (res.writableEnded) return;
      await query('DELETE FROM products WHERE id = ?', [parts[1]]);
      return res.json({ message: 'Product deleted' });
    }

    // CART
    if (route === '/cart' && req.method === 'GET') {
      const user = await requireUser(req, res); if (!user) return;
      const rows = await query<any>(`SELECT ci.*, p.name, p.description, p.flavor, p.price, p.mrp, p.discount_percent, p.stock, p.image_url, p.nutrition_facts, p.category, p.rating, p.created_at AS product_created_at
        FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.user_id = ? ORDER BY ci.added_at DESC`, [user.id]);
      return res.json(rows.map((r: any) => ({ id: r.id, user_id: r.user_id, product_id: r.product_id, quantity: r.quantity, added_at: r.added_at, product: cleanProduct({ id: r.product_id, name: r.name, description: r.description, flavor: r.flavor, price: r.price, mrp: r.mrp, discount_percent: r.discount_percent, stock: r.stock, image_url: r.image_url, nutrition_facts: r.nutrition_facts, category: r.category, rating: r.rating, created_at: r.product_created_at }) })));
    }
    if (route === '/cart' && req.method === 'POST') {
      const user = await requireUser(req, res); if (!user) return;
      const { product_id, quantity = 1 } = req.body || {};
      const existing = await query<any>('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?', [user.id, product_id]);
      if (existing[0]) {
        const newQuantity = Number(existing[0].quantity) + Number(quantity);
        await query('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQuantity, existing[0].id]);
        return res.json({ message: 'Cart updated', quantity: newQuantity });
      }
      const id = uuidv4();
      await query('INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)', [id, user.id, product_id, quantity]);
      return res.json({ message: 'Added to cart', item: { id, user_id: user.id, product_id, quantity, added_at: new Date().toISOString() } });
    }
    if (parts[0] === 'cart' && parts[1] === 'item' && parts[2] && req.method === 'DELETE') {
      const user = await requireUser(req, res); if (!user) return;
      await query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [parts[2], user.id]);
      return res.json({ message: 'Removed from cart' });
    }
    if (route === '/cart' && req.method === 'DELETE') {
      const user = await requireUser(req, res); if (!user) return;
      await query('DELETE FROM cart_items WHERE user_id = ?', [user.id]);
      return res.json({ message: 'Cart cleared' });
    }

    // WISHLIST
    if (route === '/wishlist' && req.method === 'GET') {
      const user = await requireUser(req, res); if (!user) return;
      const rows = await query<any>(`SELECT w.*, p.name, p.description, p.flavor, p.price, p.mrp, p.discount_percent, p.stock, p.image_url, p.nutrition_facts, p.category, p.rating, p.created_at AS product_created_at
        FROM wishlist w JOIN products p ON p.id = w.product_id WHERE w.user_id = ? ORDER BY w.added_at DESC`, [user.id]);
      return res.json(rows.map((r: any) => ({ id: r.id, user_id: r.user_id, product_id: r.product_id, added_at: r.added_at, product: cleanProduct({ id: r.product_id, name: r.name, description: r.description, flavor: r.flavor, price: r.price, mrp: r.mrp, discount_percent: r.discount_percent, stock: r.stock, image_url: r.image_url, nutrition_facts: r.nutrition_facts, category: r.category, rating: r.rating, created_at: r.product_created_at }) })));
    }
    if (route === '/wishlist' && req.method === 'POST') {
      const user = await requireUser(req, res); if (!user) return;
      const { product_id } = req.body || {};
      const existing = await query('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?', [user.id, product_id]);
      if (existing.length) return res.json({ message: 'Already in wishlist' });
      const id = uuidv4();
      await query('INSERT INTO wishlist (id, user_id, product_id) VALUES (?, ?, ?)', [id, user.id, product_id]);
      return res.json({ message: 'Added to wishlist', item: { id, user_id: user.id, product_id, added_at: new Date().toISOString() } });
    }
    if (parts[0] === 'wishlist' && parts[1] && req.method === 'DELETE') {
      const user = await requireUser(req, res); if (!user) return;
      await query('DELETE FROM wishlist WHERE product_id = ? AND user_id = ?', [parts[1], user.id]);
      return res.json({ message: 'Removed from wishlist' });
    }

    // ORDERS
    if (route === '/orders' && req.method === 'POST') {
      const user = await requireUser(req, res); if (!user) return;
      const { items, shipping_address, phone } = req.body || {};
      const total = (items || []).reduce((sum: number, item: any) => sum + Number(item.quantity) * Number(item.price), 0);
      const id = uuidv4();
      await query('INSERT INTO orders (id, user_id, items, total_amount, shipping_address, phone, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [id, user.id, JSON.stringify(items || []), total, shipping_address, phone, 'pending']);
      return res.json({ id, user_id: user.id, items: items || [], total_amount: total, shipping_address, phone, status: 'pending', payment_session_id: null, created_at: new Date().toISOString() });
    }
    if (route === '/orders' && req.method === 'GET') {
      const user = await requireUser(req, res); if (!user) return;
      const rows = await query<any>('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [user.id]);
      return res.json(rows.map(cleanOrder));
    }
    if (parts[0] === 'orders' && parts[1] && req.method === 'GET') {
      const user = await requireUser(req, res); if (!user) return;
      const rows = await query<any>('SELECT * FROM orders WHERE id = ? AND user_id = ?', [parts[1], user.id]);
      if (!rows[0]) return bad(res, 'Order not found', 404);
      return res.json(cleanOrder(rows[0]));
    }

    // REVIEWS
    if (parts[0] === 'reviews' && parts[1] && req.method === 'GET') {
      const rows = await query<any>('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [parts[1]]);
      return res.json(rows);
    }
    if (route === '/reviews' && req.method === 'POST') {
      const user = await requireUser(req, res); if (!user) return;
      const { product_id, rating, comment } = req.body || {};
      const id = uuidv4();
      await query('INSERT INTO reviews (id, product_id, user_id, user_name, rating, comment) VALUES (?, ?, ?, ?, ?, ?)', [id, product_id, user.id, user.name, rating, comment]);
      const avg = await query<any>('SELECT AVG(rating) AS avg_rating FROM reviews WHERE product_id = ?', [product_id]);
      await query('UPDATE products SET rating = ? WHERE id = ?', [Number(avg[0].avg_rating || 0).toFixed(1), product_id]);
      return res.json({ id, product_id, user_id: user.id, user_name: user.name, rating, comment, created_at: new Date().toISOString() });
    }

    // BLOG
    if (route === '/blog' && req.method === 'GET') {
      const rows = await query<any>('SELECT * FROM blog_posts ORDER BY created_at DESC');
      return res.json(rows);
    }
    if (parts[0] === 'blog' && parts[1] && req.method === 'GET') {
      const rows = await query<any>('SELECT * FROM blog_posts WHERE slug = ?', [parts[1]]);
      if (!rows[0]) return bad(res, 'Post not found', 404);
      return res.json(rows[0]);
    }

    // NEWSLETTER / CONTACT
    if (route === '/newsletter/subscribe' && req.method === 'POST') {
      const { email } = req.body || {};
      const existing = await query('SELECT id FROM newsletter_subscribers WHERE email = ?', [email]);
      if (existing.length) return res.json({ message: 'Already subscribed' });
      await query('INSERT INTO newsletter_subscribers (id, email) VALUES (?, ?)', [uuidv4(), email]);
      return res.json({ message: 'Subscribed successfully' });
    }
    if (route === '/contact' && req.method === 'POST') {
      const { name, email, message } = req.body || {};
      await query('INSERT INTO contact_messages (id, name, email, message) VALUES (?, ?, ?, ?)', [uuidv4(), name, email, message]);
      return res.json({ message: 'Message sent successfully' });
    }

    // RAZORPAY PAYMENT
    if (route === '/payment/checkout' && req.method === 'POST') {
      const user = await requireUser(req, res); if (!user) return;
      const { order_id } = req.body || {};
      const orders = await query<any>('SELECT * FROM orders WHERE id = ? AND user_id = ?', [order_id, user.id]);
      const order = orders[0];
      if (!order) return bad(res, 'Order not found', 404);
      const razorpayOrder = await createRazorpayOrder(Number(order.total_amount), order.id);
      await query('INSERT INTO payment_transactions (id, session_id, user_id, order_id, amount, currency, status, payment_status, metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [uuidv4(), razorpayOrder.id, user.id, order_id, Number(order.total_amount), 'INR', 'created', 'pending', JSON.stringify({ razorpay_order_id: razorpayOrder.id })]);
      await query('UPDATE orders SET payment_session_id = ?, status = ? WHERE id = ?', [razorpayOrder.id, 'payment_created', order_id]);
      return res.json({
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
        razorpay_order_id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: process.env.NEXT_PUBLIC_STORE_NAME || 'Store',
        description: `Order ${order_id}`,
        prefill: { name: user.name, email: user.email, contact: user.phone || '' },
      });
    }
    if (route === '/payment/verify' && req.method === 'POST') {
      const user = await requireUser(req, res); if (!user) return;
      const { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
      if (!order_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return bad(res, 'Missing Razorpay verification details');
      const orders = await query<any>('SELECT * FROM orders WHERE id = ? AND user_id = ?', [order_id, user.id]);
      if (!orders[0]) return bad(res, 'Order not found', 404);
      const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
      if (!isValid) return bad(res, 'Invalid Razorpay signature', 400);
      await query('UPDATE payment_transactions SET status = ?, payment_status = ?, metadata = ? WHERE session_id = ?', ['paid', 'paid', JSON.stringify({ razorpay_order_id, razorpay_payment_id }), razorpay_order_id]);
      await query('UPDATE orders SET status = ?, payment_session_id = ? WHERE id = ?', ['paid', razorpay_order_id, order_id]);
      await query('DELETE FROM cart_items WHERE user_id = ?', [user.id]);
      return res.json({ message: 'Payment verified', payment_status: 'paid', order_id });
    }
    if (parts[0] === 'payment' && parts[1] === 'status' && parts[2] && req.method === 'GET') {
      const user = await requireUser(req, res); if (!user) return;
      const rows = await query<any>('SELECT * FROM orders WHERE id = ? AND user_id = ?', [parts[2], user.id]);
      const order = rows[0];
      if (!order) return bad(res, 'Order not found', 404);
      return res.json({ status: order.status, payment_status: order.status === 'paid' ? 'paid' : 'pending', amount_total: Math.round(Number(order.total_amount) * 100), currency: 'INR' });
    }

    return methodNotAllowed(res);
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
}
