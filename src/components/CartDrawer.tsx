"use client";

import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { X, Trash2, Plus, Minus, CreditCard, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function CartDrawer() {
  const { 
    cartItems, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    subtotal, 
    discount, 
    shippingFee, 
    tax, 
    totalAmount,
    couponCode,
    applyCoupon,
    removeCoupon 
  } = useCart();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(false);
    if (!promoInput) return;
    const success = applyCoupon(promoInput);
    if (success) {
      setPromoInput('');
    } else {
      setPromoError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans select-none">
      {/* Backdrop overlay */}
      <div 
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        {/* Drawer Panel Container */}
        <div className="w-screen max-w-md bg-card border-l border-card-border flex flex-col shadow-2xl relative">
          
          {/* Header */}
          <div className="p-6 border-b border-card-border flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-sm font-serif tracking-widest uppercase text-foreground">
                Shopping Bag
              </h3>
              <p className="text-[9px] uppercase tracking-wider text-muted-gray font-mono">
                {cartItems.length} allocations reservation
              </p>
            </div>
            <button 
              onClick={() => setIsCartOpen(false)}
              className="p-1 text-muted-gray hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cartItems.length === 0 ? (
              <div className="text-center py-20 space-y-4">
                <p className="text-xs uppercase tracking-widest text-muted-gray">Your allocation ledger is empty</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-2.5 bg-primary-gold hover:bg-primary-gold-hover text-black transition-colors font-light text-[10px] tracking-widest uppercase rounded cursor-pointer"
                >
                  Return to Cellar
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div key={item.id} className="flex gap-4 items-center justify-between pb-6 border-b border-card-border/50">
                  <div className="w-16 h-16 bg-background border border-card-border rounded flex items-center justify-center p-1 overflow-hidden">
                    <img 
                      src={item.imageUri} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs uppercase tracking-wider font-semibold text-foreground truncate">{item.name}</p>
                    <p className="text-[10px] text-muted-gray font-mono">{item.weight}g jar</p>
                    
                    {/* Quantity modifier controls */}
                    <div className="flex items-center space-x-2 pt-1.5">
                      <div className="flex items-center border border-card-border rounded bg-background p-1 scale-90 origin-left">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-0.5 text-muted-gray hover:text-foreground transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono text-foreground">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-0.5 text-muted-gray hover:text-foreground transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-right space-y-2">
                    <span className="font-mono text-xs text-primary-gold font-semibold block">{(item.itemPrice * item.quantity).toLocaleString()} AED</span>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-muted-gray hover:text-red-500 transition-colors p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Checkout & Summary Footer */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-card-border space-y-6 bg-background">
              {/* Promo code area */}
              {couponCode ? (
                <div className="flex justify-between items-center bg-primary-gold/10 border border-primary-gold/25 p-3 rounded text-[10px] uppercase font-mono tracking-wider">
                  <span className="text-primary-gold font-semibold">Active Promo: {couponCode} (10% OFF)</span>
                  <button 
                    onClick={removeCoupon}
                    className="text-red-500 hover:text-red-600 font-light cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="PROMO CODE (e.g. GOLD10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    className="flex-1 bg-card border border-card-border rounded px-3 py-2 text-[10px] uppercase tracking-widest placeholder:text-muted-gray/40 outline-none focus:border-primary-gold text-foreground font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 border border-primary-gold text-primary-gold hover:bg-primary-gold hover:text-black transition-colors duration-300 font-light text-[10px] tracking-widest uppercase rounded cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
              {promoError && (
                <p className="text-[9px] text-red-500 uppercase tracking-widest font-mono pl-1">Invalid Coupon Code</p>
              )}

              {/* Totals Summary */}
              <div className="space-y-2 text-[11px] uppercase font-mono tracking-widest text-muted-gray font-light">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-foreground font-mono font-medium">{subtotal.toLocaleString()} AED</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-primary-gold">
                    <span>Discount</span>
                    <span>-{discount.toLocaleString()} AED</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Courier Delivery</span>
                  <span className="text-foreground font-mono font-medium">
                    {shippingFee === 0 ? <span className="text-primary-gold font-serif italic font-medium">Complimentary</span> : `${shippingFee} AED`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>VAT (5%)</span>
                  <span className="text-foreground font-mono font-medium">{tax.toLocaleString()} AED</span>
                </div>
                <div className="flex justify-between text-xs font-semibold border-t border-card-border/50 pt-3 text-foreground">
                  <span className="font-serif tracking-widest">Total Reserve</span>
                  <span className="text-primary-gold font-mono">{totalAmount.toLocaleString()} AED</span>
                </div>
              </div>

              {/* Checkout actions */}
              <div className="space-y-3">
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-4 bg-primary-gold hover:bg-primary-gold-hover text-black font-semibold text-xs uppercase tracking-[0.2em] rounded flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <CreditCard className="w-4 h-4" />
                  Proceed to Checkout
                </Link>
                <div className="flex items-center justify-center gap-2 text-[9px] text-muted-gray uppercase font-mono tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary-gold" />
                  <span>Secure cold-chain transactions under maritime protocol</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
