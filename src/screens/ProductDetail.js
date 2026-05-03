import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from '@/lib/router';
import { motion } from 'framer-motion';
import { ShoppingCart, Star, Minus, Plus, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Separator } from '../components/ui/separator';
import { Textarea } from '../components/ui/textarea';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const StarRating = ({ rating, onSelect, interactive = false }) => {
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={`star-${star}`}
          type="button"
          onClick={() => interactive && onSelect(star)}
          className={interactive ? "focus:outline-none" : "cursor-default"}
          disabled={!interactive}
          data-testid={interactive ? `rating-${star}` : undefined}
        >
          <Star
            className={`h-8 w-8 ${star <= rating ? 'fill-accent text-accent' : 'text-muted'}`}
          />
        </button>
      ))}
    </div>
  );
};

const NutritionFacts = ({ nutrition }) => (
  <div className="bg-muted rounded-xl p-6 mb-8">
    <h3 className="font-semibold text-lg mb-4">Nutrition Facts (per 100g)</h3>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="text-sm text-muted-foreground">Calories</p>
        <p className="font-semibold">{nutrition.calories}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Protein</p>
        <p className="font-semibold">{nutrition.protein}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Carbs</p>
        <p className="font-semibold">{nutrition.carbs}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Fat</p>
        <p className="font-semibold">{nutrition.fat}</p>
      </div>
    </div>
  </div>
);

const ReviewCard = ({ review }) => (
  <div className="bg-card rounded-xl p-6 border border-border" data-testid="review-card">
    <div className="flex items-center mb-3">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={`review-star-${review.id}-${i}`}
            className={`h-4 w-4 ${i <= review.rating ? 'fill-accent text-accent' : 'text-muted'}`}
          />
        ))}
      </div>
      <span className="ml-3 font-semibold">{review.user_name}</span>
      <span className="ml-3 text-sm text-muted-foreground">
        {new Date(review.created_at).toLocaleDateString()}
      </span>
    </div>
    <p className="text-muted-foreground">{review.comment}</p>
  </div>
);

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { user, getAuthHeader } = useAuth();

const fetchProduct = useCallback(async () => {
  if (!id) return;

  try {
    setLoading(true);

    const response = await axios.get(`${API}/products/${id}`);
    setProduct(response.data);
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to fetch product:', error);
    }

    setProduct(null);
    toast.error('Product not found');
  } finally {
    setLoading(false);
  }
}, [id]);

  const fetchReviews = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/reviews/${id}`);
      setReviews(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch reviews:', error);
      }
    }
  }, [id]);

  useEffect(() => {
  if (!id) return;

  fetchProduct();
  fetchReviews();
}, [id, fetchProduct, fetchReviews]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    try {
      await addToCart(product.id, quantity);
      toast.success(`Added ${quantity} item(s) to cart!`);
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to submit a review');
      navigate('/login');
      return;
    }
    try {
      await axios.post(`${API}/reviews`, {
        product_id: product.id,
        rating,
        comment
      }, { headers: getAuthHeader() });
      toast.success('Review submitted successfully!');
      setComment('');
      setRating(5);
      fetchReviews();
      fetchProduct();
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

if (!product) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h2 className="text-2xl font-bold">Product not found</h2>
      <p className="text-muted-foreground">This product may have been removed or the link is incorrect.</p>
      <Button onClick={() => navigate('/shop')}>Back to Shop</Button>
    </div>
  );
}

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/shop')}
          className="mb-8 hover:-translate-x-1 transition-transform"
          data-testid="back-button"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Shop
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full rounded-2xl shadow-2xl"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center mb-4">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={`product-star-${i}`}
                    className={`h-5 w-5 ${i <= Math.floor(product.rating) ? 'fill-accent text-accent' : 'text-muted'}`}
                  />
                ))}
                <span className="ml-2 text-lg font-medium">{product.rating}</span>
              </div>
              <span className="ml-4 text-muted-foreground">({reviews.length} reviews)</span>
            </div>

            <h1 className="text-4xl font-serif font-bold text-foreground mb-4" data-testid="product-name">
              {product.name}
            </h1>

            <div className="mb-6" data-testid="product-price">
              {product.mrp && Number(product.mrp) > Number(product.price) && (
                <p className="text-lg text-muted-foreground line-through">
                  ₹{Number(product.mrp).toLocaleString('en-IN')}
                </p>
              )}
              <p className="text-3xl font-bold text-primary">
                ₹{Number(product.price || 0).toLocaleString('en-IN')}
                {product.discount_percent ? <span className="ml-3 text-sm text-accent font-semibold">{product.discount_percent}% OFF</span> : null}
              </p>
            </div>

            <p className="text-lg text-muted-foreground mb-8">
              {product.description}
            </p>

{product.nutrition_facts && (
  <NutritionFacts nutrition={product.nutrition_facts} />
)}

            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center border border-border rounded-full">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="rounded-full"
                  data-testid="decrease-quantity"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="px-6 font-semibold" data-testid="quantity">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  className="rounded-full"
                  data-testid="increase-quantity"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-lg hover:-translate-y-1 transition-transform"
                data-testid="add-to-cart-button"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Stock:</span> {product.stock} units available
            </p>
          </motion.div>
        </div>

        <Separator className="my-16" />

        <div className="max-w-4xl">
          <h2 className="text-3xl font-serif font-bold mb-8">Customer Reviews</h2>

          {user && (
            <form onSubmit={handleSubmitReview} className="bg-card rounded-xl p-6 mb-8 border border-border shadow-soft">
              <h3 className="font-semibold text-lg mb-4">Write a Review</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Rating</label>
                <StarRating rating={rating} onSelect={setRating} interactive />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Comment</label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={4}
                  required
                  data-testid="review-comment"
                />
              </div>

              <Button
                type="submit"
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8"
                data-testid="submit-review-button"
              >
                Submit Review
              </Button>
            </form>
          )}

          <div className="space-y-6">
            {reviews.length === 0 ? (
              <p className="text-muted-foreground text-center py-8" data-testid="no-reviews">
                No reviews yet. Be the first to review!
              </p>
            ) : (
              reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
