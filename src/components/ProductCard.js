import React from 'react';
import { Link } from '@/lib/router';
import { motion } from 'framer-motion';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { Button } from './ui/button';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user, getAuthHeader } = useAuth();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }
    try {
      await addToCart(product.id);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  const handleAddToWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to add items to wishlist');
      return;
    }
    try {
      await axios.post(`${API}/wishlist`, { product_id: product.id }, {
        headers: getAuthHeader()
      });
      toast.success('Added to wishlist!');
    } catch (error) {
      toast.error('Failed to add to wishlist');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
      data-testid="product-card"
    >
      <Link to={`/product/${product.id}`} className="block group">
        <div className="bg-card rounded-xl overflow-hidden border border-border shadow-soft hover:shadow-xl transition-shadow">
          <div className="relative overflow-hidden aspect-square">
            <motion.img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            />
            <button
              onClick={handleAddToWishlist}
              className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-accent hover:text-accent-foreground transition-colors"
              data-testid="add-to-wishlist-button"
            >
              <Heart className="h-5 w-5" />
            </button>
          </div>

          <div className="p-5">
            <div className="flex items-center mb-2">
              <div className="flex items-center">
                <Star className="h-4 w-4 fill-accent text-accent" />
                <span className="ml-1 text-sm font-medium">{product.rating}</span>
              </div>
              <span className="ml-2 text-xs text-muted-foreground">{product.flavor}</span>
            </div>

            <h3 className="font-serif text-lg font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
              {product.name}
            </h3>

            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
              {product.description}
            </p>

            <div className="flex items-center justify-between">
              <div><div className="text-sm text-muted-foreground line-through">{product.mrp && Number(product.mrp) > Number(product.price) ? `₹${Number(product.mrp).toLocaleString('en-IN')}` : ''}</div><span className="text-2xl font-bold text-primary">₹{Number(product.price || 0).toLocaleString('en-IN')}</span>{product.discount_percent ? <span className="ml-2 text-xs text-accent font-semibold">{product.discount_percent}% OFF</span> : null}</div>
              <Button
                onClick={handleAddToCart}
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 hover:-translate-y-1 transition-transform"
                data-testid="add-to-cart-button"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add
              </Button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;