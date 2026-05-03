import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from '@/lib/router';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const getStatusIcon = (status) => {
  switch (status) {
    case 'paid':
      return <CheckCircle className="h-5 w-5 text-accent" />;
    case 'pending':
      return <Clock className="h-5 w-5 text-muted-foreground" />;
    default:
      return <XCircle className="h-5 w-5 text-destructive" />;
  }
};

const OrderCard = ({ order, index }) => (
  <motion.div
    className="bg-card rounded-xl p-6 border border-border shadow-soft"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    data-testid="order-card"
  >
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-sm text-muted-foreground mb-1">Order ID</p>
        <p className="font-mono font-semibold">{order.id.slice(0, 8)}</p>
      </div>
      <div className="flex items-center gap-2">
        {getStatusIcon(order.status)}
        <span className="text-sm font-medium capitalize">{order.status}</span>
      </div>
    </div>

    <div className="mb-4">
      <p className="text-sm text-muted-foreground mb-2">Items</p>
      <div className="space-y-2">
        {order.items.map((item, idx) => (
          <div key={`${order.id}-item-${item.product_id || idx}`} className="flex justify-between text-sm">
            <span>{item.name} × {item.quantity}</span>
            <span className="font-semibold">₹{Number(item.price * item.quantity).toLocaleString('en-IN')}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="flex justify-between items-center pt-4 border-t border-border">
      <div>
        <p className="text-sm text-muted-foreground">Order Date</p>
        <p className="font-medium">{new Date(order.created_at).toLocaleDateString()}</p>
      </div>
      <div className="text-right">
        <p className="text-sm text-muted-foreground">Total</p>
        <p className="text-2xl font-bold text-primary" data-testid="order-total">
          ₹{Number(order.total_amount || 0).toLocaleString('en-IN')}
        </p>
      </div>
    </div>
  </motion.div>
);

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, getAuthHeader } = useAuth();
  const navigate = useNavigate();

  const fetchOrders = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/orders`, {
        headers: getAuthHeader()
      });
      setOrders(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch orders:', error);
      }
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeader]);

  useEffect(() => {
    if (!user) {
      toast.error('Please login to view orders');
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [user, fetchOrders, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading">
        <p className="text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-background py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center" data-testid="no-orders">
          <Package className="h-24 w-24 mx-auto text-muted mb-8" />
          <h2 className="text-3xl font-serif font-bold mb-4">No Orders Yet</h2>
          <p className="text-muted-foreground mb-8">
            You haven't placed any orders yet.
          </p>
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
          data-testid="orders-title"
        >
          My Orders
        </motion.h1>

        <div className="space-y-6">
          {orders.map((order, index) => (
            <OrderCard key={order.id} order={order} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;
