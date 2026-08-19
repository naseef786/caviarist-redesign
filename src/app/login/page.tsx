"use client";

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();

  const [isLoginTab, setIsLoginTab] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLoginTab) {
        const user = await login(email, password);
        if (user.role === 'ADMIN') {
          router.push('/admin/dashboard');
        } else {
          router.push('/collection');
        }
      } else {
        await register(email, password, name);
        setIsLoginTab(true);
        setPassword('');
        setError('Registration successful! Please log in to your account.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center py-24 px-6 relative overflow-hidden bg-background">
      {/* Background decoration backing */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-5 blur-[2px] scale-105"
        style={{ backgroundImage: `url('/images/brand/cellar-bg.jpg')` }}
      />
      <div className="absolute inset-0 bg-card/60 backdrop-blur-xs" />

      <div className="relative z-10 w-full max-w-md bg-card border border-card-border p-10 rounded shadow-2xl space-y-8">
        
        {/* Branding header */}
        <div className="text-center flex flex-col items-center space-y-2">
          <img 
            src="/images/brand/logo_transparent.png" 
            className="h-12 w-auto mb-2 opacity-95 filter invert dark:invert-0" 
            alt="The Caviarist Logo" 
          />
          <h2 className="text-xl font-serif tracking-[0.25em] font-light text-foreground uppercase leading-none">
            THE CAVIARIST
          </h2>
          <p className="text-[9px] tracking-[0.25em] text-primary-gold uppercase font-mono font-semibold">
            ROVA RÉSERVE PORTAL
          </p>
        </div>

        {/* Banner */}
        {error && (
          <div className={`p-4 border rounded text-xs tracking-wider uppercase font-light text-center ${
            error.includes('successful')
              ? 'border-primary-gold/30 bg-primary-gold/5 text-primary-gold'
              : 'border-red-400/30 bg-red-400/5 text-red-400'
          }`}>
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-card-border">
          <button
            onClick={() => { setIsLoginTab(true); setError(''); }}
            className={`flex-1 pb-3 text-xs uppercase tracking-widest font-light transition-all duration-300 border-b cursor-pointer ${
              isLoginTab ? 'border-primary-gold text-foreground font-semibold font-mono' : 'border-transparent text-muted-gray hover:text-foreground'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLoginTab(false); setError(''); }}
            className={`flex-1 pb-3 text-xs uppercase tracking-widest font-light transition-all duration-300 border-b cursor-pointer ${
              !isLoginTab ? 'border-primary-gold text-foreground font-semibold font-mono' : 'border-transparent text-muted-gray hover:text-foreground'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Inputs */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginTab && (
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-muted-gray">Full Name</label>
              <input
                type="text"
                placeholder="VALERIE DUPONT"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLoginTab}
                className="w-full bg-background border border-card-border rounded px-4 py-3 text-xs font-light tracking-wider placeholder:text-muted-gray/30 text-foreground outline-none focus:border-primary-gold"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest text-muted-gray font-mono">Email Address</label>
            <input
              type="email"
              placeholder="CLIENT@LUXURY.COM"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-background border border-card-border rounded px-4 py-3 text-xs font-light tracking-wider placeholder:text-muted-gray/30 text-foreground outline-none focus:border-primary-gold uppercase font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-widest text-muted-gray font-mono">Password</label>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-background border border-card-border rounded px-4 py-3 text-xs font-light tracking-wider placeholder:text-muted-gray/30 text-foreground outline-none focus:border-primary-gold"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-primary-gold hover:bg-primary-gold-hover text-black transition-colors duration-300 font-semibold text-xs uppercase tracking-[0.2em] rounded mt-6 cursor-pointer"
          >
            {loading ? 'Processing...' : (isLoginTab ? 'Access Allocation' : 'Register Account')}
          </button>
        </form>

        {/* Quick Access credentials */}
        <div className="border-t border-card-border/50 pt-4 text-[9px] text-muted-gray font-light uppercase tracking-wider space-y-1">
          <p className="text-primary-gold font-medium">Developer Quick access:</p>
          <p>Admin: <span className="font-mono text-foreground font-semibold">admin@thecaviarist.com</span> / <span className="font-mono text-foreground font-semibold">LuxuryCaviar2026!</span></p>
          <p>VIP Buyer: <span className="font-mono text-foreground font-semibold">valerie.dupont@luxury.com</span> / <span className="font-mono text-foreground font-semibold">CustomerPass2026!</span></p>
        </div>
      </div>
    </div>
  );
}
