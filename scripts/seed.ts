import { v4 as uuidv4 } from 'uuid';
import { query } from '../lib/db';

const image = 'https://images.unsplash.com/photo-1710421576768-ff985fa63b60?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwxfHxib3dsJTIwb2YlMjBtYWtoYW5hJTIwZm94JTIwbnV0cyUyMG9yZ2FuaWMlMjBoZWFsdGh5JTIwc25hY2t8ZW58MHx8fHwxNzczNzgwMjA1fDA&ixlib=rb-4.1.0&q=85';

async function main() {
  const existing = await query<any>('SELECT COUNT(*) AS count FROM products');
  if (Number(existing[0].count) > 0) { console.log('Products already seeded.'); return; }
  const products = [
    ['Sea Salt Makhana','Lightly roasted makhana with a touch of Himalayan sea salt. Perfect for guilt-free snacking anytime.','Sea Salt',12.99,100,4.8],
    ['Peri Peri Makhana','Spicy peri peri flavored makhana for those who love a kick. Crunchy and addictive!','Peri Peri',13.99,100,4.7],
    ['Cream & Onion Makhana','Classic cream and onion flavor meets healthy makhana. Smooth, savory, and satisfying.','Cream & Onion',13.49,100,4.6],
    ['Caramel Makhana','Sweet caramel-coated makhana for a healthy dessert alternative. Naturally sweet and crunchy.','Caramel',14.99,100,4.9],
    ['Masala Makhana','Traditional Indian masala spices blended with premium makhana. Bold and flavorful.','Masala',12.99,100,4.7],
    ['Cheese Makhana','Cheesy goodness meets healthy snacking. Rich, creamy, and incredibly delicious.','Cheese',14.49,100,4.8]
  ];
  for (const p of products) {
    await query('INSERT INTO products (id, name, description, flavor, price, stock, image_url, nutrition_facts, category, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [uuidv4(), p[0], p[1], p[2], p[3], p[4], image, JSON.stringify({ calories: 350, protein: '9.7g', carbs: '77g', fat: '0.3g', fiber: '14.5g' }), 'makhana', p[5]]);
  }
  const blogs = [
    ['10 Amazing Health Benefits of Makhana','health-benefits-of-makhana','Makhana, also known as fox nuts or lotus seeds, is a superfood packed with nutrients. Discover the incredible health benefits including high protein content, weight management support, heart health, and more. Perfect for diabetics and those looking for healthy snacking options.'],
    ['How Makhana Helps in Weight Loss','makhana-weight-loss','Looking to shed some pounds? Makhana is your perfect snacking companion. With low calories, high fiber, and protein content, makhana keeps you full longer while providing essential nutrients.'],
    ['The Journey from Lotus Pond to Your Snack Bowl','makhana-journey','Ever wondered how makhana is made? Take a journey from lotus ponds through harvesting and processing to the crunchy snacks you love.']
  ];
  for (const b of blogs) await query('INSERT INTO blog_posts (id, title, slug, content, image_url, author) VALUES (?, ?, ?, ?, ?, ?)', [uuidv4(), b[0], b[1], b[2], image, 'Makhana Valley Team']);
  console.log('Seed data inserted.');
}
main().catch((err) => { console.error(err); process.exit(1); });
