"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Calendar, Clock, User, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { FALLBACK_POSTS } from '../../utils/fallbackData';

const CATEGORIES = ['All', 'Gastronomy', 'Heritage', 'Education'];

export default function BlogListingPage() {
  const [posts, setPosts] = useState<any[]>(FALLBACK_POSTS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const postsPerPage = 6;

  // Fetch blogs from API
  useEffect(() => {
    async function fetchBlogs() {
      setIsLoading(true);
      try {
        let path = '/blogs';
        const params = new URLSearchParams();
        if (selectedCategory && selectedCategory !== 'All') {
          params.append('category', selectedCategory);
        }
        if (searchQuery) {
          params.append('search', searchQuery);
        }
        
        const queryString = params.toString();
        if (queryString) {
          path += `?${queryString}`;
        }
        
        const data = await apiFetch(path);
        setPosts(data);
      } catch (err) {
        console.warn('API connection failed. Loading frontend fallback blog posts.', err);
        // Fallback filtering
        let filtered = FALLBACK_POSTS;
        if (selectedCategory && selectedCategory !== 'All') {
          filtered = filtered.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
        }
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          filtered = filtered.filter(p => 
            p.title.toLowerCase().includes(q) || 
            p.content.toLowerCase().includes(q) ||
            p.tags.some(t => t.toLowerCase().includes(q))
          );
        }
        setPosts(filtered);
      } finally {
        setIsLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchBlogs();
    }, 300); // debounce search input

    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  // Featured Post is the most recent published post
  const featuredPost = posts[0];
  const latestPosts = posts.slice(1);

  // Pagination calculations
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = latestPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(latestPosts.length / postsPerPage);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#070707] text-white py-12 px-6 lg:px-16">
      {/* Editorial Header */}
      <header className="max-w-7xl mx-auto text-center mb-16 pt-8">
        <span className="text-[10px] tracking-[0.4em] uppercase text-primary-gold block mb-3 font-light">
          The Caviarist Journal
        </span>
        <h1 className="text-4xl md:text-6xl font-serif tracking-[0.1em] font-extralight uppercase leading-tight">
          LIFESTYLE & LORE
        </h1>
        <p className="text-[11px] tracking-widest text-muted-gray uppercase mt-4 max-w-xl mx-auto font-light leading-relaxed">
          Unveiling the gastronomy, heritage, and secrets behind the world's most coveted sturgeon delicacies.
        </p>
      </header>

      {/* 1. Featured Article (Cinematic editorial header) */}
      {featuredPost && (
        <section className="max-w-7xl mx-auto mb-24">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            {/* Image Banner */}
            <div className="lg:col-span-7 relative group overflow-hidden bg-black aspect-[16/10] border border-white/[0.04]">
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-[2000ms] ease-out group-hover:scale-105"
                style={{ backgroundImage: `url(${featuredPost.featuredImage})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
            </div>

            {/* Content info */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-[10px] tracking-[0.35em] text-primary-gold uppercase font-medium block">
                Featured {featuredPost.category}
              </span>
              <h2 className="text-3xl md:text-4xl font-serif tracking-wide text-white leading-snug font-light uppercase hover:text-primary-gold transition-colors duration-300">
                <Link href={`/blog/${featuredPost.slug}`}>
                  {featuredPost.title}
                </Link>
              </h2>
              <p className="text-xs text-muted-gray font-light tracking-wide leading-relaxed">
                {featuredPost.metaDescription || "Explore our latest curation detailing the fine presentation, tasting rituals, and culinary arrangements for premium caviar varieties."}
              </p>
              
              {/* Metadata */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-[10px] uppercase tracking-widest text-muted-gray/70 pt-2 font-light border-t border-white/5">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-primary-gold/60" /> {featuredPost.author}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary-gold/60" /> {new Date(featuredPost.publishedAt || featuredPost.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary-gold/60" /> 5 Min Read
                </span>
              </div>

              <div className="pt-4">
                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-primary-gold hover:text-white transition-colors duration-300 group font-light"
                >
                  Read Editorial 
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1.5 transition-transform duration-300" />
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* Filters and Search Bar */}
      <section className="max-w-7xl mx-auto border-t border-b border-white/[0.06] py-6 mb-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-3">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 text-[10px] tracking-widest uppercase rounded transition-all duration-300 border ${
                selectedCategory === cat
                  ? 'bg-primary-gold border-primary-gold text-black font-medium'
                  : 'bg-transparent border-white/10 text-muted-gray hover:text-white hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative max-w-xs w-full">
          <input
            type="text"
            placeholder="SEARCH THE JOURNAL..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.02] border border-white/10 text-white rounded px-4 py-2.5 pl-10 text-[10px] tracking-widest placeholder:text-muted-gray/50 uppercase focus:outline-none focus:border-primary-gold/50 transition-colors duration-300 font-light"
          />
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-muted-gray/50" />
        </div>
      </section>

      {/* Loading State */}
      {isLoading ? (
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-t border-primary-gold rounded-full animate-spin mb-4" />
          <p className="text-[10px] tracking-[0.25em] text-primary-gold uppercase font-light animate-pulse">
            Consulting Archives...
          </p>
        </div>
      ) : posts.length === 0 ? (
        <div className="max-w-7xl mx-auto text-center py-24 border border-dashed border-white/10 rounded">
          <p className="text-sm font-light text-muted-gray tracking-widest uppercase">
            No entries found in this selection.
          </p>
        </div>
      ) : (
        /* Latest Stories Grid */
        <section className="max-w-7xl mx-auto space-y-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {currentPosts.map((post, idx) => (
              <motion.article 
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="flex flex-col h-full bg-[#0a0a0a] border border-white/[0.04] p-5 group hover:border-primary-gold/25 transition-all duration-500 rounded-sm"
              >
                {/* Thumbnail */}
                <Link href={`/blog/${post.slug}`} className="block relative aspect-[3/2] overflow-hidden bg-black mb-6 border border-white/5 rounded-sm">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-[1500ms] group-hover:scale-[1.04]"
                    style={{ backgroundImage: `url(${post.featuredImage})` }}
                  />
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-sm border border-white/10 px-3 py-1 rounded text-[9px] uppercase tracking-widest text-primary-gold">
                    {post.category}
                  </div>
                </Link>

                {/* Excerpt Details */}
                <div className="flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <span className="text-[9px] uppercase tracking-[0.25em] text-muted-gray flex items-center gap-1 font-light">
                      <Clock className="w-3 h-3 text-primary-gold/60" /> 4 Min Read
                    </span>
                    <h3 className="text-lg font-serif font-light uppercase tracking-wide text-white leading-snug group-hover:text-primary-gold transition-colors duration-300">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="text-[11px] text-muted-gray/80 leading-relaxed font-light line-clamp-3">
                      {post.metaDescription || "An essential selection of insights, pairings, and heritage from The Caviarist design experts."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[9px] text-muted-gray uppercase tracking-widest font-light">
                      {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-widest text-primary-gold font-light group-hover:text-white transition-colors duration-300"
                    >
                      Read Story <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-8">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 border border-white/10 rounded disabled:opacity-30 disabled:pointer-events-none hover:border-primary-gold text-muted-gray hover:text-white transition-colors duration-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                  <button
                    key={num}
                    onClick={() => paginate(num)}
                    className={`w-9 h-9 rounded text-xs uppercase tracking-widest transition-all duration-300 border ${
                      currentPage === num
                        ? 'bg-primary-gold border-primary-gold text-black font-medium'
                        : 'border-white/10 text-muted-gray hover:text-white hover:border-white/20'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 border border-white/10 rounded disabled:opacity-30 disabled:pointer-events-none hover:border-primary-gold text-muted-gray hover:text-white transition-colors duration-300"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Editorial Footer / Newsletter Accent */}
      <section className="max-w-4xl mx-auto mt-32 text-center bg-[#0a0a0a] border border-white/[0.04] p-10 md:p-16 rounded-sm">
        <span className="text-[10px] tracking-[0.3em] uppercase text-primary-gold block mb-3 font-light">
          The Connoisseurs Circle
        </span>
        <h2 className="text-2xl md:text-3xl font-serif tracking-widest font-extralight uppercase mb-4 text-white">
          RECEIVE PRIVATE JOURNAL UPDATES
        </h2>
        <p className="text-xs text-muted-gray font-light tracking-wide max-w-lg mx-auto mb-8 leading-relaxed">
          Subscribe to receive invitations to private allocations, rare seasonal sturgeon harvests, and gourmet tasting masterclass journals directly in your mail inbox.
        </p>
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            alert("Thank you. You have been registered in the Connoisseurs Circle.");
          }}
          className="flex flex-col sm:flex-row items-stretch justify-center gap-3 max-w-md mx-auto"
        >
          <input
            type="email"
            required
            placeholder="ENTER EMAIL ADDRESS..."
            className="flex-1 bg-white/[0.02] border border-white/10 text-white rounded px-4 py-3 text-[10px] tracking-widest placeholder:text-muted-gray/50 uppercase focus:outline-none focus:border-primary-gold/50 transition-colors duration-300 font-light"
          />
          <button
            type="submit"
            className="bg-primary-gold text-black font-medium text-[10px] tracking-widest uppercase px-6 py-3 hover:bg-white hover:text-black transition-colors duration-300 rounded cursor-pointer shrink-0"
          >
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}
