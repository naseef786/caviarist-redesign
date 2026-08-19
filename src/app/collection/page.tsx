"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiFetch } from '../../utils/api';
import { FALLBACK_PRODUCTS } from '../../utils/fallbackData';
import { Search, ChevronDown, Compass, Award, ShieldCheck } from 'lucide-react';

export default function CollectionPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await apiFetch('/products');
        setProducts(data);
      } catch (err) {
        console.warn('Failed to load dynamic catalog products, falling back to local list:', err);
        setProducts(FALLBACK_PRODUCTS);
      }
    }
    loadProducts();
  }, []);

  // Filter products based on search and selected category tab
  const filteredProducts = products
    .filter((product) => {
      const matchSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const normalizedCat = selectedCategory.toLowerCase();
      const productCat = product.category.toLowerCase();
      
      let matchCat = false;
      if (normalizedCat === 'all') {
        matchCat = true;
      } else if (normalizedCat === 'caviars') {
        matchCat = productCat === 'caviar' || productCat === 'caviars';
      } else if (normalizedCat === 'coffrets') {
        matchCat = productCat === 'gift sets' || productCat === 'coffrets' || productCat === 'gift-sets';
      } else if (normalizedCat === 'accessoires') {
        matchCat = productCat === 'accessories' || productCat === 'accessoires';
      } else {
        matchCat = productCat === normalizedCat;
      }
      
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0; // default order
    });

  return (
    <div className="flex-1 w-full bg-background text-foreground py-12 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Title Header */}
        <div className="text-center space-y-2">
          <span className="text-[10px] tracking-[0.4em] uppercase text-primary-gold block font-mono">
            Maison Acipenser
          </span>
          <h2 className="text-3xl md:text-4xl font-serif tracking-[0.1em] uppercase text-foreground leading-none">
            Online Store Reserves
          </h2>
          <p className="text-xs text-muted-gray max-w-md mx-auto font-light leading-relaxed">
            Direct high-altitude cold chain allocations. Hand-selected sustainable sturgeon configurations.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-card-border/60 pb-6">
          
          {/* Categories Navigation Tabs */}
          <div className="flex flex-wrap gap-2 text-[10px] uppercase font-mono tracking-widest">
            {[
              { label: 'All Reserves', key: 'all' },
              { label: 'Caviars', key: 'caviars' },
              { label: 'Gift Sets', key: 'coffrets' },
              { label: 'Accessories', key: 'accessoires' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedCategory(tab.key)}
                className={`px-4 py-2 border rounded-full transition-all duration-300 cursor-pointer ${
                  selectedCategory === tab.key
                    ? 'border-primary-gold bg-primary-gold text-black font-semibold'
                    : 'border-card-border text-muted-gray hover:border-primary-gold hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Sort input */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            
            {/* Search Input box */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="SEARCH RESERVE..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border border-card-border rounded pl-10 pr-4 py-2.5 text-[10px] uppercase tracking-widest placeholder:text-muted-gray/40 outline-none focus:border-primary-gold text-foreground font-mono"
              />
              <Search className="w-3.5 h-3.5 text-muted-gray absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Sort Selector */}
            <div className="relative w-full sm:w-44 select-none">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-card border border-card-border rounded px-4 py-2.5 text-[10px] uppercase tracking-widest outline-none focus:border-primary-gold text-foreground font-mono appearance-none cursor-pointer"
              >
                <option value="default">Default Sort</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Alphabetical</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-muted-gray absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Catalog Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xs uppercase tracking-widest text-muted-gray">No sturgeon allocations match your search parameters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((p) => (
              <div 
                key={p.id}
                className="group bg-card border border-card-border rounded overflow-hidden flex flex-col justify-between transition-all duration-500 hover:border-primary-gold/40 hover:shadow-2xl"
              >
                {/* Image Section */}
                <div className="aspect-square bg-card-border/10 flex items-center justify-center p-6 relative overflow-hidden">
                  <img 
                    src={p.imageUris?.[0] || '/images/products/placeholder.jpg'} 
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                  />
                  <div className="absolute top-4 left-4 text-[9px] tracking-widest font-mono text-primary-gold uppercase bg-black/75 dark:bg-black/90 px-2 py-0.5 rounded border border-primary-gold/20 font-light select-none">
                    {p.origin || 'Madagascar'}
                  </div>
                </div>

                {/* Content details section */}
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="text-[8px] tracking-[0.4em] uppercase text-primary-gold block font-mono font-medium">
                      {p.category}
                    </span>
                    <h3 className="text-sm font-serif tracking-wider uppercase text-foreground group-hover:text-primary-gold transition-colors font-medium">
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-muted-gray font-light leading-relaxed line-clamp-2">
                      {p.description}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-card-border/50">
                    <div className="space-y-0.5">
                      <span className="text-[8px] text-muted-gray uppercase font-mono tracking-widest block font-light">Reserve Base Price:</span>
                      <span className="text-sm font-mono text-foreground font-semibold block">{p.price.toLocaleString()} AED</span>
                    </div>
                    
                    <Link
                      href={`/collection/${p.slug}`}
                      className="px-4 py-2 bg-luxury-black text-white hover:bg-zinc-800 transition-colors duration-300 font-light text-[9px] tracking-widest uppercase rounded cursor-pointer border border-transparent"
                    >
                      Configure
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
