import React, { useState, useEffect } from 'react';
import { useNavigate } from '@/lib/router';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Separator } from '../components/ui/separator';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

function money(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const OrderSummary = ({ cart, cartTotal }) => (
  <motion.div
    className="bg-card rounded-xl p-6 border border-border shadow-soft sticky top-24"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay: 0.4 }}
  >
    <h2 className="text-2xl font-serif font-bold mb-6">Order Summary</h2>

    <div className="space-y-4 mb-6">
      {cart.map((item) => (
        <div key={item.id} className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            {item.product.name} × {item.quantity}
          </span>
          <span className="font-semibold">
            {money(item.product.price * item.quantity)}
          </span>
        </div>
      ))}
    </div>

    <Separator className="my-4" />

    <div className="space-y-3">
      <div className="flex justify-between">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-semibold">{money(cartTotal)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">Shipping</span>
        <span className="font-semibold text-accent">FREE</span>
      </div>
      <Separator />
      <div className="flex justify-between text-xl">
        <span className="font-bold">Total</span>
        <span className="font-bold text-primary" data-testid="order-total">
          {money(cartTotal)}
        </span>
      </div>
    </div>
  </motion.div>
);

const Checkout = () => {
  const [shippingAddress, setShippingAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const { cart, cartTotal, clearCart } = useCart();
  const { user, getAuthHeader } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
      return;
    }
    if (!cart || cart.length === 0) {
      toast.error('Your cart is empty');
      navigate('/cart');
    }
  }, [user, cart, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Razorpay checkout failed to load. Please check internet connection.');
        setLoading(false);
        return;
      }

      const orderItems = cart.map(item => ({
        product_id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity
      }));

      const orderResponse = await axios.post(`${API}/orders`, {
        items: orderItems,
        shipping_address: shippingAddress,
        phone: phone
      }, { headers: getAuthHeader() });

      const order = orderResponse.data;

      const checkoutResponse = await axios.post(`${API}/payment/checkout`, {
        order_id: order.id
      }, { headers: getAuthHeader() });

      const paymentData = checkoutResponse.data;

      const options = {
        key: paymentData.key_id,
        amount: paymentData.amount,
        currency: paymentData.currency || 'INR',
        name: paymentData.name,
        description: paymentData.description,
        order_id: paymentData.razorpay_order_id,
        prefill: paymentData.prefill,
        theme: { color: '#111827' },
        handler: async function (response) {
          await axios.post(`${API}/payment/verify`, {
            order_id: order.id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }, { headers: getAuthHeader() });
          try { await clearCart(); } catch (_) {}
          navigate(`/payment-success?order_id=${order.id}`);
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast.error('Payment cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Checkout error:', error);
      }
      toast.error(error?.response?.data?.message || error.message || 'Failed to process checkout');
      setLoading(false);
    }
  };

  if (!cart || cart.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1
          className="text-4xl font-serif font-bold mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          data-testid="checkout-title"
        >
          Checkout
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div
              className="bg-card rounded-xl p-8 border border-border shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h2 className="text-2xl font-serif font-bold mb-6">Shipping Information</h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={user?.name || ''}
                    disabled
                    className="mt-1 bg-muted"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={user?.email || ''}
                    disabled
                    className="mt-1 bg-muted"
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="Enter your phone number"
                    className="mt-1"
                    data-testid="phone-input"
                  />
                </div>

                <div>
                  <Label htmlFor="address">Shipping Address</Label>
                  <Textarea
                    id="address"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    required
                    placeholder="Enter your complete shipping address"
                    rows={4}
                    className="mt-1"
                    data-testid="address-input"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-lg"
                  data-testid="place-order-button"
                >
                  {loading ? 'Processing...' : 'Place Order & Pay with Razorpay'}
                </Button>
              </form>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <OrderSummary cart={cart} cartTotal={cartTotal} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
