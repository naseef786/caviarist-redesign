"use client";

import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { 
  ShoppingBag, 
  Calendar, 
  User, 
  Truck, 
  DollarSign, 
  X, 
  Check, 
  Clipboard,
  ExternalLink,
  ChevronRight,
  MapPin,
  Clock,
  Inbox
} from 'lucide-react';

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  weight: number;
}

interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface Order {
  id: string;
  orderNumber: string;
  customerId: string | null;
  guestEmail: string | null;
  guestName: string | null;
  status: string;
  totalAmount: number;
  subtotal: number;
  shippingFee: number;
  tax: number;
  promoCode: string | null;
  shippingAddress: Address;
  billingAddress: Address;
  trackingNumber: string | null;
  carrier: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  orderItems: OrderItem[];
}

const STATUS_OPTIONS = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED'
];

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters
  const [statusTab, setStatusTab] = useState<string>('ALL'); // ALL, ACTIVE, SHIPPED, DELIVERED, CANCELLED
  const [searchQuery, setSearchQuery] = useState('');

  // Drawer
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [fulfillmentStatus, setFulfillmentStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/orders');
      setOrders(res);
    } catch (err: any) {
      console.error('Failed to query administrative orders:', err);
      setError(err.message || 'Failed to query orders log.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  // Open Fulfillment drawer
  const openFulfillmentDrawer = (order: Order) => {
    setSelectedOrder(order);
    setFulfillmentStatus(order.status);
    setTrackingNumber(order.trackingNumber || '');
    setCarrier(order.carrier || '');
    setDrawerOpen(true);
  };

  // Submit status update
  const handleUpdateStatus = async () => {
    if (!selectedOrder || !token) return;
    setUpdating(true);
    try {
      const updated = await apiFetch(`/orders/${selectedOrder.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          status: fulfillmentStatus,
          trackingNumber: trackingNumber || undefined,
          carrier: carrier || undefined,
        }),
      });

      // Update in orders list
      setOrders(orders.map(o => o.id === selectedOrder.id ? { 
        ...o, 
        status: updated.status,
        trackingNumber: updated.trackingNumber,
        carrier: updated.carrier,
        shippedAt: updated.shippedAt,
        deliveredAt: updated.deliveredAt
      } : o));

      // Close drawer
      setDrawerOpen(false);
    } catch (err: any) {
      alert(`Fulfillment update error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'border-yellow-600/30 text-yellow-500 bg-yellow-500/5';
      case 'CONFIRMED':
        return 'border-blue-600/30 text-blue-400 bg-blue-500/5';
      case 'PROCESSING':
        return 'border-amber-600/40 text-amber-500 bg-amber-500/5';
      case 'PACKED':
        return 'border-indigo-600/30 text-indigo-400 bg-indigo-500/5';
      case 'SHIPPED':
        return 'border-sky-600/40 text-sky-400 bg-sky-400/5';
      case 'DELIVERED':
        return 'border-green-600/40 text-green-400 bg-green-400/5';
      case 'CANCELLED':
      case 'REFUNDED':
        return 'border-red-600/40 text-red-400 bg-red-400/5';
      default:
        return 'border-white/10 text-muted-gray bg-white/5';
    }
  };

  // Filter orders by tab & search query
  const filteredOrders = orders.filter(o => {
    // 1. Tab Filter
    let matchesTab = true;
    if (statusTab === 'ACTIVE') {
      matchesTab = ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED'].includes(o.status);
    } else if (statusTab === 'SHIPPED') {
      matchesTab = o.status === 'SHIPPED';
    } else if (statusTab === 'DELIVERED') {
      matchesTab = o.status === 'DELIVERED';
    } else if (statusTab === 'CANCELLED') {
      matchesTab = ['CANCELLED', 'REFUNDED'].includes(o.status);
    }

    // 2. Search Query (orderNumber or client name)
    const clientName = o.guestName || 'VIP Client';
    const matchesSearch = 
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.guestEmail && o.guestEmail.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesTab && matchesSearch;
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-10 relative min-h-[80vh]">
      {/* Page Header */}
      <div className="border-b border-card-border/30 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif tracking-widest text-white">FULFILLMENT QUEUE</h1>
          <p className="text-xs text-muted-gray font-light mt-1 uppercase tracking-wider flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-primary-gold" /> Track premium Caspian Sea allocations, adjust processing stages, and sign transit details.
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: 'All Allocations' },
            { id: 'ACTIVE', label: 'Processing Queue' },
            { id: 'SHIPPED', label: 'In Transit' },
            { id: 'DELIVERED', label: 'Completed' },
            { id: 'CANCELLED', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusTab(tab.id)}
              className={`px-4 py-2 text-[10px] tracking-widest uppercase font-light rounded border transition-colors duration-150 ${
                statusTab === tab.id
                  ? 'bg-primary-gold text-black border-primary-gold font-medium'
                  : 'bg-card border-card-border text-muted-gray hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex max-w-md bg-card border border-card-border/60 rounded px-3 py-1.5 focus-within:border-primary-gold transition-colors duration-300">
          <input
            type="text"
            placeholder="Search invoice / name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-white placeholder:text-muted-gray w-64 uppercase tracking-wider font-light"
          />
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-card border border-card-border/30 rounded">
          <div className="w-8 h-8 border-t-2 border-primary-gold rounded-full animate-spin mb-4"></div>
          <p className="text-xs uppercase tracking-widest text-muted-gray">Querying allocations queue...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-card border border-card-border/30 rounded space-y-3">
          <Inbox className="w-8 h-8 text-muted-gray mx-auto opacity-40" />
          <h3 className="text-sm uppercase tracking-widest text-white">No Matching Orders</h3>
          <p className="text-xs text-muted-gray max-w-sm mx-auto font-light leading-relaxed">
            There are no orders that match your current search queries or shipping filters.
          </p>
        </div>
      ) : (
        <div className="bg-card border border-card-border/30 rounded overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[950px]">
            <thead>
              <tr className="border-b border-card-border/60 text-[10px] tracking-[0.15em] text-muted-gray uppercase font-light bg-white/[0.01]">
                <th className="py-4 px-6 font-medium">Invoice Number</th>
                <th className="py-4 px-4 font-medium">Date</th>
                <th className="py-4 px-4 font-medium">Client / Recipient</th>
                <th className="py-4 px-4 font-medium text-right">Invoice Total</th>
                <th className="py-4 px-4 font-medium">Status</th>
                <th className="py-4 px-4 font-medium">Transit Logistics</th>
                <th className="py-4 px-6 font-medium text-center">Fulfill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border/40 text-xs font-light">
              {filteredOrders.map((order) => {
                const clientName = order.guestName || 'VIP Client';
                const clientEmail = order.guestEmail || 'valerie.dupont@luxury.com';
                const itemsCount = order.orderItems?.reduce((sum, it) => sum + it.quantity, 0) || 0;
                
                return (
                  <tr key={order.id} className="hover:bg-white/[0.01] transition-colors duration-150">
                    {/* Invoice */}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white font-mono">{order.orderNumber}</div>
                      <div className="text-[9px] text-primary-gold mt-1 uppercase tracking-wide">
                        {itemsCount} tins allocated
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-4 text-muted-gray font-mono">
                      {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>

                    {/* Client */}
                    <td className="py-4 px-4">
                      <div className="text-white font-medium">{clientName}</div>
                      <div className="text-[10px] text-muted-gray font-mono mt-0.5">{clientEmail}</div>
                      {order.guestEmail && (
                        <span className="text-[8px] bg-white/5 border border-white/10 text-muted-gray px-1.5 py-0.5 rounded uppercase mt-1 inline-block">
                          Guest Check
                        </span>
                      )}
                    </td>

                    {/* Invoice Total */}
                    <td className="py-4 px-4 text-right font-mono font-medium text-white">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <span className={`text-[9px] uppercase tracking-widest font-mono font-medium px-2.5 py-0.5 rounded-full border ${getStatusStyle(order.status)}`}>
                        {order.status}
                      </span>
                    </td>

                    {/* Logistics */}
                    <td className="py-4 px-4 font-mono">
                      {order.trackingNumber ? (
                        <div className="space-y-0.5">
                          <div className="text-[10px] text-white flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5 text-primary-gold" />
                            <span>{order.carrier}</span>
                          </div>
                          <div className="text-[9px] text-muted-gray select-all">{order.trackingNumber}</div>
                        </div>
                      ) : (
                        <span className="text-[10px] text-muted-gray italic">Logistics Unassigned</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => openFulfillmentDrawer(order)}
                        className="flex items-center gap-1.5 mx-auto bg-white/[0.02] border border-white/5 hover:border-primary-gold/50 hover:bg-primary-gold/5 text-muted-gray hover:text-primary-gold px-3 py-1.5 rounded transition-all duration-200 text-[10px] tracking-widest uppercase font-light cursor-pointer"
                      >
                        <span>Fulfill</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Fulfillment Drawer Overlay */}
      {drawerOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end" onClick={() => setDrawerOpen(false)}>
          <div 
            className="w-full max-w-xl bg-card border-l border-card-border/80 h-full overflow-y-auto flex flex-col justify-between shadow-2xl relative animate-slide-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Drawer Header */}
              <div className="h-20 border-b border-card-border/30 flex items-center justify-between px-8 bg-white/[0.01]">
                <div>
                  <h3 className="text-sm font-serif tracking-[0.2em] text-primary-gold uppercase">Fulfillment Logistics</h3>
                  <p className="text-[9px] text-muted-gray uppercase mt-0.5 tracking-wider font-mono">Invoice: {selectedOrder.orderNumber}</p>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="text-muted-gray hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-8 space-y-8">
                {/* Client & Destination Card */}
                <div className="p-4 bg-white/[0.01] border border-card-border/60 rounded space-y-4">
                  <div className="flex items-center gap-3 border-b border-card-border/30 pb-3">
                    <div className="p-2 bg-primary-gold/10 rounded">
                      <User className="w-5 h-5 text-primary-gold" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-white">{selectedOrder.guestName || 'VIP Client'}</h4>
                      <p className="text-xs text-muted-gray font-mono">{selectedOrder.guestEmail || 'valerie.dupont@luxury.com'}</p>
                    </div>
                  </div>

                  <div className="text-[10px] tracking-wide uppercase font-light space-y-3">
                    <div>
                      <span className="text-muted-gray flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary-gold/60" /> Shipping Destination:</span>
                      <p className="text-white mt-1 leading-relaxed normal-case font-normal font-sans text-xs">
                        {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.postalCode}, {selectedOrder.shippingAddress.country}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Items Summary Table */}
                <div className="space-y-3">
                  <h4 className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Allocated Caviar Varieties</h4>
                  <div className="border border-card-border/50 rounded divide-y divide-card-border/30 overflow-hidden">
                    {selectedOrder.orderItems?.map((item) => (
                      <div key={item.id} className="p-3.5 bg-white/[0.01] flex items-center justify-between text-xs font-light">
                        <div>
                          <p className="font-medium text-white">{item.productName}</p>
                          <p className="text-[10px] text-muted-gray font-mono mt-0.5">Size/Weight: {item.weight}g</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-white">{item.quantity} x {formatCurrency(item.productPrice)}</p>
                          <p className="font-mono text-primary-gold font-medium mt-0.5">{formatCurrency(item.productPrice * item.quantity)}</p>
                        </div>
                      </div>
                    ))}
                    
                    {/* Price Breakdown */}
                    <div className="p-3.5 bg-white/[0.02] text-[10px] tracking-wide uppercase font-light text-muted-gray space-y-1.5">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span className="text-white font-mono">{formatCurrency(selectedOrder.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>VAT (5%):</span>
                        <span className="text-white font-mono">{formatCurrency(selectedOrder.tax)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Refrigerated Courier Fee:</span>
                        <span className="text-white font-mono">{formatCurrency(selectedOrder.shippingFee)}</span>
                      </div>
                      {selectedOrder.promoCode && (
                        <div className="flex justify-between text-primary-gold">
                          <span>Promo Code ({selectedOrder.promoCode}):</span>
                          <span className="font-mono">Applied</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-card-border/30 pt-2 text-xs font-medium uppercase font-sans text-white">
                        <span>Grand Total:</span>
                        <span className="text-primary-gold font-mono font-semibold">{formatCurrency(selectedOrder.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form: Status & Tracking */}
                <div className="space-y-4 border-t border-card-border/30 pt-6">
                  <h4 className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Fulfillment Controls</h4>

                  {/* Status Dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Logistics State</label>
                    <select
                      value={fulfillmentStatus}
                      onChange={(e) => setFulfillmentStatus(e.target.value)}
                      className="w-full bg-[#090909] border border-card-border rounded px-3 py-2 text-xs text-white outline-none focus:border-primary-gold"
                    >
                      {STATUS_OPTIONS.map(opt => (
                        <option key={opt} value={opt} className="bg-card text-white">{opt}</option>
                      ))}
                    </select>
                  </div>

                  {/* Carrier Input */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Carrier (e.g. UPS Express, FedEx Cold-Chain)</label>
                    <input
                      type="text"
                      placeholder="Enter carrier name..."
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      className="w-full bg-[#090909] border border-card-border rounded px-3 py-2 text-xs text-white outline-none focus:border-primary-gold font-light"
                    />
                  </div>

                  {/* Tracking Code Input */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Tracking Reference Number</label>
                    <input
                      type="text"
                      placeholder="Enter tracking code..."
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full bg-[#090909] border border-card-border rounded px-3 py-2 text-xs text-white outline-none focus:border-primary-gold font-mono"
                    />
                  </div>

                  {/* Email Warning notice */}
                  <div className="p-3 bg-primary-gold/5 border border-primary-gold/15 rounded flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-primary-gold shrink-0 mt-0.5" />
                    <p className="text-[10px] text-muted-gray leading-relaxed font-light">
                      <strong className="text-primary-gold">Notice:</strong> Changing status to <span className="text-white">SHIPPED</span> (requires Carrier & Tracking) or <span className="text-white">DELIVERED</span> will automatically trigger Resend transaction notification emails directly to the client.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Buttons Footer */}
            <div className="p-6 border-t border-card-border/30 bg-white/[0.01] flex items-center gap-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 border border-white/5 hover:border-white/20 text-muted-gray hover:text-white transition-all px-4 py-2.5 rounded text-[10px] tracking-widest uppercase font-light cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdateStatus}
                disabled={updating}
                className="flex-1 bg-primary-gold hover:bg-primary-gold-hover text-black font-semibold transition-all px-4 py-2.5 rounded text-[10px] tracking-widest uppercase flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {updating ? (
                  <span className="w-3.5 h-3.5 border-t-2 border-black rounded-full animate-spin"></span>
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Update Logistics</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
