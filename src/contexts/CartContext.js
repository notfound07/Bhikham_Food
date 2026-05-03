import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user, getAuthHeader } = useAuth();

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/cart`, {
        headers: getAuthHeader()
      });
      setCart(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch cart:', error);
      }
    } finally {
      setLoading(false);
    }
  }, [getAuthHeader]);

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart([]);
    }
  }, [user, fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      await axios.post(`${API}/cart`, { product_id: productId, quantity }, {
        headers: getAuthHeader()
      });
      await fetchCart();
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to add to cart:', error);
      }
      throw error;
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await axios.delete(`${API}/cart/item/${itemId}`, {
        headers: getAuthHeader()
      });
      await fetchCart();
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to remove from cart:', error);
      }
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete(`${API}/cart`, {
        headers: getAuthHeader()
      });
      setCart([]);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to clear cart:', error);
      }
      throw error;
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, removeFromCart, clearCart, fetchCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};
