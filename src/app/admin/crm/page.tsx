"use client";

import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { 
  Search, 
  User, 
  Tag, 
  Calendar, 
  DollarSign, 
  BookOpen,
  X,
  Edit2,
  Check,
  ShoppingBag,
  Sparkles,
  ChevronRight,
  Plus
} from 'lucide-react';

interface OrderItem {
  id: string;
  productName: string;
  productPrice: number;
  quantity: number;
  weight: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  orderItems: OrderItem[];
}

interface Customer {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  tags: string[];
  lifetimeSpend: number;
  averageOrderValue: number;
  loyaltyPoints?: number;
  loyaltyTier?: string;
  activities?: { id: string; activityType: string; description: string; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
  orders: Order[];
}

export default function AdminCRM() {
  const { token } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters state
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState<string>('ALL'); // ALL, VIP, HIGH_VALUE, REPEAT
  
  // Drawer state
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [noteEdit, setNoteEdit] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [customerTags, setCustomerTags] = useState<string[]>([]);
  const [loyaltyPointsEdit, setLoyaltyPointsEdit] = useState(0);
  const [loyaltyTierEdit, setLoyaltyTierEdit] = useState('SILVER');
  const [updating, setUpdating] = useState(false);

  // Fetch customers
  const fetchCustomers = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const segmentParam = segment !== 'ALL' ? `?segment=${segment}` : '';
      const searchConnector = segmentParam ? '&' : '?';
      const searchParam = search ? `${searchConnector}search=${encodeURIComponent(search)}` : '';
      
      const res = await apiFetch(`/analytics/crm${segmentParam}${searchParam}`);
      setCustomers(res);
    } catch (err: any) {
      console.error('Failed to load CRM clientele:', err);
      setError(err.message || 'Failed to load customer profiles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [token, segment]);

  // Handle manual search form submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers();
  };

  // Open Edit Drawer
  const openEditDrawer = (cust: Customer) => {
    setSelectedCustomer(cust);
    setNoteEdit(cust.notes || '');
    setCustomerTags([...cust.tags]);
    setLoyaltyPointsEdit(cust.loyaltyPoints || 0);
    setLoyaltyTierEdit(cust.loyaltyTier || 'SILVER');
    setTagInput('');
    setDrawerOpen(true);
  };

  // Add Tag
  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTag = tagInput.trim();
    if (cleanTag && !customerTags.includes(cleanTag)) {
      setCustomerTags([...customerTags, cleanTag]);
      setTagInput('');
    }
  };

  // Remove Tag
  const handleRemoveTag = (tagToRemove: string) => {
    setCustomerTags(customerTags.filter(t => t !== tagToRemove));
  };

  // Save CRM Info
  const handleSaveCRM = async () => {
    if (!selectedCustomer || !token) return;
    setUpdating(true);
    try {
      const updated = await apiFetch(`/analytics/crm/${selectedCustomer.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          notes: noteEdit,
          tags: customerTags,
          loyaltyPoints: loyaltyPointsEdit,
          loyaltyTier: loyaltyTierEdit,
        }),
      });

      // Update in local state list
      setCustomers(customers.map(c => c.id === selectedCustomer.id ? { 
        ...c, 
        notes: updated.notes, 
        tags: updated.tags,
        loyaltyPoints: updated.loyaltyPoints,
        loyaltyTier: updated.loyaltyTier,
        activities: updated.activities,
      } : c));

      // Update selected profile view
      setSelectedCustomer({
        ...selectedCustomer,
        notes: updated.notes,
        tags: updated.tags,
        loyaltyPoints: updated.loyaltyPoints,
        loyaltyTier: updated.loyaltyTier,
        activities: updated.activities,
      });

      // Close drawer after success
      setDrawerOpen(false);
    } catch (err: any) {
      alert(`Error updating profile: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const getTier = (spend: number) => {
    if (spend >= 5000) return { name: 'VIP Platinum', class: 'border-primary-gold text-primary-gold bg-primary-gold/5' };
    if (spend >= 2500) return { name: 'High Value Gold', class: 'border-amber-600/40 text-amber-500 bg-amber-500/5' };
    return { name: 'Premium Buyer', class: 'border-white/10 text-muted-gray bg-white/[0.02]' };
  };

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
          <h1 className="text-3xl font-serif tracking-widest text-white">CLIENTELE CRM</h1>
          <p className="text-xs text-muted-gray font-light mt-1 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary-gold" /> Maintain internal relationship tags, private client notes, and historic spend details.
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        {/* Segment Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: 'All Clientele' },
            { id: 'VIP', label: 'VIP Platinum (>= 5,000 AED)' },
            { id: 'HIGH_VALUE', label: 'High Value Gold (>= 2,500 AED)' },
            { id: 'REPEAT', label: 'Repeat Buyers' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSegment(tab.id)}
              className={`px-4 py-2 text-[10px] tracking-widest uppercase font-light rounded border transition-colors duration-150 ${
                segment === tab.id
                  ? 'bg-primary-gold text-black border-primary-gold font-medium'
                  : 'bg-card border-card-border text-muted-gray hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="flex max-w-md bg-card border border-card-border/60 rounded px-3 py-1.5 focus-within:border-primary-gold transition-colors duration-300">
          <input
            type="text"
            placeholder="Search by name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-white placeholder:text-muted-gray w-64 uppercase tracking-wider font-light"
          />
          <button type="submit" className="text-muted-gray hover:text-primary-gold transition-colors cursor-pointer">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* CRM Main Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-card border border-card-border/30 rounded">
          <div className="w-8 h-8 border-t-2 border-primary-gold rounded-full animate-spin mb-4"></div>
          <p className="text-xs uppercase tracking-widest text-muted-gray">Querying customer registry...</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="text-center py-20 bg-card border border-card-border/30 rounded space-y-3">
          <User className="w-8 h-8 text-muted-gray mx-auto opacity-40" />
          <h3 className="text-sm uppercase tracking-widest text-white">No Matching Client Found</h3>
          <p className="text-xs text-muted-gray max-w-sm mx-auto font-light leading-relaxed">
            Verify the spelling, adjust filters, or clear active tags to search the complete clientele list.
          </p>
        </div>
      ) : (
        <div className="bg-card border border-card-border/30 rounded overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-card-border/60 text-[10px] tracking-[0.15em] text-muted-gray uppercase font-light bg-white/[0.01]">
                <th className="py-4 px-6 font-medium">Customer Profile</th>
                <th className="py-4 px-4 font-medium">Segment Tier</th>
                <th className="py-4 px-4 font-medium text-right">Lifetime Spend</th>
                <th className="py-4 px-4 font-medium text-right">Avg Order</th>
                <th className="py-4 px-4 font-medium">Internal Tags</th>
                <th className="py-4 px-6 font-medium text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border/40 text-xs font-light">
              {customers.map((cust) => {
                const tier = getTier(cust.lifetimeSpend);
                return (
                  <tr key={cust.id} className="hover:bg-white/[0.01] transition-colors duration-150">
                    {/* Customer Info */}
                    <td className="py-4 px-6">
                      <div className="font-medium text-white">{cust.name}</div>
                      <div className="text-[10px] text-muted-gray mt-0.5 font-mono">{cust.email}</div>
                      {cust.phone && <div className="text-[9px] text-muted-gray mt-0.5">{cust.phone}</div>}
                    </td>

                    {/* Segment Tier */}
                    <td className="py-4 px-4">
                      <span className={`text-[9px] uppercase tracking-widest font-mono font-medium px-2 py-0.5 rounded-full border ${tier.class}`}>
                        {tier.name}
                      </span>
                      <div className="text-[9px] text-muted-gray mt-1 font-mono">{cust.loyaltyPoints || 0} PTS ({cust.loyaltyTier || 'SILVER'})</div>
                    </td>

                    {/* Lifetime Spend */}
                    <td className="py-4 px-4 text-right font-mono font-medium text-white">
                      {formatCurrency(cust.lifetimeSpend)}
                    </td>

                    {/* Average Order Value */}
                    <td className="py-4 px-4 text-right font-mono text-muted-gray">
                      {formatCurrency(cust.averageOrderValue)}
                    </td>

                    {/* Tags list */}
                    <td className="py-4 px-4 max-w-xs">
                      {cust.tags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {cust.tags.map(t => (
                            <span key={t} className="text-[9px] tracking-wide text-primary-gold bg-primary-gold/5 px-2 py-0.5 border border-primary-gold/10 rounded">
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-muted-gray italic">No tags assigned</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => openEditDrawer(cust)}
                        className="flex items-center gap-1.5 mx-auto bg-white/[0.02] border border-white/5 hover:border-primary-gold/50 hover:bg-primary-gold/5 text-muted-gray hover:text-primary-gold px-3 py-1.5 rounded transition-all duration-200 text-[10px] tracking-widest uppercase font-light cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit CRM</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Drawer Overlay */}
      {drawerOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end" onClick={() => setDrawerOpen(false)}>
          <div 
            className="w-full max-w-xl bg-card border-l border-card-border/80 h-full overflow-y-auto flex flex-col justify-between shadow-2xl relative animate-slide-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div>
              <div className="h-20 border-b border-card-border/30 flex items-center justify-between px-8 bg-white/[0.01]">
                <div>
                  <h3 className="text-sm font-serif tracking-[0.2em] text-primary-gold uppercase">Edit Client Profile</h3>
                  <p className="text-[9px] text-muted-gray uppercase mt-0.5 tracking-wider">Internal Administrative Log</p>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="text-muted-gray hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-8 space-y-8">
                {/* Client Quick Card */}
                <div className="p-4 bg-white/[0.01] border border-card-border/60 rounded space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-gold/10 rounded">
                      <User className="w-5 h-5 text-primary-gold" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-white">{selectedCustomer.name}</h4>
                      <p className="text-xs text-muted-gray font-mono">{selectedCustomer.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 border-t border-card-border/30 pt-3 text-[10px] tracking-wide uppercase font-light text-muted-gray">
                    <div>
                      <span>Registered On:</span>
                      <p className="text-white mt-0.5 font-mono">
                        {new Date(selectedCustomer.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div>
                      <span>Cumulative Spend:</span>
                      <p className="text-primary-gold mt-0.5 font-mono font-medium">
                        {formatCurrency(selectedCustomer.lifetimeSpend)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form: Loyalty details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Loyalty Points</label>
                    <input
                      type="number"
                      value={loyaltyPointsEdit}
                      onChange={(e) => setLoyaltyPointsEdit(parseInt(e.target.value) || 0)}
                      className="w-full bg-[#090909] border border-card-border rounded px-3 py-2 text-xs text-white outline-none focus:border-primary-gold font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Loyalty Tier</label>
                    <select
                      value={loyaltyTierEdit}
                      onChange={(e) => setLoyaltyTierEdit(e.target.value)}
                      className="w-full bg-[#090909] border border-card-border rounded px-3 py-2 text-xs text-white outline-none focus:border-primary-gold font-light"
                    >
                      <option value="SILVER">Silver</option>
                      <option value="GOLD">Gold</option>
                      <option value="PLATINUM">Platinum</option>
                    </select>
                  </div>
                </div>

                {/* Client Activity Timeline */}
                <div className="space-y-3">
                  <h4 className="text-[10px] tracking-widest uppercase text-muted-gray flex items-center gap-1.5 font-light">
                    <Calendar className="w-3.5 h-3.5 text-primary-gold/60" /> Client Activity Timeline
                  </h4>

                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {selectedCustomer.activities && selectedCustomer.activities.length > 0 ? (
                      selectedCustomer.activities.map(act => (
                        <div key={act.id} className="p-3 border border-card-border/60 rounded bg-[#090909] text-[10px] font-light space-y-1">
                          <div className="flex items-center justify-between text-white font-medium">
                            <span className="uppercase text-[9px] font-mono text-primary-gold">{act.activityType.replace('_', ' ')}</span>
                            <span className="text-[9px] text-muted-gray font-mono">
                              {new Date(act.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-muted-gray">{act.description}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-muted-gray italic">No timeline activities recorded yet.</p>
                    )}
                  </div>
                </div>

                {/* Form: Internal Notes */}
                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray flex items-center gap-1.5 font-light">
                    <BookOpen className="w-3.5 h-3.5 text-primary-gold/60" /> Internal Notes
                  </label>
                  <textarea
                    rows={4}
                    value={noteEdit}
                    onChange={(e) => setNoteEdit(e.target.value)}
                    placeholder="Enter private sturgeon variety preferences, shipping instructions, or VIP interactions..."
                    className="w-full bg-[#090909] border border-card-border rounded p-3 text-xs text-white outline-none focus:border-primary-gold transition-colors font-light leading-relaxed"
                  />
                </div>

                {/* Form: Tag Modifier */}
                <div className="space-y-4">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray flex items-center gap-1.5 font-light">
                    <Tag className="w-3.5 h-3.5 text-primary-gold/60" /> Clientele Tag Modifier
                  </label>

                  {/* Add Tag */}
                  <form onSubmit={handleAddTag} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add tag name (e.g. VIP-PROMO)..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      className="flex-1 bg-[#090909] border border-card-border rounded px-3 py-2 text-xs text-white outline-none focus:border-primary-gold transition-colors font-light uppercase tracking-wider"
                    />
                    <button 
                      type="submit"
                      className="bg-[#121212] border border-primary-gold/30 hover:border-primary-gold text-primary-gold hover:bg-primary-gold/5 px-4 rounded text-[10px] tracking-widest uppercase font-light flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </form>

                  {/* Tag List */}
                  <div className="flex flex-wrap gap-1.5">
                    {customerTags.length > 0 ? (
                      customerTags.map(t => (
                        <span 
                          key={t} 
                          className="flex items-center gap-1 text-[10px] tracking-wide text-primary-gold bg-primary-gold/5 pl-2.5 pr-1.5 py-1 border border-primary-gold/20 rounded-full"
                        >
                          <span>{t}</span>
                          <button 
                            type="button"
                            onClick={() => handleRemoveTag(t)}
                            className="p-0.5 text-primary-gold/60 hover:text-primary-gold hover:bg-white/5 rounded-full"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-gray italic">No tags assigned.</span>
                    )}
                  </div>
                </div>

                {/* History Log: Customer's Orders */}
                <div className="space-y-3">
                  <h4 className="text-[10px] tracking-widest uppercase text-muted-gray flex items-center gap-1.5 font-light">
                    <ShoppingBag className="w-3.5 h-3.5 text-primary-gold/60" /> Historic Allocations ({selectedCustomer.orders?.length || 0})
                  </h4>

                  <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                    {selectedCustomer.orders && selectedCustomer.orders.length > 0 ? (
                      selectedCustomer.orders.map(order => (
                        <div key={order.id} className="p-3 border border-card-border/60 rounded bg-[#090909] text-[10px] font-light space-y-2">
                          <div className="flex items-center justify-between text-white font-medium">
                            <span className="font-mono">{order.orderNumber}</span>
                            <span className="font-mono">{formatCurrency(order.totalAmount)}</span>
                          </div>
                          <div className="flex items-center justify-between text-muted-gray">
                            <span>{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            <span className="uppercase text-[9px] font-mono border border-card-border px-1.5 py-0.5 rounded bg-white/[0.01]">
                              {order.status}
                            </span>
                          </div>
                          <div className="border-t border-card-border/30 pt-2 text-[9px] text-muted-gray uppercase italic">
                            {order.orderItems.map(it => `${it.productName} (${it.weight}g) x${it.quantity}`).join(', ')}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-muted-gray italic">No orders registered under this client yet.</p>
                    )}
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
                onClick={handleSaveCRM}
                disabled={updating}
                className="flex-1 bg-primary-gold hover:bg-primary-gold-hover text-black font-semibold transition-all px-4 py-2.5 rounded text-[10px] tracking-widest uppercase flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {updating ? (
                  <span className="w-3.5 h-3.5 border-t-2 border-black rounded-full animate-spin"></span>
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Save Client Details</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
