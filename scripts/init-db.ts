import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    multipleStatements: true
  });
  const sql = fs.readFileSync(path.join(process.cwd(), 'database.sql'), 'utf8');
  await connection.query(sql);
  await connection.end();
  console.log('MySQL database/tables created.');
}
main().catch((err) => { console.error(err); process.exit(1); });
