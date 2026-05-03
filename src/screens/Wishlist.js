import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Heart, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useNavigate, Link } from '@/lib/router';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const WishlistItem = ({ item, index, onRemove, onAddToCart }) => (
  <motion.div
    className="bg-card rounded-xl overflow-hidden border border-border shadow-soft"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    data-testid="wishlist-item"
  >
    <Link to={`/product/${item.product.id}`}>
      <img
        src={item.product.image_url}
        alt={item.product.name}
        className="w-full h-48 object-cover"
      />
    </Link>

    <div className="p-4">
      <Link to={`/product/${item.product.id}`}>
        <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors">
          {item.product.name}
        </h3>
      </Link>
      <p className="text-2xl font-bold text-primary mb-4">₹{Number(item.product.price || 0).toLocaleString('en-IN')}</p>

      <div className="flex gap-2">
        <Button
          onClick={() => onAddToCart(item.product.id)}
          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-full"
          data-testid="add-to-cart-button"
        >
          Add to Cart
        </Button>
        <Button
          onClick={() => onRemove(item.product.id)}
          variant="outline"
          size="icon"
          className="rounded-full hover:bg-destructive hover:text-destructive-foreground"
          data-testid="remove-from-wishlist-button"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  </motion.div>
);

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, getAuthHeader } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const fetchWishlist = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/wishlist`, {
        headers: getAuthHeader()
      });
      setWishlist(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch wishlist:', error);
      }
    } finally {
      setLoading(false);
    }
  }, [getAuthHeader]);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to view wishlist');
      navigate('/login');
      return;
    }
    fetchWishlist();
  }, [user, fetchWishlist, navigate]);

  const handleRemove = async (productId) => {
    try {
      await axios.delete(`${API}/wishlist/${productId}`, {
        headers: getAuthHeader()
      });
      toast.success('Removed from wishlist');
      fetchWishlist();
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      await addToCart(productId);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading">
        <p className="text-muted-foreground">Loading wishlist...</p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-background py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center" data-testid="empty-wishlist">
          <Heart className="h-24 w-24 mx-auto text-muted mb-8" />
          <h2 className="text-3xl font-serif font-bold mb-4">Your Wishlist is Empty</h2>
          <p className="text-muted-foreground mb-8">
            Save your favorite products here!
          </p>
          <Link to="/shop">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-6" data-testid="shop-now-button">
              Shop Now
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1
          className="text-4xl font-serif font-bold mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          data-testid="wishlist-title"
        >
          My Wishlist
        </motion.h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item, index) => (
            <WishlistItem
              key={item.id}
              item={item}
              index={index}
              onRemove={handleRemove}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
