import React from 'react';
import { Link, useNavigate } from '@/lib/router';
import { motion } from 'framer-motion';
import { Trash2, ShoppingBag } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Separator } from '../components/ui/separator';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const CartItemRow = ({ item, onRemove }) => (
  <div className="flex gap-6">
    <img
      src={item.product.image_url}
      alt={item.product.name}
      className="w-24 h-24 rounded-lg object-cover"
    />

    <div className="flex-1">
      <Link to={`/product/${item.product.id}`}>
        <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors">
          {item.product.name}
        </h3>
      </Link>
      <p className="text-muted-foreground text-sm mb-2">{item.product.flavor}</p>
      <p className="text-primary font-bold text-xl">₹{Number(item.product.price || 0).toLocaleString('en-IN')}</p>
    </div>

    <div className="flex flex-col items-end justify-between">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onRemove(item.id)}
        className="hover:bg-destructive hover:text-destructive-foreground"
        data-testid="remove-item-button"
      >
        <Trash2 className="h-5 w-5" />
      </Button>

      <div className="text-right">
        <p className="text-sm text-muted-foreground mb-1">Quantity</p>
        <p className="font-semibold" data-testid="item-quantity">{item.quantity}</p>
        <p className="text-sm font-bold mt-2" data-testid="item-total">
          ₹{Number(item.product.price * item.quantity).toLocaleString('en-IN')}
        </p>
      </div>
    </div>
  </div>
);

const OrderSummary = ({ cartTotal, onCheckout }) => (
  <motion.div
    className="bg-card rounded-xl p-6 border border-border shadow-soft sticky top-24"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay: 0.3 }}
  >
    <h2 className="text-2xl font-serif font-bold mb-6">Order Summary</h2>

    <div className="space-y-3 mb-6">
      <div className="flex justify-between">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-semibold" data-testid="subtotal">₹{Number(cartTotal || 0).toLocaleString('en-IN')}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">Shipping</span>
        <span className="font-semibold text-accent">FREE</span>
      </div>
      <Separator />
      <div className="flex justify-between text-xl">
        <span className="font-bold">Total</span>
        <span className="font-bold text-primary" data-testid="total">₹{Number(cartTotal || 0).toLocaleString('en-IN')}</span>
      </div>
    </div>

    <Button
      onClick={onCheckout}
      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-lg hover:-translate-y-1 transition-transform"
      data-testid="checkout-button"
    >
      Proceed to Checkout
    </Button>

    <Link to="/shop">
      <Button
        variant="outline"
        className="w-full mt-4 rounded-full"
        data-testid="continue-shopping-link"
      >
        Continue Shopping
      </Button>
    </Link>
  </motion.div>
);

const Cart = () => {
  const { cart, removeFromCart, cartTotal, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleRemove = async (itemId) => {
    try {
      await removeFromCart(itemId);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleCheckout = () => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading">
        <p className="text-muted-foreground">Loading cart...</p>
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-background py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center" data-testid="empty-cart">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <ShoppingBag className="h-24 w-24 mx-auto text-muted mb-8" />
            <h2 className="text-3xl font-serif font-bold mb-4">Your Cart is Empty</h2>
            <p className="text-muted-foreground mb-8">
              Looks like you haven't added anything to your cart yet.
            </p>
            <Link to="/shop">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-6" data-testid="continue-shopping-button">
                Continue Shopping
              </Button>
            </Link>
          </motion.div>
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
          data-testid="cart-title"
        >
          Shopping Cart
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {cart.map((item, index) => (
                <motion.div
                  key={item.id}
                  className="bg-card rounded-xl p-6 border border-border shadow-soft"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  data-testid="cart-item"
                >
                  <CartItemRow item={item} onRemove={handleRemove} />
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <OrderSummary cartTotal={cartTotal} onCheckout={handleCheckout} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
