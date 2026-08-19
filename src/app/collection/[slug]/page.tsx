"use client";

import React, { useState, useEffect, use } from 'react';
import { useCart } from '../../../context/CartContext';
import { apiFetch } from '../../../utils/api';
import { FALLBACK_PRODUCTS } from '../../../utils/fallbackData';
import { Plus, Minus, ShieldCheck, ChevronRight, Award } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const router = useRouter();
  const { slug } = use(params);
  const { addToCart } = useCart();

  const [product, setProduct] = useState<any | null>(null);
  const [selectedWeight, setSelectedWeight] = useState<number>(50);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProduct() {
      try {
        const data = await apiFetch(`/products/${slug}`);
        setProduct(data);
        if (data.weights?.length > 0) {
          setSelectedWeight(data.weights[0]);
        }
      } catch (err) {
        console.warn('Failed to load dynamic product details, trying fallback:', err);
        const matched = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
        if (matched) {
          setProduct(matched);
          if (matched.weights?.length > 0) {
            setSelectedWeight(matched.weights[0]);
          }
        }
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center font-serif italic text-primary-gold text-lg">
        Retrieving sovereign sturgeon record...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center space-y-6">
        <h3 className="text-xl font-serif">Reserve not found</h3>
        <p className="text-sm text-muted-gray">The specified sturgeon reserve could not be mapped within our cellar ledger.</p>
        <Link
          href="/collection"
          className="inline-block px-8 py-3 bg-primary-gold text-black hover:bg-primary-gold-hover transition-colors font-light text-xs uppercase tracking-widest rounded"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  // Calculate scaled price matching cart calculation
  const getScaledPrice = () => {
    const base = product.price;
    if (selectedWeight === 30) return Math.round(base * 0.7);
    if (selectedWeight === 50) return base;
    if (selectedWeight === 125) return Math.round(base * 2.3);
    if (selectedWeight === 250) return Math.round(base * 4.4);
    return base * (selectedWeight / 50.0);
  };

  const currentItemPrice = getScaledPrice();
  const totalDisplayPrice = currentItemPrice * quantity;

  const handleAddToCart = () => {
    addToCart(product, selectedWeight, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedWeight, quantity);
    router.push('/checkout');
  };

  return (
    <div className="flex-1 w-full bg-background text-foreground py-16 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 text-[9px] uppercase tracking-widest text-muted-gray font-mono">
          <Link href="/" className="hover:text-foreground transition-colors">Maison</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/collection" className="hover:text-foreground transition-colors">Reserves</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary-gold font-medium">{product.name}</span>
        </div>

        {/* Product Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Image box and pairings guide */}
          <div className="lg:col-span-7 space-y-6">
            <div className="w-full aspect-square bg-card-border/10 border border-card-border rounded flex items-center justify-center relative overflow-hidden group p-2 transition-all duration-500 hover:border-primary-gold/30 shadow-2xl">
              <img 
                src={product.imageUris?.[0] || `/images/products/${product.slug}.jpg`} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
              />
              
              <div className="absolute bottom-4 left-4 text-[9px] tracking-widest font-mono text-primary-gold uppercase z-10 bg-black/80 px-3 py-1 rounded border border-primary-gold/15 font-light">
                * Cellar Graded Tin — Scale 100%
              </div>
            </div>

            {/* Pairings guide card */}
            <div className="border border-card-border bg-card p-6 rounded space-y-3 shadow-sm">
              <h4 className="text-xs uppercase tracking-widest text-primary-gold font-semibold">Cellar Pairings Guide</h4>
              <p className="text-xs text-muted-gray leading-relaxed font-light">
                We recommend serving this sturgeon selection utilizing a mother-of-pearl spoon to prevent iron oxidation. Rest on warm toasted blinis alongside a dollop of crème fraîche, paired with chilled purified mineral spring water (neat) or fresh coastal oysters.
              </p>
            </div>
          </div>

          {/* Right Column: Parameters and checkout triggers */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <span className="text-[10px] tracking-[0.4em] uppercase text-primary-gold block font-mono">
                Category: {product.category}
              </span>
              <h2 className="text-3xl md:text-4xl font-serif tracking-wide font-light uppercase text-foreground leading-tight">
                {product.name}
              </h2>
              <p className="text-xs text-muted-gray tracking-widest uppercase font-light">
                Origin: {product.origin}
              </p>
            </div>

            {/* Price section */}
            <div className="space-y-1 py-4 border-y border-card-border/50">
              <span className="text-[10px] tracking-widest text-muted-gray uppercase font-light font-mono">Price allocation</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono text-foreground font-semibold">
                  {totalDisplayPrice.toLocaleString()} AED
                </span>
                <span className="text-[10px] text-muted-gray uppercase font-light font-mono">
                  ({currentItemPrice.toLocaleString()} AED / {selectedWeight}g jar)
                </span>
              </div>
            </div>

            {/* Weights selection */}
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-widest text-foreground font-light block">Select Jar Weight</span>
              <div className="grid grid-cols-4 gap-2">
                {product.weights?.map((w: number) => (
                  <button
                    key={w}
                    onClick={() => setSelectedWeight(w)}
                    className={`py-3 border rounded text-xs font-mono tracking-wider transition-all duration-300 cursor-pointer ${
                      selectedWeight === w
                        ? 'border-primary-gold text-black bg-primary-gold font-bold'
                        : 'border-card-border text-muted-gray hover:border-primary-gold hover:text-foreground bg-card'
                    }`}
                  >
                    {w}g
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-widest text-foreground font-light block">Quantity</span>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-card-border rounded bg-card w-32 justify-between p-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 text-muted-gray hover:text-foreground transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-mono text-foreground">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 text-muted-gray hover:text-foreground transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-[10px] text-muted-gray font-light uppercase">
                  {product.stock} jars available in cellar
                </span>
              </div>
            </div>

            {/* Tasting Notes */}
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-widest text-foreground font-light block">Tasting Notes</span>
              <div className="flex flex-wrap gap-2">
                {product.tastingNotes?.map((note: string, i: number) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-card border border-card-border rounded text-[10px] font-light uppercase tracking-widest text-primary-gold"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-3 pt-4">
              <button
                onClick={handleAddToCart}
                className="w-full py-4 border border-primary-gold text-primary-gold hover:bg-primary-gold hover:text-black transition-all duration-300 font-light text-sm uppercase tracking-widest rounded cursor-pointer"
              >
                Add to Cellar
              </button>
              <button
                onClick={handleBuyNow}
                className="w-full py-4 bg-luxury-black text-white hover:bg-zinc-800 transition-all duration-300 font-light text-sm uppercase tracking-widest rounded cursor-pointer"
              >
                Reserve Instantly
              </button>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-card-border/30 text-center text-muted-gray font-light text-[9px] uppercase tracking-wider">
              <div className="space-y-1">
                <span className="text-foreground font-semibold block">Protected Transport</span>
                <p>Cold chain logistics</p>
              </div>
              <div className="space-y-1">
                <span className="text-foreground font-semibold block">Escorted Safety</span>
                <p>Telemetry tracking</p>
              </div>
              <div className="space-y-1">
                <span className="text-foreground font-semibold block">Decreed Origin</span>
                <p>Master signed scroll</p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
