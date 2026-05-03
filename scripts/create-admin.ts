import { v4 as uuidv4 } from 'uuid';
import { query } from '../lib/db';
import bcrypt from 'bcryptjs';

async function main() {
  const name = process.env.ADMIN_NAME || 'Admin';
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'admin12345';
  const phone = process.env.ADMIN_PHONE || '';

  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await query<any>('SELECT id FROM users WHERE email = ?', [email]);

  if (existing[0]) {
    await query(
      'UPDATE users SET name = ?, phone = ?, password_hash = ?, is_admin = TRUE WHERE email = ?',
      [name, phone, passwordHash, email]
    );
    console.log(`Admin updated: ${email}`);
  } else {
    await query(
      'INSERT INTO users (id, name, email, phone, password_hash, is_admin) VALUES (?, ?, ?, ?, ?, TRUE)',
      [uuidv4(), name, email, phone, passwordHash]
    );
    console.log(`Admin created: ${email}`);
  }

  console.log(`Password: ${password}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
