import React, { useState } from 'react';
import { Link, useNavigate } from '@/lib/router';
import { ShoppingCart, Heart, User, Menu, X, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center" data-testid="logo-link">
            <span className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
              Makhana Valley
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-home">
              Home
            </Link>
            <Link to="/shop" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-shop">
              Shop
            </Link>
            <Link to="/about" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-about">
              About
            </Link>
            <Link to="/blog" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-blog">
              Blog
            </Link>
            <Link to="/contact" className="text-foreground hover:text-primary font-medium transition-colors" data-testid="nav-contact">
              Contact
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/wishlist" data-testid="wishlist-link">
              <Button variant="ghost" size="icon" className="relative hover:bg-muted hover:-translate-y-0.5 transition-transform">
                <Heart className="h-5 w-5" />
              </Button>
            </Link>

            <Link to="/cart" data-testid="cart-link">
              <Button variant="ghost" size="icon" className="relative hover:bg-muted hover:-translate-y-0.5 transition-transform">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold" data-testid="cart-count">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="hover:bg-muted hover:-translate-y-0.5 transition-transform" data-testid="user-menu-button">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="font-medium" disabled>
                    {user.name}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/orders')} data-testid="orders-link">
                    My Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/wishlist')} data-testid="wishlist-menu-link">
                    Wishlist
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} data-testid="logout-button">
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login" data-testid="login-link">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 hover:-translate-y-0.5 transition-transform">
                  Login
                </Button>
              </Link>
            )}

            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-button"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-border" data-testid="mobile-menu">
          <div className="px-4 py-4 space-y-3">
            <Link to="/" className="block py-2 text-foreground hover:text-primary font-medium" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-home">
              Home
            </Link>
            <Link to="/shop" className="block py-2 text-foreground hover:text-primary font-medium" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-shop">
              Shop
            </Link>
            <Link to="/about" className="block py-2 text-foreground hover:text-primary font-medium" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-about">
              About
            </Link>
            <Link to="/blog" className="block py-2 text-foreground hover:text-primary font-medium" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-blog">
              Blog
            </Link>
            <Link to="/contact" className="block py-2 text-foreground hover:text-primary font-medium" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-contact">
              Contact
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;