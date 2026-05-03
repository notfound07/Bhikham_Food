import type { NextApiRequest } from 'next';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function createToken(user: { id: string; email: string; is_admin?: boolean }) {
  return jwt.sign({ user_id: user.id, email: user.email, is_admin: !!user.is_admin }, JWT_SECRET, { expiresIn: '30d' });
}

export function getBearerToken(req: NextApiRequest) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.split(' ')[1];
}

export async function getCurrentUser(req: NextApiRequest) {
  const token = getBearerToken(req);
  if (!token) return null;
  try {
    const payload: any = jwt.verify(token, JWT_SECRET);
    const users = await query<any>('SELECT id, name, email, phone, address, is_admin, created_at FROM users WHERE id = ?', [payload.user_id]);
    return users[0] || null;
  } catch {
    return null;
  }
}
