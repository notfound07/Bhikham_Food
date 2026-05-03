import React from 'react';
import { Link } from '@/lib/router';
import { Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-serif font-bold mb-4">Makhana Valley</h3>
            <p className="text-sm opacity-90">
              Premium organic makhana for healthy snacking. Sourced directly from the finest lotus ponds.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-accent transition-colors" data-testid="footer-home">Home</Link></li>
              <li><Link to="/shop" className="hover:text-accent transition-colors" data-testid="footer-shop">Shop</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors" data-testid="footer-about">About Us</Link></li>
              <li><Link to="/blog" className="hover:text-accent transition-colors" data-testid="footer-blog">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/contact" className="hover:text-accent transition-colors" data-testid="footer-contact">Contact Us</Link></li>
              <li><Link to="/orders" className="hover:text-accent transition-colors" data-testid="footer-orders">Track Order</Link></li>
              <li><a href="#" className="hover:text-accent transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-accent transition-colors">Returns</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Connect With Us</h4>
            <div className="flex space-x-4 mb-4">
              <a href="#" className="hover:text-accent transition-colors" data-testid="footer-facebook">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-accent transition-colors" data-testid="footer-instagram">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-accent transition-colors" data-testid="footer-twitter">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
            <p className="text-sm opacity-90">
              Email: hello@makhanavalley.com<br />
              Phone: +1 (555) 123-4567
            </p>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center text-sm opacity-90">
          <p>&copy; 2026 Makhana Valley. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;