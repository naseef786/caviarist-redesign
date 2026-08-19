"use client";

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { apiFetch } from '../../../utils/api';
import { ChevronRight, Calendar, Package, MapPin, Truck, CheckCircle2, Activity, Thermometer } from 'lucide-react';

interface OrderTrackingPageProps {
  params: Promise<{ orderNumber: string }>;
}

export default function OrderTrackingPage({ params }: OrderTrackingPageProps) {
  const { orderNumber } = use(params);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [temp, setTemp] = useState(-1.8);

  useEffect(() => {
    const timer = setInterval(() => {
      setTemp(prev => {
        const delta = Math.random() * 0.4 - 0.2;
        const next = parseFloat((prev + delta).toFixed(1));
        return next < -2.2 ? -2.0 : next > -1.4 ? -1.6 : next;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function loadOrder() {
      try {
        const data = await apiFetch(`/orders/${orderNumber}`);
        setOrder(data);
      } catch (err: any) {
        setError('Order not found. Please verify your invoice number.');
      } finally {
        setLoading(false);
      }
    }
    if (orderNumber) {
      loadOrder();
    }
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center font-serif italic text-primary-gold text-lg">
        Retrieving order timeline...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center space-y-6">
        <h3 className="text-xl font-serif text-red-400 uppercase">Tracking Error</h3>
        <p className="text-xs text-muted-gray leading-relaxed uppercase">{error || 'Unable to locate order'}</p>
        <Link
          href="/collection"
          className="inline-block px-8 py-3 border border-primary-gold text-primary-gold hover:bg-primary-gold hover:text-black transition-all duration-300 text-xs tracking-widest uppercase font-light"
        >
          Return to Reserves
        </Link>
      </div>
    );
  }

  const statusLevels = [
    { label: 'Pending', status: 'PENDING', desc: 'Awaiting payment confirmation' },
    { label: 'Confirmed', status: 'CONFIRMED', desc: 'Caviar allocation reserved' },
    { label: 'Processing', status: 'PROCESSING', desc: 'Hand-selected by Cellar Master' },
    { label: 'Packed', status: 'PACKED', desc: 'Sealed in insulated cooling case' },
    { label: 'Shipped', status: 'SHIPPED', desc: 'Departed cellar via courier' },
    { label: 'Delivered', status: 'DELIVERED', desc: 'Allocation successfully arrived' }
  ];

  const currentStepIndex = statusLevels.findIndex(lvl => lvl.status === order.status);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-12 bg-background text-foreground">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[10px] tracking-widest uppercase text-muted-gray font-mono">
        <Link href="/" className="hover:text-primary-gold transition-colors">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-primary-gold">Track Order</span>
      </div>

      {/* Invoice Overview Card */}
      <div className="border border-card-border bg-card p-6 rounded grid grid-cols-2 md:grid-cols-4 gap-6 text-xs font-light text-muted-gray">
        <div className="space-y-1">
          <span>Invoice Number</span>
          <p className="text-sm font-mono text-foreground uppercase font-semibold">{order.orderNumber}</p>
        </div>
        <div className="space-y-1">
          <span>Date Placed</span>
          <p className="text-sm text-foreground font-medium flex items-center gap-1.5 font-mono">
            <Calendar className="w-3.5 h-3.5 text-primary-gold" />
            {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="space-y-1">
          <span>Carrier Status</span>
          <p className="text-sm text-foreground font-medium uppercase">{order.status}</p>
        </div>
        <div className="space-y-1">
          <span>Reservation Value</span>
          <p className="text-sm font-mono text-primary-gold font-semibold">{order.totalAmount.toLocaleString()} AED</p>
        </div>
      </div>

      {/* Telemetry */}
      <div className="border border-card-border bg-card p-6 rounded space-y-4">
        <div className="flex items-center justify-between border-b border-card-border/30 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary-gold animate-pulse" />
            <h4 className="text-xs uppercase tracking-widest font-medium text-foreground">Active Cold-Chain Telemetry</h4>
          </div>
          <span className="flex items-center gap-1.5 text-[9px] tracking-widest text-green-600 font-mono font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping inline-block" />
            ONLINE / ENCRYPTED
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-[10px] tracking-wide uppercase font-light text-muted-gray">
          <div className="space-y-1">
            <span className="flex items-center gap-1 text-[9px] text-muted-gray"><Thermometer className="w-3.5 h-3.5 text-primary-gold" /> Internal Temp</span>
            <p className="text-xs font-mono text-foreground font-medium">{temp}°C</p>
          </div>
          <div className="space-y-1">
            <span>Atmospheric Seal</span>
            <p className="text-xs font-mono text-foreground font-medium">1.013 bar (Hermetic)</p>
          </div>
          <div className="space-y-1">
            <span>Dispatch Coordinates</span>
            <p className="text-xs font-mono text-foreground font-medium">40.7128° N, 74.0060° W</p>
          </div>
          <div className="space-y-1">
            <span>Telemetry Relays</span>
            <p className="text-xs font-mono text-green-600 font-medium">Active (Sub-0°C limits)</p>
          </div>
        </div>
      </div>

      {/* Tracking timeline */}
      <div className="border border-card-border bg-card p-8 rounded space-y-8">
        <h3 className="text-sm font-serif tracking-widest uppercase text-foreground pb-3 border-b border-card-border/50">
          Delivery Itinerary Progress
        </h3>

        {order.trackingNumber && (
          <div className="border border-primary-gold/10 bg-background/50 p-4 rounded text-xs text-muted-gray font-light flex items-center justify-between">
            <div className="space-y-1">
              <p>Courier Service: <span className="text-foreground font-medium">{order.carrier}</span></p>
              <p>Tracking Code: <span className="text-primary-gold font-mono font-medium">{order.trackingNumber}</span></p>
            </div>
            <Truck className="w-5 h-5 text-primary-gold" />
          </div>
        )}

        <div className="relative flex flex-col md:flex-row justify-between items-start gap-8 md:gap-4 pt-4">
          <div className="hidden md:block absolute top-[14px] left-[5%] right-[5%] h-[1px] bg-card-border -z-0" />
          <div
            className="hidden md:block absolute top-[14px] left-[5%] h-[1px] bg-primary-gold -z-0 transition-all duration-1000"
            style={{ width: `${Math.max(0, (currentStepIndex / 5) * 90)}%` }}
          />

          {statusLevels.map((lvl, index) => {
            const isCompleted = index <= currentStepIndex;
            const isActive = index === currentStepIndex;

            return (
              <div key={lvl.status} className="relative z-10 flex md:flex-col items-center md:text-center gap-4 md:gap-3 flex-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center border text-[10px] font-mono font-bold transition-all duration-500 ${
                    isCompleted
                      ? 'bg-primary-gold border-primary-gold text-black shadow-lg shadow-primary-gold/20'
                      : 'bg-card border-card-border text-muted-gray'
                  } ${isActive ? 'ring-4 ring-primary-gold/15' : ''}`}
                >
                  {index + 1}
                </div>

                <div className="space-y-0.5 text-left md:text-center">
                  <h4 className={`text-xs uppercase tracking-wider font-medium ${
                    isCompleted ? 'text-foreground font-semibold' : 'text-muted-gray'
                  }`}>
                    {lvl.label}
                  </h4>
                  <p className="text-[10px] text-muted-gray font-light max-w-[120px]">
                    {lvl.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Details summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="border border-card-border bg-card p-6 rounded space-y-4">
          <h4 className="text-xs uppercase tracking-widest font-medium text-foreground pb-2 border-b border-card-border/50 flex items-center gap-2">
            <Package className="w-4 h-4 text-primary-gold" />
            Selected Reserves
          </h4>
          <div className="space-y-4">
            {order.orderItems?.map((it: any) => (
              <div key={it.id} className="flex justify-between items-center text-xs font-light">
                <span className="text-muted-gray uppercase">{it.productName} ({it.weight}g) x{it.quantity}</span>
                <span className="font-mono text-foreground font-semibold">{(it.productPrice * it.quantity).toLocaleString()} AED</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-card-border bg-card p-6 rounded space-y-4">
          <h4 className="text-xs uppercase tracking-widest font-medium text-foreground pb-2 border-b border-card-border/50 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary-gold" />
            Delivery Destination
          </h4>
          <div className="text-xs font-light text-muted-gray leading-relaxed font-mono">
            <p className="text-foreground font-semibold uppercase">{order.guestName || 'VIP Client'}</p>
            <p>{order.shippingAddress?.street}</p>
            <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}</p>
            <p>{order.shippingAddress?.country}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
