import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from '@/lib/router';
import { motion } from 'framer-motion';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const PAYMENT_STATUS = {
  CHECKING: 'checking',
  SUCCESS: 'success',
  ERROR: 'error',
  TIMEOUT: 'timeout',
  EXPIRED: 'expired'
};

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id') || searchParams.get('session_id');
  const [paymentStatus, setPaymentStatus] = useState(PAYMENT_STATUS.CHECKING);
  const navigate = useNavigate();
  const { getAuthHeader } = useAuth();

  const checkPaymentStatus = useCallback(async (attemptCount = 0) => {
    const maxAttempts = 5;
    const pollInterval = 1500;

    if (attemptCount >= maxAttempts) {
      setPaymentStatus(PAYMENT_STATUS.TIMEOUT);
      return;
    }

    try {
      const response = await axios.get(`${API}/payment/status/${orderId}`, {
        headers: getAuthHeader()
      });

      if (response.data.payment_status === 'paid') {
        setPaymentStatus(PAYMENT_STATUS.SUCCESS);
      } else if (response.data.status === 'expired') {
        setPaymentStatus(PAYMENT_STATUS.EXPIRED);
      } else {
        setTimeout(() => checkPaymentStatus(attemptCount + 1), pollInterval);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error checking payment status:', error);
      }
      setPaymentStatus(PAYMENT_STATUS.ERROR);
    }
  }, [orderId, getAuthHeader]);

  useEffect(() => {
    if (orderId) {
      checkPaymentStatus();
    } else {
      setPaymentStatus(PAYMENT_STATUS.ERROR);
    }
  }, [orderId, checkPaymentStatus]);

  const renderContent = () => {
    switch (paymentStatus) {
      case PAYMENT_STATUS.CHECKING:
        return (
          <div data-testid="payment-checking">
            <Loader2 className="h-20 w-20 mx-auto text-primary animate-spin mb-6" />
            <h2 className="text-2xl font-serif font-bold mb-4">Processing Payment...</h2>
            <p className="text-muted-foreground">Please wait while we confirm your payment</p>
          </div>
        );

      case PAYMENT_STATUS.SUCCESS:
        return (
          <div data-testid="payment-success">
            <div className="bg-accent/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-6">
              <CheckCircle className="h-16 w-16 text-accent" />
            </div>
            <h2 className="text-3xl font-serif font-bold mb-4 text-foreground">
              Payment Successful!
            </h2>
            <p className="text-muted-foreground mb-8">
              Thank you for your order. Your Razorpay payment has been verified successfully.
            </p>
            <div className="space-y-4">
              <Button
                onClick={() => navigate('/orders')}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6"
                data-testid="view-orders-button"
              >
                View My Orders
              </Button>
              <Button
                onClick={() => navigate('/shop')}
                variant="outline"
                className="w-full rounded-full py-6"
                data-testid="continue-shopping-button"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        );

      default:
        return (
          <div data-testid="payment-error">
            <div className="bg-destructive/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-6">
              <span className="text-5xl">❌</span>
            </div>
            <h2 className="text-3xl font-serif font-bold mb-4 text-foreground">
              Payment {paymentStatus === PAYMENT_STATUS.EXPIRED ? 'Expired' : 'Failed'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {paymentStatus === PAYMENT_STATUS.TIMEOUT 
                ? 'Payment verification timed out. Please check your orders page for confirmation.'
                : 'There was an issue processing your payment. Please try again.'}
            </p>
            <Button
              onClick={() => navigate('/cart')}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6"
              data-testid="return-to-cart-button"
            >
              Return to Cart
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-12 px-4">
      <motion.div
        className="max-w-md w-full text-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {renderContent()}
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;
