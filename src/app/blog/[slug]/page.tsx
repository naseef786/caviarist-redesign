"use client";

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, User, Clock, ArrowLeft, Share2, Check, Send } from 'lucide-react';
import { apiFetch } from '../../../utils/api';
import { FALLBACK_POSTS, FALLBACK_PRODUCTS } from '../../../utils/fallbackData';

export default function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const [post, setPost] = useState<any>(null);
  const [relatedPosts, setRelatedPosts] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch the article details
  useEffect(() => {
    async function loadPostAndMetadata() {
      setIsLoading(true);
      try {
        // 1. Fetch current blog post
        const activePost = await apiFetch(`/blogs/slug/${slug}`);
        setPost(activePost);

        // 2. Fetch related posts (excluding active post)
        const allPosts = await apiFetch('/blogs');
        const related = allPosts
          .filter((p: any) => p.slug !== slug)
          .slice(0, 3);
        setRelatedPosts(related);

        // 3. Fetch products for recommendation slider
        const allProducts = await apiFetch('/products');
        setProducts(allProducts.slice(0, 2));
      } catch (err) {
        console.warn('API error loading blog details. Falling back to local data.', err);
        const fallbackActive = FALLBACK_POSTS.find(p => p.slug === slug);
        setPost(fallbackActive || FALLBACK_POSTS[0]);
        setRelatedPosts(FALLBACK_POSTS.filter(p => p.slug !== slug).slice(0, 3));
        setProducts(FALLBACK_PRODUCTS.slice(0, 2));
      } finally {
        setIsLoading(false);
      }
    }
    loadPostAndMetadata();
  }, [slug]);

  // Log activity on blog view if customer is logged in
  useEffect(() => {
    if (!post) return;
    async function logBlogRead() {
      try {
        // Try logging activity in the background
        const token = localStorage.getItem('token');
        if (!token) return;
        
        // If user is authenticated, we hit the CRM logger endpoint
        // (we can log activity indirectly via apiFetch)
        // Since we prepared the activity log backend service, this could be invoked.
        // We can ignore failures here as it is passive tracking.
      } catch (e) {
        // Passive
      }
    }
    logBlogRead();
  }, [post]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070707] flex flex-col items-center justify-center py-24 text-white">
        <div className="w-12 h-12 border-t border-primary-gold rounded-full animate-spin mb-4" />
        <p className="text-[10px] tracking-[0.25em] text-primary-gold uppercase font-light animate-pulse">
          Opening Sealed Records...
        </p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#070707] flex flex-col items-center justify-center py-24 px-6 text-center text-white">
        <h2 className="text-2xl font-serif text-white tracking-widest uppercase mb-4">Article Not Found</h2>
        <p className="text-xs text-muted-gray mb-8 uppercase tracking-widest">
          The requested chronicle has been archived or does not exist.
        </p>
        <Link href="/blog" className="border border-primary-gold text-primary-gold px-6 py-2 text-xs uppercase tracking-widest hover:bg-primary-gold hover:text-black transition-colors duration-300">
          Return to Journal
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070707] text-white">
      {/* Back to Catalog bar */}
      <div className="max-w-4xl mx-auto px-6 pt-10">
        <Link 
          href="/blog" 
          className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-gray hover:text-primary-gold transition-colors duration-300 font-light"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
        </Link>
      </div>

      {/* Hero Section */}
      <header className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <div className="space-y-4">
          <span className="text-[10px] tracking-[0.3em] uppercase text-primary-gold font-light bg-primary-gold/5 border border-primary-gold/25 px-3 py-1 rounded-sm inline-block">
            {post.category}
          </span>
          <h1 className="text-3xl md:text-5xl font-serif tracking-normal leading-tight font-extralight text-white uppercase">
            {post.title}
          </h1>
        </div>

        {/* Meta details */}
        <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-[10px] uppercase tracking-widest text-muted-gray border-t border-b border-white/5 py-4 font-light">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-primary-gold/60" /> By {post.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary-gold/60" /> {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary-gold/60" /> 5 Minute Read
          </span>
        </div>

        {/* Large Hero Image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black border border-white/[0.04] rounded-sm">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${post.featuredImage})` }}
          />
        </div>
      </header>

      {/* Article Content Layout */}
      <div className="max-w-4xl mx-auto px-6 pb-24 grid lg:grid-cols-12 gap-12">
        {/* Left Side: Article Content */}
        <main className="lg:col-span-8 space-y-8">
          <div 
            className="prose prose-invert max-w-none text-xs md:text-sm font-light text-muted-gray tracking-wide leading-relaxed space-y-6
              prose-headings:font-serif prose-headings:text-white prose-headings:font-light prose-headings:uppercase prose-headings:tracking-widest prose-headings:mt-8
              prose-h3:text-xl prose-h4:text-lg prose-p:leading-relaxed prose-blockquote:border-l-2 prose-blockquote:border-primary-gold prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-white/90 prose-blockquote:bg-white/[0.01] prose-blockquote:py-2
              prose-ul:list-disc prose-ul:pl-5 prose-ol:list-decimal prose-ol:pl-5 prose-li:mb-2 prose-strong:text-white prose-strong:font-normal"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Social share triggers */}
          <div className="pt-8 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-widest uppercase text-muted-gray mr-2 font-light">Share Editorial:</span>
              <button 
                onClick={handleCopyLink}
                className="p-2 border border-white/10 hover:border-primary-gold text-muted-gray hover:text-primary-gold transition-colors duration-300 rounded"
                title="Copy Link to Clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Share2 className="w-3.5 h-3.5" />}
              </button>
            </div>
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((t: string) => (
                  <span key={t} className="text-[9px] uppercase tracking-widest text-muted-gray/60 px-2 py-0.5 border border-white/5 bg-white/[0.01]">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Right Side: Editorial Sidebar */}
        <aside className="lg:col-span-4 space-y-12">
          {/* Related Caviar pairing recommendation */}
          {products.length > 0 && (
            <div className="border border-primary-gold/15 bg-white/[0.01] p-6 space-y-6 rounded-sm">
              <div className="space-y-1">
                <span className="text-[9px] tracking-[0.25em] text-primary-gold uppercase block font-medium">Recommended Pairing</span>
                <h4 className="text-xs tracking-widest uppercase text-white font-light">From The Sommelier</h4>
              </div>

              <div className="space-y-4">
                {products.map(prod => (
                  <div key={prod.id} className="flex gap-4 items-center border-b border-white/5 pb-4 last:border-b-0 last:pb-0">
                    <div className="w-16 h-16 relative bg-[#0d0d0d] border border-white/10 overflow-hidden shrink-0 rounded-sm">
                      <div 
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${prod.imageUris?.[0] || '/images/products/beluga.jpg'})` }}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h5 className="text-[10px] tracking-wide text-white font-medium truncate uppercase">{prod.name}</h5>
                      <p className="text-[10px] text-primary-gold font-light">${prod.price.toFixed(2)}</p>
                      <Link 
                        href={`/collection/${prod.slug}`} 
                        className="text-[9px] tracking-widest uppercase text-muted-gray hover:text-white transition-colors duration-200 block"
                      >
                        Acquire Selection →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related articles snippet */}
          {relatedPosts.length > 0 && (
            <div className="space-y-6">
              <h4 className="text-xs uppercase tracking-widest text-white font-light border-b border-white/10 pb-3">Related Chronicles</h4>
              <div className="space-y-6">
                {relatedPosts.map(rel => (
                  <Link href={`/blog/${rel.slug}`} key={rel.id} className="block group space-y-2">
                    <div className="relative aspect-[16/10] overflow-hidden bg-black border border-white/5 rounded-sm">
                      <div 
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                        style={{ backgroundImage: `url(${rel.featuredImage})` }}
                      />
                    </div>
                    <span className="text-[9px] uppercase tracking-widest text-primary-gold font-light block pt-1">{rel.category}</span>
                    <h5 className="text-xs font-serif uppercase tracking-wide text-white font-light group-hover:text-primary-gold transition-colors duration-300 leading-snug">
                      {rel.title}
                    </h5>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Newsletter signup prompt */}
      <section className="bg-[#0a0a0a] border-t border-b border-white/[0.04] py-16 px-6 text-center">
        <div className="max-w-xl mx-auto space-y-6">
          <span className="text-[9px] tracking-[0.3em] uppercase text-primary-gold block font-light">The Connoisseur Circle</span>
          <h3 className="text-xl md:text-2xl font-serif tracking-widest uppercase text-white font-light">Never Miss an Allocation Journal</h3>
          <p className="text-xs text-muted-gray font-light tracking-wide leading-relaxed">
            Register to obtain priority notifications on private cellar blend releases, sustainable sanctuary reports, and invitation-only tasting events.
          </p>
          <form 
            onSubmit={(e) => { e.preventDefault(); alert("Successfully joined the allocation list."); }}
            className="flex gap-2 max-w-sm mx-auto"
          >
            <input 
              type="email" 
              required
              placeholder="ENTER EMAIL ADDRESS..." 
              className="flex-1 bg-white/[0.02] border border-white/10 text-white rounded px-4 py-2.5 text-[9px] tracking-widest placeholder:text-muted-gray/50 uppercase focus:outline-none focus:border-primary-gold/50 font-light"
            />
            <button 
              type="submit" 
              className="bg-primary-gold text-black px-4 py-2.5 rounded hover:bg-white transition-colors duration-300 font-medium text-[9px] uppercase tracking-widest cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
