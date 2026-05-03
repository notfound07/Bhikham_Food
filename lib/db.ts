import mysql from 'mysql2/promise';

const globalForMysql = global as unknown as { mysqlPool?: mysql.Pool };

export const pool = globalForMysql.mysqlPool || mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'ecommerce_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: true,
  timezone: 'Z'
});

if (process.env.NODE_ENV !== 'production') globalForMysql.mysqlPool = pool;

export async function query<T = any>(sql: string, params?: any): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

export function parseJsonFields<T extends Record<string, any>>(row: T, fields: string[]) {
  for (const field of fields) {
    if (row[field] && typeof row[field] === 'string') {
      try { row[field] = JSON.parse(row[field]); } catch {}
    }
  }
  return row;
}
