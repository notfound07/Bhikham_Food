import React, { useEffect, useState, useCallback } from 'react';
import { Link } from '@/lib/router';
import { motion } from 'framer-motion';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

const BlogCard = ({ post, index }) => (
  <motion.article
    className="bg-card rounded-xl overflow-hidden border border-border shadow-soft hover:shadow-xl transition-shadow"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    whileHover={{ y: -8 }}
    data-testid="blog-post-card"
  >
    <Link to={`/blog/${post.slug}`}>
      <img
        src={post.image_url}
        alt={post.title}
        className="w-full h-48 object-cover"
      />
    </Link>

    <div className="p-6">
      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
        <div className="flex items-center">
          <Calendar className="h-4 w-4 mr-1" />
          {new Date(post.created_at).toLocaleDateString()}
        </div>
        <div className="flex items-center">
          <User className="h-4 w-4 mr-1" />
          {post.author}
        </div>
      </div>

      <Link to={`/blog/${post.slug}`}>
        <h2 className="text-xl font-serif font-semibold mb-3 text-foreground hover:text-primary transition-colors">
          {post.title}
        </h2>
      </Link>

      <p className="text-muted-foreground mb-4 line-clamp-3">
        {post.content}
      </p>

      <Link to={`/blog/${post.slug}`}>
        <Button
          variant="link"
          className="p-0 h-auto text-primary hover:text-primary/80"
          data-testid="read-more-button"
        >
          Read More <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </Link>
    </div>
  </motion.article>
);

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/blog`);
      setPosts(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch blog posts:', error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading">
        <p className="text-muted-foreground">Loading blog posts...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-foreground mb-4">
            Our Blog
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Health tips, recipes, and everything about makhana
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post, index) => (
            <BlogCard key={post.id} post={post} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Blog;
