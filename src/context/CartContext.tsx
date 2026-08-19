"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: string; // unique composite key: `${productId}-${weight}`
  productId: string;
  name: string;
  price: number; // base product price
  itemPrice: number; // scaled price for this weight
  weight: number; // selected weight in grams
  quantity: number;
  imageUri: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: any, weight: number, quantity: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  couponCode: string | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function calculateItemPrice(basePrice: number, weight: number): number {
  if (weight === 30) return Math.round(basePrice * 0.7);
  if (weight === 50) return basePrice;
  if (weight === 125) return Math.round(basePrice * 2.3);
  if (weight === 250) return Math.round(basePrice * 4.4);
  return basePrice * (weight / 50.0);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState<string | null>(null);

  // Restore cart on mount
  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      try {
        setCartItems(JSON.parse(storedCart));
      } catch (err) {
        console.error('Failed to parse cart localstorage:', err);
      }
    }
  }, []);

  // Save cart to localstorage on change
  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem('cart', JSON.stringify(items));
  };

  const addToCart = (product: any, weight: number, quantity: number) => {
    const compositeId = `${product.id}-${weight}`;
    const existingIndex = cartItems.findIndex(it => it.id === compositeId);

    const scaledPrice = calculateItemPrice(product.price, weight);

    if (existingIndex !== -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += quantity;
      saveCart(updated);
    } else {
      const newItem: CartItem = {
        id: compositeId,
        productId: product.id,
        name: product.name,
        price: product.price,
        itemPrice: scaledPrice,
        weight,
        quantity,
        imageUri: product.imageUris?.[0] || '/images/products/placeholder.jpg',
      };
      saveCart([...cartItems, newItem]);
    }
    // Automatically slide open cart drawer for micro-feedback!
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    const updated = cartItems.filter(it => it.id !== id);
    saveCart(updated);
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    const updated = cartItems.map(it => it.id === id ? { ...it, quantity } : it);
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
    setCouponCode(null);
  };

  const applyCoupon = (code: string): boolean => {
    const normalized = code.toUpperCase().trim();
    if (normalized === 'GOLD10') {
      setCouponCode(normalized);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCouponCode(null);
  };

  // Cart math calculations
  const rawSubtotal = cartItems.reduce((sum, it) => sum + (it.itemPrice * it.quantity), 0);
  
  const discount = couponCode === 'GOLD10' ? Math.round(rawSubtotal * 0.1 * 100) / 100 : 0;
  
  const subtotalAfterDiscount = rawSubtotal - discount;
  
  const shippingFee = subtotalAfterDiscount >= 2000 ? 0 : (cartItems.length > 0 ? 110 : 0);
  
  const tax = Math.round(subtotalAfterDiscount * 0.05 * 100) / 100;
  
  const totalAmount = Math.round((subtotalAfterDiscount + shippingFee + tax) * 100) / 100;

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isCartOpen,
      setIsCartOpen,
      couponCode,
      applyCoupon,
      removeCoupon,
      subtotal: rawSubtotal,
      discount,
      shippingFee,
      tax,
      totalAmount
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
