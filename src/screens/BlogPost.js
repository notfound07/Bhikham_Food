import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from '@/lib/router';
import { motion } from 'framer-motion';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';
import { toast } from 'sonner';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const BlogPost = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPost = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/blog/${slug}`);
      setPost(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch blog post:', error);
      }
      toast.error('Blog post not found');
      navigate('/blog');
    } finally {
      setLoading(false);
    }
  }, [slug, navigate]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen bg-background py-12">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/blog')}
          className="mb-8 hover:-translate-x-1 transition-transform"
          data-testid="back-button"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Blog
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <img
            src={post.image_url}
            alt={post.title}
            className="w-full h-[400px] object-cover rounded-2xl shadow-2xl mb-8"
          />

          <div className="flex items-center gap-6 text-muted-foreground mb-6">
            <div className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              {new Date(post.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
            <div className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              {post.author}
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-foreground mb-8" data-testid="post-title">
            {post.title}
          </h1>

          <div className="prose prose-lg max-w-none">
            <p className="text-lg text-foreground leading-relaxed whitespace-pre-line">
              {post.content}
            </p>
          </div>
        </motion.div>
      </article>
    </div>
  );
};

export default BlogPost;
