"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  FileText, 
  LogOut, 
  ArrowLeft, 
  Lock, 
  Menu, 
  X,
  Shield,
  Sparkles,
  BookOpen,
  Image
} from 'lucide-react';

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Orders Log', href: '/admin/orders', icon: ShoppingBag },
  { name: 'CRM Clients', href: '/admin/crm', icon: Users },
  { name: 'CMS & Campaigns', href: '/admin/cms', icon: FileText },
  { name: 'Editorial Blogs', href: '/admin/cms/blogs', icon: BookOpen },
  { name: 'Media Assets', href: '/admin/cms/media', icon: Image },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Auth Guard: Redirect non-admins
  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      router.push('/login?redirect=/admin/dashboard');
    }
  }, [user, isAdmin, isLoading, router]);

  // Close sidebar on navigation change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="relative w-16 h-16 mb-4">
          <div className="absolute inset-0 border-t-2 border-primary-gold rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-r-2 border-primary-gold/45 rounded-full animate-spin animate-reverse"></div>
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-primary-gold font-light animate-pulse">
          Authenticating Administrative Session...
        </p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
        <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-full mb-6">
          <Lock className="w-8 h-8 text-red-400" />
        </div>
        <h2 className="text-2xl font-serif tracking-widest text-white mb-2">ACCESS RESTRICTED</h2>
        <p className="text-sm text-muted-gray max-w-md font-light mb-8">
          Only authenticated sturgeon cellar administrators are authorized to enter this suite.
        </p>
        <Link 
          href="/login?redirect=/admin/dashboard"
          className="border border-primary-gold text-primary-gold hover:bg-primary-gold hover:text-black transition-all duration-300 px-6 py-2 text-xs tracking-widest uppercase font-light"
        >
          Authenticate Login
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060606] flex text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-card border-r border-card-border/50 shrink-0 sticky top-0 h-screen">
        {/* Sidebar Header */}
        <div className="h-20 border-b border-card-border/30 flex items-center px-6 gap-3">
          <img 
            src="/images/brand/logo_transparent.png" 
            className="h-8 w-auto opacity-95 filter brightness-110" 
            alt="The Caviarist Logo" 
          />
          <div className="flex flex-col">
            <span className="text-xs font-serif tracking-[0.2em] text-primary-gold font-medium leading-none">THE CAVIARIST</span>
            <span className="text-[8px] tracking-[0.2em] text-muted-gray uppercase mt-1 font-light flex items-center gap-0.5 leading-none">
              <Shield className="w-2 h-2 text-primary-gold/60" /> Admin Suite
            </span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-2">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase font-light rounded transition-all duration-200 border ${
                  isActive 
                    ? 'bg-primary-gold/5 border-primary-gold/20 text-primary-gold' 
                    : 'border-transparent text-muted-gray hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-primary-gold' : ''}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-card-border/30 space-y-2">
          <div className="px-4 py-2 text-xs font-light text-muted-gray border border-card-border/40 rounded bg-white/[0.01]">
            <p className="truncate text-white text-[10px] font-medium">{user.name}</p>
            <p className="truncate text-[9px] text-muted-gray mt-0.5">{user.email}</p>
          </div>

          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 text-xs text-muted-gray hover:text-white transition-colors duration-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </Link>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-xs text-red-400 hover:text-red-300 transition-colors duration-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#090909]/90 backdrop-blur border-b border-card-border/40 z-30 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <img 
            src="/images/brand/logo_transparent.png" 
            className="h-7 w-auto opacity-95 filter brightness-110" 
            alt="The Caviarist Logo" 
          />
          <div className="flex flex-col">
            <span className="text-xs font-serif tracking-[0.2em] text-primary-gold leading-none">THE CAVIARIST</span>
            <span className="text-[8px] tracking-widest text-muted-gray uppercase mt-0.5 leading-none">Admin</span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1 text-muted-gray hover:text-white"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-20 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 h-full bg-card border-r border-card-border/50 flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="h-16 flex items-center px-6 gap-2 border-b border-card-border/30">
              <img 
                src="/images/brand/logo_transparent.png" 
                className="h-7 w-auto opacity-95 filter brightness-110" 
                alt="The Caviarist Logo" 
              />
              <div className="flex flex-col">
                <span className="text-xs font-serif tracking-[0.2em] text-primary-gold leading-none">THE CAVIARIST</span>
                <span className="text-[8px] tracking-widest text-muted-gray uppercase mt-0.5 leading-none">Admin Suite</span>
              </div>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-1.5">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase font-light rounded border ${
                      isActive 
                        ? 'bg-primary-gold/5 border-primary-gold/20 text-primary-gold' 
                        : 'border-transparent text-muted-gray'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-card-border/30 space-y-2">
              <div className="px-4 py-2 text-xs font-light text-muted-gray bg-white/[0.01] border border-card-border/40 rounded">
                <p className="truncate text-white text-[10px]">{user.name}</p>
                <p className="truncate text-[9px]">{user.email}</p>
              </div>

              <Link
                href="/"
                className="flex items-center gap-3 px-4 py-2 text-xs text-muted-gray"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Storefront</span>
              </Link>

              <button
                onClick={logout}
                className="flex w-full items-center gap-3 px-4 py-2 text-xs text-red-400 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Main Content scroll window */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10 pt-24 lg:pt-10">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
