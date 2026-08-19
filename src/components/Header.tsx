"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { ShoppingBag, User, Sun, Moon, MapPin, Menu, X, Globe } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { cartItems, setIsCartOpen } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cartItems.reduce((sum, it) => sum + it.quantity, 0);

  const navLinks = [
    { name: 'Online Store', href: '/collection' },
    { name: 'Caviars', href: '/collection?cat=caviars' },
    { name: 'Gift Sets', href: '/collection?cat=coffrets' },
    { name: 'Accessories', href: '/collection?cat=accessoires' },
    { name: 'Addresses', href: '/collection' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-card-border/40 transition-all duration-300">
      
      {/* Top Banner (waived shipping promo) */}
      <div className="bg-primary-gold text-[9px] text-black tracking-[0.25em] uppercase py-1.5 px-4 text-center font-semibold font-mono select-none">
        Complimentary same-day cold-chain delivery in Dubai. Waived shipping across UAE for orders exceeding 550 AED.
      </div>

      {/* Row 1: Brand Logo & Interactive Utility Icons */}
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between relative">
        
        {/* Left Side: Language / Currency Selector */}
        <div className="hidden md:flex items-center space-x-2 text-[10px] uppercase font-mono tracking-widest text-foreground/70">
          <Globe className="w-3.5 h-3.5 text-primary-gold" />
          <span>EN</span>
          <span className="text-card-border">|</span>
          <span>AED (د.إ)</span>
        </div>

        {/* Left Side: Mobile Menu Button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          className="md:hidden text-foreground hover:text-primary-gold transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Center: Brand Logo Image (Using exact assets, no Rova title text) */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <Link href="/" className="flex flex-col items-center">
            <img 
              src="/images/brand/logo_transparent.png" 
              className="h-10 w-auto opacity-95 filter invert dark:invert-0 transition-transform duration-300 hover:scale-102" 
              alt="The Caviarist Logo" 
            />
            <span className="text-[6px] tracking-[0.55em] text-primary-gold font-mono uppercase pl-1.5 font-bold mt-0.5">
              THE CAVIARIST
            </span>
          </Link>
        </div>

        {/* Right Side: Icons */}
        <div className="flex items-center space-x-4">
          
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            className="p-1 text-foreground/80 hover:text-primary-gold transition-colors rounded-full cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Location Addresses Pin */}
          <Link href="/collection" className="p-1 text-foreground/80 hover:text-primary-gold transition-colors" aria-label="Addresses">
            <MapPin className="w-4 h-4" />
          </Link>

          {/* User Sign In / Profile */}
          {user ? (
            <div className="relative group flex items-center gap-1.5 text-[9px] uppercase font-mono text-foreground cursor-pointer">
              <User className="w-4 h-4 text-foreground/80 hover:text-primary-gold" />
              <span className="hidden sm:inline font-light max-w-[80px] truncate">{user.name}</span>
              <div className="absolute right-0 top-full pt-2 hidden group-hover:block">
                <div className="glass border border-card-border p-3 rounded shadow-lg space-y-2 w-32 text-center">
                  {user.role === 'ADMIN' && (
                    <Link href="/admin/dashboard" className="block text-[9px] tracking-wider hover:text-primary-gold">
                      Dashboard
                    </Link>
                  )}
                  <button 
                    onClick={logout}
                    className="block w-full text-[9px] tracking-wider text-red-500 hover:text-red-600 font-light cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link href="/login" className="p-1 text-foreground/80 hover:text-primary-gold transition-colors" aria-label="Sign In">
              <User className="w-4 h-4" />
            </Link>
          )}

          {/* Cart Bag */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="p-1 text-foreground/80 hover:text-primary-gold relative transition-colors cursor-pointer"
            aria-label="Open Shopping Bag"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-primary-gold text-black rounded-full flex items-center justify-center text-[7px] font-mono font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Secondary Desktop Menu Links (Clean centered navigation row) */}
      <div className="hidden md:block border-t border-card-border/30 bg-background/50">
        <div className="max-w-7xl mx-auto px-6 h-10 flex items-center justify-center">
          <nav className="flex items-center space-x-8 text-[10px] uppercase tracking-[0.25em] font-medium">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href}
                className={`hover:text-primary-gold transition-all duration-300 relative py-1 ${
                  pathname === link.href ? 'text-primary-gold font-semibold' : 'text-foreground/80'
                }`}
              >
                {link.name}
                {pathname === link.href && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1px] bg-primary-gold" />
                )}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-card-border/50 py-4 px-6 flex flex-col space-y-4 text-xs uppercase tracking-widest font-medium">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-foreground hover:text-primary-gold transition-colors py-1"
            >
              {link.name}
            </Link>
          ))}
          {user?.role === 'ADMIN' && (
            <Link 
              href="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="text-primary-gold transition-colors py-1"
            >
              Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
