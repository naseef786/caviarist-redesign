"use client";

import React, { useState, useEffect } from 'react';
import { apiFetch, API_BASE_URL } from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { 
  Download, 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Activity, 
  ArrowUpRight,
  Sparkles,
  Calendar,
  Layers,
  ChevronDown
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface OverviewData {
  totalRevenue: number;
  todayRevenue: number;
  weekRevenue: number;
  monthRevenue: number;
  newOrders: number;
  processingOrders: number;
  deliveredOrders: number;
  totalCustomers: number;
  returningCustomers: number;
  newCustomers: number;
  averageOrderValue: number;
  totalSales: number;
}

interface SalesTrend {
  date: string;
  revenue: number;
  orders: number;
}

interface CustomerTrend {
  date: string;
  count: number;
}

interface ProductPerf {
  name: string;
  unitsSold: number;
  revenue: number;
}

interface SalesData {
  revenueTrends: SalesTrend[];
  customerGrowth: CustomerTrend[];
  productPerformance: ProductPerf[];
}

export default function AdminDashboard() {
  const { token } = useAuth();
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [sales, setSales] = useState<SalesData | null>(null);
  const [timeRange, setTimeRange] = useState<number>(30); // 30 or 90 or 365
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function fetchDashboardData() {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, salesRes] = await Promise.all([
          apiFetch('/analytics/overview'),
          apiFetch(`/analytics/sales?days=${timeRange}`)
        ]);
        setOverview(overviewRes);
        setSales(salesRes);
      } catch (err: any) {
        console.error('Failed to load dashboard analytics:', err);
        setError(err.message || 'Failed to fetch executive analytics.');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [token, timeRange]);

  const handleExport = (type: string) => {
    if (!token) return;
    const downloadUrl = `${API_BASE_URL}/analytics/export?type=${type}&token=${token}`;
    window.open(downloadUrl, '_blank');
    setExportOpen(false);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(val);
  };

  if (loading && !overview) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-t-2 border-primary-gold rounded-full animate-spin mb-4"></div>
        <p className="text-xs uppercase tracking-widest text-muted-gray">Fetching cellar analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-red-950/20 border border-red-500/20 rounded max-w-2xl mx-auto text-center space-y-4">
        <h3 className="text-sm uppercase tracking-widest text-red-400 font-medium">Dashboard Offline</h3>
        <p className="text-xs text-muted-gray leading-relaxed font-light">{error}</p>
        <button
          onClick={() => setTimeRange(timeRange)}
          className="border border-white/10 hover:border-white/30 text-white transition-colors duration-200 px-4 py-2 text-[10px] tracking-widest uppercase font-light"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-card-border/30 pb-6">
        <div>
          <h1 className="text-3xl font-serif tracking-widest text-white">EXECUTIVE ANALYTICS</h1>
          <p className="text-xs text-muted-gray font-light mt-1 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary-gold" /> Real-time boutique revenue, sturgeon variety leaderboards, and client CRM records.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 relative self-start sm:self-auto">
          {/* Time range select */}
          <div className="flex items-center bg-card border border-card-border/50 rounded p-0.5">
            {[30, 90].map((days) => (
              <button
                key={days}
                onClick={() => setTimeRange(days)}
                className={`px-3 py-1.5 text-[10px] tracking-widest uppercase font-light rounded transition-colors duration-150 ${
                  timeRange === days 
                    ? 'bg-primary-gold text-black font-semibold' 
                    : 'text-muted-gray hover:text-white'
                }`}
              >
                {days} Days
              </button>
            ))}
          </div>

          {/* Export Report Dropdown */}
          <div className="relative">
            <button
              onClick={() => setExportOpen(!exportOpen)}
              className="flex items-center gap-2 bg-[#121212] border border-primary-gold/40 hover:border-primary-gold text-primary-gold hover:bg-primary-gold/5 transition-all duration-300 px-4 py-2 rounded text-[10px] tracking-widest uppercase font-light cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Reports</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {exportOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-card border border-card-border/80 rounded shadow-xl z-10 py-1 divide-y divide-card-border/40">
                <button
                  onClick={() => handleExport('orders')}
                  className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest uppercase font-light text-muted-gray hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  Orders History CSV
                </button>
                <button
                  onClick={() => handleExport('customers')}
                  className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest uppercase font-light text-muted-gray hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  Client Database CSV
                </button>
                <button
                  onClick={() => handleExport('revenue')}
                  className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest uppercase font-light text-muted-gray hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  Sales Revenue CSV
                </button>
                <button
                  onClick={() => handleExport('products')}
                  className="w-full text-left px-4 py-2.5 text-[10px] tracking-widest uppercase font-light text-muted-gray hover:text-white hover:bg-white/5 cursor-pointer"
                >
                  Variety Sales CSV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Revenue */}
          <div className="glass border border-white/5 rounded p-6 relative overflow-hidden group hover:border-primary-gold/20 transition-all duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
              <TrendingUp className="w-24 h-24 text-primary-gold" />
            </div>
            <p className="text-[10px] tracking-[0.2em] text-muted-gray uppercase font-light">Cumulative Revenue</p>
            <h3 className="text-3xl font-serif text-white mt-3 font-medium">{formatCurrency(overview.totalRevenue)}</h3>
            <div className="mt-4 flex flex-col gap-1 text-[10px] text-muted-gray tracking-wide font-light">
              <div className="flex justify-between border-b border-card-border/20 pb-1">
                <span>TODAY'S TRANSACTIONS:</span>
                <span className="text-primary-gold font-mono font-medium">{formatCurrency(overview.todayRevenue)}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>30-DAY SALES SUMMARY:</span>
                <span className="text-white font-mono font-medium">{formatCurrency(overview.monthRevenue)}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Sales Allocations */}
          <div className="glass border border-white/5 rounded p-6 relative overflow-hidden group hover:border-primary-gold/20 transition-all duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
              <ShoppingBag className="w-24 h-24 text-primary-gold" />
            </div>
            <p className="text-[10px] tracking-[0.2em] text-muted-gray uppercase font-light">Total Allocations</p>
            <h3 className="text-3xl font-serif text-white mt-3 font-medium">{overview.totalSales} <span className="text-xs font-sans text-muted-gray">Orders</span></h3>
            <div className="mt-4 flex flex-col gap-1 text-[10px] text-muted-gray tracking-wide font-light">
              <div className="flex justify-between border-b border-card-border/20 pb-1">
                <span>AVERAGE ORDER VALUE:</span>
                <span className="text-primary-gold font-mono font-medium">{formatCurrency(overview.averageOrderValue)}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>ESTIMATED VAT (5%):</span>
                <span className="text-white font-mono font-medium">{formatCurrency(overview.totalRevenue * 0.05)}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Clientele */}
          <div className="glass border border-white/5 rounded p-6 relative overflow-hidden group hover:border-primary-gold/20 transition-all duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
              <Users className="w-24 h-24 text-primary-gold" />
            </div>
            <p className="text-[10px] tracking-[0.2em] text-muted-gray uppercase font-light">Clientele Registry</p>
            <h3 className="text-3xl font-serif text-white mt-3 font-medium">{overview.totalCustomers} <span className="text-xs font-sans text-muted-gray">VIPs</span></h3>
            <div className="mt-4 flex flex-col gap-1 text-[10px] text-muted-gray tracking-wide font-light">
              <div className="flex justify-between border-b border-card-border/20 pb-1">
                <span>RETURNING CONNOISSEURS:</span>
                <span className="text-primary-gold font-mono font-medium">{overview.returningCustomers}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>NEW FIRST-TIME REGISTRY:</span>
                <span className="text-white font-mono font-medium">{overview.newCustomers}</span>
              </div>
            </div>
          </div>

          {/* Card 4: Operations */}
          <div className="glass border border-white/5 rounded p-6 relative overflow-hidden group hover:border-primary-gold/20 transition-all duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
              <Activity className="w-24 h-24 text-primary-gold" />
            </div>
            <p className="text-[10px] tracking-[0.2em] text-muted-gray uppercase font-light">Fulfillment Queue</p>
            <h3 className="text-3xl font-serif text-white mt-3 font-medium">
              {overview.newOrders + overview.processingOrders} <span className="text-xs font-sans text-primary-gold">Active</span>
            </h3>
            <div className="mt-4 flex flex-col gap-1 text-[10px] text-muted-gray tracking-wide font-light">
              <div className="flex justify-between border-b border-card-border/20 pb-1">
                <span>PENDING / INCOMING:</span>
                <span className="text-yellow-500 font-mono font-medium">{overview.newOrders}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>TRANSIT / PROCESSING:</span>
                <span className="text-primary-gold font-mono font-medium">{overview.processingOrders}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visual Analytics Sections */}
      {mounted && sales && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Revenue Area Chart */}
          <div className="lg:col-span-8 bg-card border border-card-border/50 rounded p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary-gold" />
                <h3 className="text-xs tracking-widest uppercase font-medium text-white">Daily Revenue & Order Trends</h3>
              </div>
              <span className="text-[9px] tracking-widest text-muted-gray uppercase">
                Reporting Window: {timeRange} Days
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={sales.revenueTrends}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C5A880" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#C5A880" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#555" 
                    tick={{ fontSize: 9, fill: '#888' }} 
                    axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
                  />
                  <YAxis 
                    stroke="#555" 
                    tick={{ fontSize: 9, fill: '#888' }} 
                    axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
                    tickFormatter={(v) => `${v} AED`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#121212',
                      borderColor: 'rgba(255,255,255,0.08)',
                      borderRadius: 4,
                      fontSize: 11,
                      color: '#fff',
                    }}
                    formatter={(value: any) => [`${value.toLocaleString()} AED`, 'Revenue']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#C5A880" 
                    strokeWidth={1.5}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Product Performance Bar Chart */}
          <div className="lg:col-span-4 bg-card border border-card-border/50 rounded p-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary-gold" />
                <h3 className="text-xs tracking-widest uppercase font-medium text-white">Variety Performance</h3>
              </div>

              {/* Product Leaderboard List */}
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {sales.productPerformance.map((prod, index) => {
                  const maxRevenue = Math.max(...sales.productPerformance.map(p => p.revenue), 1);
                  const widthPercent = Math.round((prod.revenue / maxRevenue) * 100);

                  return (
                    <div key={prod.name} className="space-y-1">
                      <div className="flex justify-between text-[10px] tracking-wide font-light">
                        <span className="truncate text-white max-w-[200px]">{prod.name}</span>
                        <span className="font-mono text-primary-gold font-medium">{formatCurrency(prod.revenue)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-white/[0.02] h-1.5 rounded-full overflow-hidden border border-white/5">
                          <div 
                            className="bg-gradient-to-r from-primary-gold/40 to-primary-gold h-full rounded-full transition-all duration-500" 
                            style={{ width: `${widthPercent}%` }}
                          />
                        </div>
                        <span className="text-[9px] font-mono text-muted-gray w-8 text-right font-light">
                          {prod.unitsSold} tins
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-card-border/30 pt-4 mt-4 flex items-center justify-between text-[9px] text-muted-gray tracking-wider uppercase font-light">
              <span>Top Performer:</span>
              <span className="text-primary-gold font-medium">
                {sales.productPerformance[0]?.name || 'N/A'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Customer Growth Timeline */}
      {mounted && sales && sales.customerGrowth && (
        <div className="bg-card border border-card-border/50 rounded p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary-gold" />
            <h3 className="text-xs tracking-widest uppercase font-medium text-white">Cumulative Clientele Growth</h3>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={sales.customerGrowth}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorCustomers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fff" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.02)" strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  stroke="#444" 
                  tick={{ fontSize: 9, fill: '#888' }} 
                  axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
                />
                <YAxis 
                  stroke="#444" 
                  tick={{ fontSize: 9, fill: '#888' }} 
                  axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121212',
                    borderColor: 'rgba(255,255,255,0.08)',
                    borderRadius: 4,
                    fontSize: 11,
                    color: '#fff',
                  }}
                  formatter={(value: any) => [value, 'Registered VIPs']}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#fff" 
                  strokeOpacity={0.3}
                  strokeWidth={1}
                  fillOpacity={1} 
                  fill="url(#colorCustomers)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
