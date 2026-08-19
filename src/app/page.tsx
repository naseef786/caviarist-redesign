"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '../utils/api';
import { FALLBACK_PRODUCTS } from '../utils/fallbackData';
import { ShieldCheck, ChevronRight, Award, Compass, Eye, Sparkles, Plus, Check } from 'lucide-react';

export default function HomePage() {
  const [featured, setFeatured] = useState<any[]>([]);
  
  // Interactive Quiz State ("Your Ideal Caviar")
  const [quizActive, setQuizActive] = useState(false);
  const [eggTexture, setEggTexture] = useState<'soft' | 'firm' | null>(null);
  const [saltiness, setSaltiness] = useState<'mild' | 'moderate' | null>(null);
  const [matchResult, setMatchResult] = useState<any | null>(null);

  // Custom Box Builder State ("The Art of Giving")
  const [boxSelection, setBoxSelection] = useState<'leather' | 'wood' | 'gold-leaf'>('leather');
  const [tinSelection, setTinSelection] = useState<any | null>(null);
  const [spoonAdded, setSpoonAdded] = useState(false);
  const [boxPrice, setBoxPrice] = useState(150);

  // Interactive Species Selector
  const [activeSpecies, setActiveSpecies] = useState<'baerii' | 'oscietra' | 'beluga'>('baerii');

  useEffect(() => {
    async function loadCMS() {
      try {
        const data = await apiFetch('/products');
        setFeatured(data.slice(0, 3));
      } catch (err) {
        console.warn('Failed to load dynamic CMS products, using fallback:', err);
        setFeatured(FALLBACK_PRODUCTS.slice(0, 3));
      }
    }
    loadCMS();
  }, []);

  // Handle caviar matching quiz logic
  const handleQuizSubmit = () => {
    if (!eggTexture || !saltiness) return;
    
    // Simple mock logic to match product from featured list
    let matched = featured[0];
    if (eggTexture === 'firm' && saltiness === 'moderate') {
      matched = featured[1] || featured[0];
    } else if (eggTexture === 'soft') {
      matched = featured[2] || featured[0];
    }
    setMatchResult(matched);
  };

  const resetQuiz = () => {
    setEggTexture(null);
    setSaltiness(null);
    setMatchResult(null);
    setQuizActive(false);
  };

  const getBoxPrice = () => {
    let base = boxSelection === 'gold-leaf' ? 900 : (boxSelection === 'wood' ? 660 : 550);
    if (tinSelection) base += tinSelection.price;
    if (spoonAdded) base += 165;
    return base;
  };

  return (
    <div className="flex flex-col w-full bg-background text-foreground overflow-hidden">
      
      {/* 1. Cinematic Hero Banner */}
      <section className="relative h-[85vh] w-full flex items-center justify-center bg-black">
        {/* Dynamic Video background */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        >
          <source src="https://rova-caviar.com/videos/BANNER_RCM_Mai25_V4.mp4" type="video/mp4" />
        </video>

        {/* Floating gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-black/30" />

        {/* Content Overlay */}
        <div className="relative z-10 text-center px-6 max-w-3xl space-y-6">
          <motion.span 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-[10px] tracking-[0.4em] uppercase text-primary-gold font-mono block"
          >
            Maison de Prestige — Acipenser Reserves
          </motion.span>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-4xl md:text-6xl font-serif tracking-wide text-white uppercase"
          >
            Africa's First Caviar
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-xs md:text-sm text-zinc-200 tracking-wider font-light max-w-xl mx-auto leading-relaxed"
          >
            Nurtured at 1,400 meters above sea level within pristine crater lake springs. A bold gamble culminating in pure culinary excellence.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="pt-4"
          >
            <Link 
              href="/collection"
              className="inline-block px-8 py-4 border border-primary-gold text-primary-gold hover:bg-primary-gold hover:text-black transition-all duration-500 font-light text-xs uppercase tracking-widest rounded"
            >
              Discover Collection
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 2. Brand Story Block */}
      <section className="py-24 px-6 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="text-[10px] tracking-[0.35em] text-primary-gold uppercase font-mono block">A Bold French Gamble</span>
          <h2 className="text-3xl md:text-4xl font-serif tracking-wide uppercase text-foreground leading-tight">
            Once upon a time in Madagascar...
          </h2>
          <p className="text-xs text-muted-gray leading-relaxed font-light font-sans text-justify">
            In 2009, three visionary French entrepreneurs embarked on an extraordinary venture: producing top-grade sustainable caviar in the Southern Hemisphere. They chose Mantasoa, a pristine high-altitude location in Madagascar. Away from industrial corridors, sturgeons grow slowly in cold, oxygen-dense waters, yielding roe that is now served on Michelin-starred tables around the world.
          </p>
          <div className="pt-2">
            <Link 
              href="/collection"
              className="inline-block px-6 py-3 bg-luxury-black text-white hover:bg-zinc-800 transition-colors duration-300 font-light text-[10px] tracking-widest uppercase rounded"
            >
              Order Reserves
            </Link>
          </div>
        </div>

        {/* Visual Showcase Panel */}
        <div className="lg:col-span-5 relative group overflow-hidden rounded border border-card-border shadow-2xl">
          <img 
            src="https://cdn.asa-luxe.com/adc-selection/rova-caviar/storefront/images/2019-Paysage-drone-Remy(53).png"
            alt="Mantasoa Crater Lake"
            className="w-full aspect-[4/3] object-cover transition-transform duration-[1500ms] group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
        </div>
      </section>

      {/* 3. Interactive Configurator Panel: Ideal Caviar Selector */}
      <section className="bg-card border-y border-card-border/60 py-20 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <div className="space-y-2">
            <span className="text-[9px] tracking-[0.35em] text-primary-gold uppercase font-mono block">Gastronomic Profiler</span>
            <h3 className="text-2xl md:text-3xl font-serif uppercase tracking-widest">Find Your Ideal Reserve</h3>
            <p className="text-xs text-muted-gray max-w-md mx-auto">Answer two quick taste preferences to discover the perfect tin matched for your palate.</p>
          </div>

          <div className="bg-background border border-card-border p-8 rounded-lg max-w-xl mx-auto shadow-xl space-y-6 text-left">
            {/* Steps Container */}
            {!matchResult ? (
              <div className="space-y-6">
                {/* Step 1: Egg Texture */}
                <div className="space-y-3">
                  <span className="text-[10px] uppercase tracking-widest text-muted-gray block">1. Select Egg Texture</span>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setEggTexture('soft')}
                      className={`p-4 border rounded text-xs uppercase tracking-widest transition-all ${
                        eggTexture === 'soft' 
                          ? 'border-primary-gold text-primary-gold bg-primary-gold/5 font-semibold' 
                          : 'border-card-border text-foreground hover:border-primary-gold'
                      }`}
                    >
                      Soft & Melting
                    </button>
                    <button
                      onClick={() => setEggTexture('firm')}
                      className={`p-4 border rounded text-xs uppercase tracking-widest transition-all ${
                        eggTexture === 'firm' 
                          ? 'border-primary-gold text-primary-gold bg-primary-gold/5 font-semibold' 
                          : 'border-card-border text-foreground hover:border-primary-gold'
                      }`}
                    >
                      Firm & Pop
                    </button>
                  </div>
                </div>

                {/* Step 2: Salt level */}
                <div className="space-y-3">
                  <span className="text-[10px] uppercase tracking-widest text-muted-gray block">2. Taste & Salt Profile</span>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setSaltiness('mild')}
                      className={`p-4 border rounded text-xs uppercase tracking-widest transition-all ${
                        saltiness === 'mild' 
                          ? 'border-primary-gold text-primary-gold bg-primary-gold/5 font-semibold' 
                          : 'border-card-border text-foreground hover:border-primary-gold'
                      }`}
                    >
                      Mild & Buttery
                    </button>
                    <button
                      onClick={() => setSaltiness('moderate')}
                      className={`p-4 border rounded text-xs uppercase tracking-widest transition-all ${
                        saltiness === 'moderate' 
                          ? 'border-primary-gold text-primary-gold bg-primary-gold/5 font-semibold' 
                          : 'border-card-border text-foreground hover:border-primary-gold'
                      }`}
                    >
                      Briny & Mineral
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <button
                  onClick={handleQuizSubmit}
                  disabled={!eggTexture || !saltiness}
                  className={`w-full py-4 rounded text-xs uppercase tracking-widest font-semibold transition-all duration-300 ${
                    eggTexture && saltiness
                      ? 'bg-primary-gold text-black hover:bg-primary-gold-hover cursor-pointer'
                      : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed'
                  }`}
                >
                  Retrieve Grading Match
                </button>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-4 py-4"
              >
                <Award className="w-12 h-12 text-primary-gold mx-auto" />
                <p className="text-[10px] uppercase tracking-[0.25em] text-primary-gold font-mono">Matched Sturgeon Grading Selection</p>
                <h4 className="text-xl font-serif uppercase tracking-wider text-foreground">{matchResult.name}</h4>
                <p className="text-xs text-muted-gray max-w-sm mx-auto leading-relaxed">{matchResult.description}</p>
                
                <div className="flex gap-4 justify-center pt-4">
                  <button
                    onClick={resetQuiz}
                    className="px-6 py-3 border border-card-border hover:border-foreground text-foreground transition-colors font-light text-[10px] tracking-widest uppercase rounded cursor-pointer"
                  >
                    Reset Profiler
                  </button>
                  <Link
                    href={`/collection/${matchResult.slug}`}
                    className="px-6 py-3 bg-primary-gold hover:bg-primary-gold-hover text-black transition-colors font-semibold text-[10px] tracking-widest uppercase rounded"
                  >
                    Configure weights
                  </Link>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Heritage Feature Blocks (3 columns) */}
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          
          {/* Card 1 */}
          <div className="space-y-4 p-6 border border-card-border bg-card/40 rounded transition-all duration-500 hover:border-primary-gold/30">
            <div className="w-12 h-12 rounded-full border border-primary-gold/30 flex items-center justify-center mx-auto text-primary-gold">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-serif uppercase tracking-widest">Maison Insignia Heritage</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light">
              Our signature emblem represents the absolute benchmark of luxury sturgeon caviar. Stamped onto every tin as a decree of authenticity.
            </p>
          </div>

          {/* Card 2 */}
          <div className="space-y-4 p-6 border border-card-border bg-card/40 rounded transition-all duration-500 hover:border-primary-gold/30">
            <div className="w-12 h-12 rounded-full border border-primary-gold/30 flex items-center justify-center mx-auto text-primary-gold">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-serif uppercase tracking-widest">Cellar Pairing Liaison</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light">
              In alliance with world-class distillers and chefs, we create pairings with chilled mineral springs and toasted blinis to release natural marine profiles.
            </p>
          </div>

          {/* Card 3 */}
          <div className="space-y-4 p-6 border border-card-border bg-card/40 rounded transition-all duration-500 hover:border-primary-gold/30">
            <div className="w-12 h-12 rounded-full border border-primary-gold/30 flex items-center justify-center mx-auto text-primary-gold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-serif uppercase tracking-widest">White Glove Protocol</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light">
              Every reserve dispatch container features active cellular telemetry tags. This maintains cold-chain parameters below zero throughout global maritime escort.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Heritage Feature Blocks (3 columns) */}
      <section className="py-24 px-6 max-w-7xl mx-auto space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          
          {/* Card 1 */}
          <div className="space-y-4 p-6 border border-card-border bg-card/40 rounded transition-all duration-500 hover:border-primary-gold/30">
            <div className="w-12 h-12 rounded-full border border-primary-gold/30 flex items-center justify-center mx-auto text-primary-gold">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-serif uppercase tracking-widest">Maison Insignia Heritage</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light">
              Our signature emblem represents the absolute benchmark of luxury sturgeon caviar. Stamped onto every tin as a decree of authenticity.
            </p>
          </div>

          {/* Card 2 */}
          <div className="space-y-4 p-6 border border-card-border bg-card/40 rounded transition-all duration-500 hover:border-primary-gold/30">
            <div className="w-12 h-12 rounded-full border border-primary-gold/30 flex items-center justify-center mx-auto text-primary-gold">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-serif uppercase tracking-widest">Cellar Pairing Liaison</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light">
              In alliance with world-class distillers and chefs, we create pairings with chilled mineral springs and toasted blinis to release natural marine profiles.
            </p>
          </div>

          {/* Card 3 */}
          <div className="space-y-4 p-6 border border-card-border bg-card/40 rounded transition-all duration-500 hover:border-primary-gold/30">
            <div className="w-12 h-12 rounded-full border border-primary-gold/30 flex items-center justify-center mx-auto text-primary-gold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-serif uppercase tracking-widest">White Glove Protocol</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light">
              Every reserve dispatch container features active cellular telemetry tags. This maintains cold-chain parameters below zero throughout global maritime escort.
            </p>
          </div>
        </div>
      </section>

      {/* NEW SECTION A: Interactive Sturgeon Species Explorer Slider */}
      <section className="bg-card border-t border-card-border/60 py-24 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-[9px] tracking-[0.35em] text-primary-gold uppercase font-mono block">Cellar Knowledge Ledger</span>
            <h3 className="text-2xl md:text-3xl font-serif uppercase tracking-widest">Sturgeon Species Glossary</h3>
            <p className="text-xs text-muted-gray max-w-sm mx-auto font-light">Select a pure sturgeon classification below to study its maturity age, egg profile, and character.</p>
          </div>

          {/* Switcher Tab header */}
          <div className="flex justify-center gap-4 text-[10px] uppercase font-mono tracking-widest border-b border-card-border/40 pb-4 max-w-md mx-auto">
            {[
              { label: 'Baerii (Siberian)', key: 'baerii' },
              { label: 'Oscietra', key: 'oscietra' },
              { label: 'Beluga', key: 'beluga' }
            ].map((sp) => (
              <button
                key={sp.key}
                onClick={() => setActiveSpecies(sp.key as any)}
                className={`pb-2 relative transition-colors cursor-pointer ${
                  activeSpecies === sp.key ? 'text-primary-gold font-semibold' : 'text-muted-gray hover:text-foreground'
                }`}
              >
                {sp.label}
                {activeSpecies === sp.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-primary-gold" />
                )}
              </button>
            ))}
          </div>

          {/* Switcher Content */}
          <div className="bg-background border border-card-border p-8 rounded-lg shadow-xl max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-[9px] tracking-[0.25em] text-primary-gold uppercase font-mono block">Sensory Profile Specs:</span>
              <h4 className="text-xl font-serif uppercase tracking-wider text-foreground">
                {activeSpecies === 'baerii' && 'Siberian Baerii Reserve'}
                {activeSpecies === 'oscietra' && 'Royal Oscietra Reserve'}
                {activeSpecies === 'beluga' && 'Imperial Beluga Reserve'}
              </h4>
              <p className="text-xs text-muted-gray leading-relaxed font-light">
                {activeSpecies === 'baerii' && 'Harvested from the Siberian Acipenser baerii sturgeon. Yields small to medium, dark-grey to jet-black pearls with a clean, mineral, and salty finish.'}
                {activeSpecies === 'oscietra' && 'Renowned for its deep amber golden pearls and robust, complex profile. Harvested from the Acipenser gueldenstaedtii sturgeon, yielding a sophisticated hazelnut taste.'}
                {activeSpecies === 'beluga' && 'The absolute pinnacle of caviar, sourced from the majestic Huso huso. Large silver-grey pearls offering a sublime, creamy melt with buttery undertones.'}
              </p>

              {/* Specs List */}
              <div className="grid grid-cols-2 gap-4 pt-2 text-[10px] uppercase font-mono tracking-widest font-light text-muted-gray">
                <div>
                  <span className="text-[9px] text-primary-gold block">Maturity Age:</span>
                  <p className="text-xs text-foreground font-semibold font-mono">
                    {activeSpecies === 'baerii' && '7-8 Years'}
                    {activeSpecies === 'oscietra' && '12-15 Years'}
                    {activeSpecies === 'beluga' && '18-20 Years'}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] text-primary-gold block">Pearl Size:</span>
                  <p className="text-xs text-foreground font-semibold font-mono">
                    {activeSpecies === 'baerii' && '2.5 mm'}
                    {activeSpecies === 'oscietra' && '3.0 mm'}
                    {activeSpecies === 'beluga' && '3.5 mm'}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] text-primary-gold block">Texture:</span>
                  <p className="text-xs text-foreground font-semibold">
                    {activeSpecies === 'baerii' && 'Velvety & Delicate'}
                    {activeSpecies === 'oscietra' && 'Firm & Pop'}
                    {activeSpecies === 'beluga' && 'Sublime Cream Melt'}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] text-primary-gold block">Sensory Note:</span>
                  <p className="text-xs text-foreground font-semibold">
                    {activeSpecies === 'baerii' && 'Crisp Sea Salt'}
                    {activeSpecies === 'oscietra' && 'Toasted Hazelnut'}
                    {activeSpecies === 'beluga' && 'Rich Velvet Butter'}
                  </p>
                </div>
              </div>
            </div>

            {/* Spec visual tin representation */}
            <div className="border border-card-border rounded bg-card-border/10 p-6 flex items-center justify-center aspect-square">
              <img 
                src={
                  activeSpecies === 'baerii' ? '/images/products/siberian-baerii.jpg' : 
                  (activeSpecies === 'oscietra' ? '/images/products/royal-oscietra.jpg' : '/images/products/imperial-beluga.jpg')
                } 
                alt="Caviar Tin" 
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-103"
                onError={(e) => {
                  // Fallback generic placeholder if product image doesn't load
                  (e.target as HTMLImageElement).src = '/images/brand/logo_transparent.png';
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTION B: Cellar Journey Lifecycle Timeline */}
      <section className="py-24 px-6 max-w-5xl mx-auto space-y-16">
        <div className="text-center space-y-2">
          <span className="text-[9px] tracking-[0.35em] text-primary-gold uppercase font-mono block">Caspian to Crater</span>
          <h3 className="text-2xl md:text-3xl font-serif uppercase tracking-widest">The Cellar Journey</h3>
          <p className="text-xs text-muted-gray max-w-sm mx-auto font-light">Trace the dedicated lifecycle and rigorous hand-selection protocol of our sturgeon allocations.</p>
        </div>

        <div className="relative border-l border-card-border/60 pl-8 ml-4 space-y-12">
          
          {/* Phase 1 */}
          <div className="relative space-y-2">
            <div className="absolute -left-[41px] top-0 w-6 h-6 rounded-full bg-background border-2 border-primary-gold flex items-center justify-center text-[9px] font-mono font-bold text-primary-gold">
              01
            </div>
            <h4 className="text-xs uppercase tracking-widest text-foreground font-semibold">Incubation & Alpine Hatching</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light max-w-xl">
              Spawning processes begin within climate-controlled incubation rooms designed to mimic natural Siberian river beds. Constant telemetry monitors clean water saturation.
            </p>
          </div>

          {/* Phase 2 */}
          <div className="relative space-y-2">
            <div className="absolute -left-[41px] top-0 w-6 h-6 rounded-full bg-background border-2 border-primary-gold flex items-center justify-center text-[9px] font-mono font-bold text-primary-gold">
              02
            </div>
            <h4 className="text-xs uppercase tracking-widest text-foreground font-semibold">High-Altitude Open Lake Growth</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light max-w-xl">
              Sturgeons transition to floating, cellular-monitored cages in Lake Mantasoa, situated 1,400 meters above sea level. This high altitude preserves constant sub-zero water density.
            </p>
          </div>

          {/* Phase 3 */}
          <div className="relative space-y-2">
            <div className="absolute -left-[41px] top-0 w-6 h-6 rounded-full bg-background border-2 border-primary-gold flex items-center justify-center text-[9px] font-mono font-bold text-primary-gold">
              03
            </div>
            <h4 className="text-xs uppercase tracking-widest text-foreground font-semibold">Grading and Seal Decree</h4>
            <p className="text-[11px] text-muted-gray leading-relaxed font-light max-w-xl">
              Upon maturity, the master caviarist executes manual grading scrolls, evaluating egg size and salt parameters to hand-seal each tin allocation.
            </p>
          </div>
        </div>
      </section>

      {/* NEW SECTION C: Sensory Ritual Protocols */}
      <section className="bg-card border-t border-card-border/60 py-24 px-6 text-center">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="space-y-2">
            <span className="text-[9px] tracking-[0.35em] text-primary-gold uppercase font-mono block">Connoisseur Protocols</span>
            <h3 className="text-2xl md:text-3xl font-serif uppercase tracking-widest">Sensory Tasting Rituals</h3>
            <p className="text-xs text-muted-gray max-w-sm mx-auto font-light">Follow the exact sensory steps to fully release the delicate marine oils of our caviars.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Step 1 */}
            <div className="space-y-3 p-6 bg-background border border-card-border rounded shadow-sm">
              <span className="text-[9px] tracking-[0.25em] text-primary-gold uppercase font-mono block">Step 01 / Etiquette</span>
              <h4 className="text-xs uppercase tracking-wider font-semibold text-foreground">Spoon Selection</h4>
              <p className="text-[11px] text-muted-gray leading-relaxed font-light">
                Always serve using a mother-of-pearl spoon. Standard metal flatware causes instant iron oxidization, corrupting the buttery egg finish.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-3 p-6 bg-background border border-card-border rounded shadow-sm">
              <span className="text-[9px] tracking-[0.25em] text-primary-gold uppercase font-mono block">Step 02 / Temperature</span>
              <h4 className="text-xs uppercase tracking-wider font-semibold text-foreground">Ice Servings</h4>
              <p className="text-[11px] text-muted-gray leading-relaxed font-light">
                Serve tins directly embedded on a dish of crushed ice, maintaining storage parameters of -2°C to +2°C to lock in the velvety melt.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-3 p-6 bg-background border border-card-border rounded shadow-sm">
              <span className="text-[9px] tracking-[0.25em] text-primary-gold uppercase font-mono block">Step 03 / Liaison</span>
              <h4 className="text-xs uppercase tracking-wider font-semibold text-foreground">Beverage Companion</h4>
              <p className="text-[11px] text-muted-gray leading-relaxed font-light">
                Pair with chilled mineral spring water (neat) or dry champagne. Neutral, clean beverages help cleanse the palate between tastings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Custom Box Builder: The Art of Giving */}
      <section className="bg-[#0B0B0C] border-t border-card-border/20 text-[#F5F5F3] py-24 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] tracking-[0.4em] text-primary-gold uppercase font-mono block">Tailor-Made Gift Boxes</span>
            <h3 className="text-3xl font-serif uppercase tracking-wider text-white">The Art of Giving</h3>
            <p className="text-xs text-muted-gray leading-relaxed font-light">
              Create a custom gift allocation box. Choose from our luxury presentation cases, select an exclusive sturgeon tin, and add premium accessories.
            </p>

            <div className="space-y-4 pt-4 text-[10px] uppercase font-mono tracking-widest">
              {/* Option 1: Box Style */}
              <div className="space-y-2">
                <span className="text-muted-gray block">1. Presentation Case</span>
                <div className="flex gap-2">
                  {['leather', 'wood', 'gold-leaf'].map((style) => (
                    <button
                      key={style}
                      onClick={() => setBoxSelection(style as any)}
                      className={`px-3 py-2 border rounded text-[9px] transition-all cursor-pointer ${
                        boxSelection === style 
                          ? 'border-primary-gold text-primary-gold font-bold bg-primary-gold/5' 
                          : 'border-card-border text-muted-gray hover:text-white'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Option 2: Tin Select */}
              <div className="space-y-2">
                <span className="text-muted-gray block">2. Featured Tin Allocation</span>
                <div className="flex gap-2">
                  {featured.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setTinSelection(tinSelection?.id === p.id ? null : p)}
                      className={`px-3 py-2 border rounded text-[9px] transition-all cursor-pointer ${
                        tinSelection?.id === p.id 
                          ? 'border-primary-gold text-primary-gold font-bold bg-primary-gold/5' 
                          : 'border-card-border text-muted-gray hover:text-white'
                      }`}
                    >
                      {p.name.replace('Graded ', '')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Option 3: Accessory Spoon */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="spoon"
                  checked={spoonAdded}
                  onChange={(e) => setSpoonAdded(e.target.checked)}
                  className="w-4 h-4 accent-primary-gold border border-card-border cursor-pointer"
                />
                <label htmlFor="spoon" className="text-muted-gray hover:text-white cursor-pointer select-none">
                  Add Mother-of-pearl spoon (+165 AED)
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#121214] border border-card-border/60 p-8 rounded-lg space-y-6">
            <h4 className="text-sm font-serif tracking-widest text-white uppercase text-center border-b border-card-border/30 pb-4">
              Custom Presentation Box Preview
            </h4>

            {/* Graphic simulation block */}
            <div className="h-44 border border-dashed border-card-border/50 rounded flex items-center justify-center relative">
              <div className="text-center space-y-2">
                <span className="text-[10px] tracking-widest text-primary-gold uppercase font-mono block">Configuration Composition:</span>
                <p className="text-xs text-white uppercase font-serif tracking-wider">
                  Luxury {boxSelection} case
                </p>
                {tinSelection && (
                  <p className="text-[10px] text-zinc-300 uppercase font-mono tracking-widest">
                    + {tinSelection.name} tin (50g)
                  </p>
                )}
                {spoonAdded && (
                  <p className="text-[10px] text-zinc-400 uppercase font-mono tracking-widest">
                    + Mother-of-Pearl spoon
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pt-4">
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-gray uppercase font-mono tracking-wider">Total Value:</span>
                <span className="text-2xl font-mono text-primary-gold block font-semibold">{getBoxPrice().toLocaleString()} AED</span>
              </div>
              
              <Link
                href="/collection"
                className="px-8 py-4 bg-primary-gold hover:bg-primary-gold-hover text-black transition-colors font-semibold text-xs uppercase tracking-widest rounded cursor-pointer"
              >
                Inquire Allocation
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
