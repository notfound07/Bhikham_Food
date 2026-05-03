import React, { useEffect, useState, useCallback } from 'react';
import { Link } from '@/lib/router';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import ProductCard from '../components/ProductCard';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const benefits = [
  { id: 'protein', icon: '💪', title: 'High Protein', description: '9.7g protein per 100g' },
  { id: 'calories', icon: '🔥', title: 'Low Calories', description: 'Only 347 calories per 100g' },
  { id: 'gluten', icon: '🌾', title: 'Gluten-Free', description: 'Perfect for all diets' },
  { id: 'heart', icon: '❤️', title: 'Heart Healthy', description: 'Low fat & cholesterol' },
];

const testimonials = [
  {
    id: 'sarah',
    name: 'Sarah Johnson',
    rating: 5,
    comment: 'Absolutely love these! Perfect guilt-free snacking option.',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah'
  },
  {
    id: 'michael',
    name: 'Michael Chen',
    rating: 5,
    comment: 'The peri peri flavor is amazing. My new favorite snack!',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael'
  },
  {
    id: 'emily',
    name: 'Emily Davis',
    rating: 5,
    comment: 'Great quality and fast delivery. Highly recommended!',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily'
  },
];

const BenefitCard = ({ benefit, index }) => (
  <motion.div
    className="bg-card rounded-xl p-8 text-center border border-border shadow-soft hover:shadow-xl transition-shadow"
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    whileHover={{ y: -8 }}
  >
    <div className="text-5xl mb-4">{benefit.icon}</div>
    <h3 className="text-xl font-semibold mb-2 text-foreground">{benefit.title}</h3>
    <p className="text-muted-foreground">{benefit.description}</p>
  </motion.div>
);

const TestimonialCard = ({ testimonial, index }) => (
  <motion.div
    className="bg-card rounded-xl p-8 border border-border shadow-soft"
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
  >
    <div className="flex items-center mb-4">
      <img
        src={testimonial.image}
        alt={testimonial.name}
        className="w-12 h-12 rounded-full mr-4"
      />
      <div>
        <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star 
              key={`${testimonial.id}-star-${i}`} 
              className={`h-4 w-4 ${i <= testimonial.rating ? 'fill-accent text-accent' : 'text-muted'}`} 
            />
          ))}
        </div>
      </div>
    </div>
    <p className="text-muted-foreground italic">"{testimonial.comment}"</p>
  </motion.div>
);

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [email, setEmail] = useState('');
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);

  const fetchFeaturedProducts = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/products?sort=rating`);
      setFeaturedProducts(response.data.slice(0, 4));
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch products:', error);
      }
    }
  }, []);

  useEffect(() => {
    fetchFeaturedProducts();
  }, [fetchFeaturedProducts]);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/newsletter/subscribe`, { email });
      toast.success('Successfully subscribed to newsletter!');
      setEmail('');
    } catch (error) {
      toast.error('Failed to subscribe');
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] md:h-[700px] overflow-hidden grain-texture" data-testid="hero-section">
        <motion.div className="absolute inset-0 parallax-bg" style={{ y }}>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1758787414033-b2070e2ec007?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2ODl8MHwxfHNlYXJjaHw0fHxsb3R1cyUyMGZsb3dlciUyMHBvbmQlMjBmYXJtJTIwbmF0dXJlJTIwbGFuZHNjYXBlfGVufDB8fHx8MTc3Mzc4MDIwNXww&ixlib=rb-4.1.0&q=85')`
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/50" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
          <div className="max-w-2xl">
            <motion.h1
              className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-primary-foreground mb-6 leading-none"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Healthy Snacking Starts Here
            </motion.h1>

            <motion.p
              className="text-lg sm:text-xl text-primary-foreground/90 mb-8 leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Premium organic makhana, handpicked from the finest lotus ponds. 
              Experience the perfect blend of health and taste.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Link to="/shop">
                <Button
                  className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 py-6 rounded-full hover:-translate-y-1 transition-transform shadow-lg"
                  data-testid="shop-now-button"
                >
                  Shop Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>
          </div>

          <motion.div
            className="hidden lg:block absolute right-20 bottom-10"
            initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <img
              src="https://images.unsplash.com/photo-1710421576768-ff985fa63b60?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwxfHxib3dsJTIwb2YlMjBtYWtoYW5hJTIwZm94JTIwbnV0cyUyMG9yZ2FuaWMlMjBoZWFsdGh5JTIwc25hY2t8ZW58MHx8fHwxNzczNzgwMjA1fDA&ixlib=rb-4.1.0&q=85"
              alt="Makhana Bowl"
              className="w-80 h-80 object-cover rounded-3xl shadow-2xl"
            />
          </motion.div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 bg-background" data-testid="featured-products-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-4">
              Featured Products
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover our most popular flavors, loved by health-conscious snackers everywhere
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/shop">
              <Button
                variant="outline"
                className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-full px-8 py-6 text-lg hover:-translate-y-1 transition-transform"
                data-testid="view-all-products-button"
              >
                View All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-muted" data-testid="benefits-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-4">
              Why Choose Makhana?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Nature's perfect snack, packed with nutrients and benefits
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <BenefitCard key={benefit.id} benefit={benefit} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-background" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-4">
              What Our Customers Say
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join thousands of happy customers who have made the healthy switch
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 bg-primary text-primary-foreground" data-testid="newsletter-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-serif font-bold mb-4">
              Join Our Newsletter
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Get exclusive offers, health tips, and new flavor alerts delivered to your inbox
            </p>

            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 bg-white text-foreground border-none rounded-full px-6 py-6"
                data-testid="newsletter-email-input"
              />
              <Button
                type="submit"
                className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-8 py-6 hover:-translate-y-1 transition-transform"
                data-testid="newsletter-submit-button"
              >
                Subscribe
              </Button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
