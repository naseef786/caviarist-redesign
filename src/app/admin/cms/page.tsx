"use client";

import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { 
  Sparkles, 
  FileText, 
  Image as ImageIcon, 
  Megaphone,
  Check,
  Plus,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

interface CmsContent {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  storyTitle: string;
  storyBody: string;
  storyKeywords: string[];
}

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUri: string;
  link: string | null;
  isActive: boolean;
  type: 'HERO' | 'PROMO' | 'CAMPAIGN';
}

interface Popup {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
  type: string;
  delay: number;
}

export default function AdminCMS() {
  const { token } = useAuth();
  
  // Tab states: 'content' | 'banners' | 'popups'
  const [activeTab, setActiveTab] = useState<'content' | 'banners' | 'popups'>('content');
  
  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Content state
  const [content, setContent] = useState<CmsContent>({
    heroTitle: '',
    heroSubtitle: '',
    heroCtaText: '',
    storyTitle: '',
    storyBody: '',
    storyKeywords: [],
  });
  
  // Keywords string (temp edit state)
  const [keywordsInput, setKeywordsInput] = useState('');

  // Banners state
  const [banners, setBanners] = useState<Banner[]>([]);
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    imageUri: '',
    link: '',
    type: 'HERO' as 'HERO' | 'PROMO' | 'CAMPAIGN',
  });

  // Popups state
  const [popups, setPopups] = useState<Popup[]>([]);

  // Fetch all CMS module data
  const loadCmsData = async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      if (activeTab === 'content') {
        const res = await apiFetch('/cms/content/homepage');
        // Handle database return structure which maps key/content
        const homepageCopy = res.content || res;
        setContent({
          heroTitle: homepageCopy.heroTitle || '',
          heroSubtitle: homepageCopy.heroSubtitle || '',
          heroCtaText: homepageCopy.heroCtaText || '',
          storyTitle: homepageCopy.storyTitle || '',
          storyBody: homepageCopy.storyBody || '',
          storyKeywords: homepageCopy.storyKeywords || [],
        });
        setKeywordsInput((homepageCopy.storyKeywords || []).join(', '));
      } else if (activeTab === 'banners') {
        const res = await apiFetch('/cms/banners?isActiveOnly=false');
        setBanners(res);
      } else if (activeTab === 'popups') {
        const res = await apiFetch('/cms/popups?isActiveOnly=false');
        setPopups(res);
      }
    } catch (err: any) {
      console.error('Failed to load CMS modules:', err);
      setErrorMsg(err.message || 'Failed to query CMS metadata.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCmsData();
  }, [token, activeTab]);

  // Handle flash success notifications
  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Submit homepage copywriting adjustments
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const parsedKeywords = keywordsInput
        .split(',')
        .map(kw => kw.trim())
        .filter(kw => kw.length > 0);

      await apiFetch('/cms/content/homepage', {
        method: 'PUT',
        body: JSON.stringify({
          heroTitle: content.heroTitle,
          heroSubtitle: content.heroSubtitle,
          heroCtaText: content.heroCtaText,
          storyTitle: content.storyTitle,
          storyBody: content.storyBody,
          storyKeywords: parsedKeywords,
        }),
      });
      triggerSuccess('Homepage copy sections saved successfully.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update homepage configurations.');
    } finally {
      setSaving(false);
    }
  };

  // Toggle banner slide active state
  const handleToggleBanner = async (id: string, currentStatus: boolean) => {
    setErrorMsg(null);
    try {
      const updated = await apiFetch(`/cms/banners/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      
      setBanners(banners.map(b => b.id === id ? { ...b, isActive: updated.isActive } : b));
      triggerSuccess(`Banner status updated successfully.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle banner status.');
    }
  };

  // Submit new banner slide creation
  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const added = await apiFetch('/cms/banners', {
        method: 'POST',
        body: JSON.stringify({
          title: newBanner.title,
          subtitle: newBanner.subtitle || undefined,
          imageUri: newBanner.imageUri,
          link: newBanner.link || undefined,
          type: newBanner.type,
        }),
      });

      setBanners([added, ...banners]);
      setShowAddBanner(false);
      setNewBanner({
        title: '',
        subtitle: '',
        imageUri: '',
        link: '',
        type: 'HERO',
      });
      triggerSuccess('Campaign banner scheduled successfully.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create campaign banner.');
    } finally {
      setSaving(false);
    }
  };

  // Toggle marketing popup state
  const handleTogglePopup = async (id: string, currentStatus: boolean) => {
    setErrorMsg(null);
    try {
      const updated = await apiFetch(`/cms/popups/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      setPopups(popups.map(p => p.id === id ? { ...p, isActive: updated.isActive } : p));
      triggerSuccess(`Popup status updated successfully.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle popup configuration.');
    }
  };

  return (
    <div className="space-y-10 min-h-[80vh]">
      {/* Page Header */}
      <div className="border-b border-card-border/30 pb-6">
        <h1 className="text-3xl font-serif tracking-widest text-white">CMS & CAMPAIGNS</h1>
        <p className="text-xs text-muted-gray font-light mt-1 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-primary-gold" /> Configure landing copy blocks, edit active campaign carousels, and manage customer popups.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex gap-4 border-b border-card-border/30 pb-0.5">
        {[
          { id: 'content', label: 'Copywriting Sections', icon: FileText },
          { id: 'banners', label: 'Campaign Banners', icon: ImageIcon },
          { id: 'popups', label: 'Marketing Popups', icon: Megaphone },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSuccessMsg(null);
                setErrorMsg(null);
              }}
              className={`flex items-center gap-2 pb-4 text-[10px] tracking-widest uppercase font-light border-b-2 transition-all duration-200 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-primary-gold text-primary-gold font-medium'
                  : 'border-transparent text-muted-gray hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Action status notification toast */}
      {successMsg && (
        <div className="p-4 bg-green-950/20 border border-green-500/20 rounded text-xs text-green-400 font-light flex items-center gap-2 animate-pulse">
          <Check className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/20 border border-red-500/20 rounded text-xs text-red-400 font-light flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tab: Copywriting sections */}
      {activeTab === 'content' && (
        <div className="bg-card border border-card-border/50 rounded p-6 lg:p-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 border-t-2 border-primary-gold rounded-full animate-spin text-primary-gold" />
              <p className="text-xs uppercase tracking-widest text-muted-gray mt-4">Retrieving copy logs...</p>
            </div>
          ) : (
            <form onSubmit={handleSaveContent} className="space-y-8">
              {/* Part 1: Hero Banner section */}
              <div className="space-y-6">
                <h3 className="text-xs tracking-widest uppercase text-primary-gold border-b border-card-border pb-2 font-medium">
                  Cinema Hero Copy
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Hero Headline Title</label>
                    <input
                      type="text"
                      required
                      value={content.heroTitle}
                      onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
                      className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light uppercase tracking-wider"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Hero CTA Button Text</label>
                    <input
                      type="text"
                      required
                      value={content.heroCtaText}
                      onChange={(e) => setContent({ ...content, heroCtaText: e.target.value })}
                      className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light uppercase tracking-widest"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Hero Sub-headline Text</label>
                  <input
                    type="text"
                    required
                    value={content.heroSubtitle}
                    onChange={(e) => setContent({ ...content, heroSubtitle: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  />
                </div>
              </div>

              {/* Part 2: Brand Heritage section */}
              <div className="space-y-6">
                <h3 className="text-xs tracking-widest uppercase text-primary-gold border-b border-card-border pb-2 font-medium">
                  Heritage Storytelling Copy
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Storytelling Header</label>
                    <input
                      type="text"
                      required
                      value={content.storyTitle}
                      onChange={(e) => setContent({ ...content, storyTitle: e.target.value })}
                      className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Story Keywords (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. Exclusivity, Prestige, Quality"
                      value={keywordsInput}
                      onChange={(e) => setKeywordsInput(e.target.value)}
                      className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light uppercase tracking-wider"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Storytelling Body Text</label>
                  <textarea
                    rows={5}
                    required
                    value={content.storyBody}
                    onChange={(e) => setContent({ ...content, storyBody: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded p-4 text-xs text-white outline-none focus:border-primary-gold font-light leading-relaxed"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-card-border/30 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-primary-gold hover:bg-primary-gold-hover text-black font-semibold px-8 py-3 rounded text-[10px] tracking-widest uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 border-t-2 border-black rounded-full animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Publish Landing Copy</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Tab: Banners */}
      {activeTab === 'banners' && (
        <div className="space-y-8">
          {/* Header & Add Button */}
          <div className="flex items-center justify-between">
            <h3 className="text-xs tracking-widest uppercase text-white font-medium">Banners Scheduling Slider</h3>
            <button
              onClick={() => setShowAddBanner(!showAddBanner)}
              className="bg-white/[0.02] border border-primary-gold/45 hover:border-primary-gold text-primary-gold hover:bg-primary-gold/5 px-4 py-2 rounded text-[10px] tracking-widest uppercase font-light flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Banner</span>
            </button>
          </div>

          {/* Form: Add Banner */}
          {showAddBanner && (
            <form onSubmit={handleCreateBanner} className="bg-card border border-card-border p-6 rounded space-y-6">
              <h4 className="text-[11px] tracking-widest uppercase text-primary-gold font-medium">New Campaign Slide details</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Banner Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter title..."
                    value={newBanner.title}
                    onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Image URL</label>
                  <input
                    type="url"
                    required
                    placeholder="https://example.com/image.jpg"
                    value={newBanner.imageUri}
                    onChange={(e) => setNewBanner({ ...newBanner, imageUri: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Sub-headline / Subtitle (Optional)</label>
                  <input
                    type="text"
                    placeholder="Enter short sub-headline..."
                    value={newBanner.subtitle}
                    onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Redirect Path / Link (Optional)</label>
                  <input
                    type="text"
                    placeholder="/collection/golden-almas"
                    value={newBanner.link}
                    onChange={(e) => setNewBanner({ ...newBanner, link: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Campaign Type</label>
                  <select
                    value={newBanner.type}
                    onChange={(e) => setNewBanner({ ...newBanner, type: e.target.value as any })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  >
                    <option value="HERO">Hero Banner (Full screen spotlight)</option>
                    <option value="PROMO">Promo Banner (Header announcement)</option>
                    <option value="CAMPAIGN">Campaign (Standard cards slider)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-card-border/30 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddBanner(false)}
                  className="border border-white/5 hover:border-white/20 text-muted-gray hover:text-white px-5 py-2.5 rounded text-[10px] tracking-widest uppercase font-light cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-primary-gold hover:bg-primary-gold-hover text-black font-semibold px-6 py-2.5 rounded text-[10px] tracking-widest uppercase flex items-center gap-1.5 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 border-t-2 border-black rounded-full animate-spin" />}
                  <span>Save Campaign Banner</span>
                </button>
              </div>
            </form>
          )}

          {/* Banners Grid list */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-card border border-card-border/30 rounded">
              <Loader2 className="w-8 h-8 border-t-2 border-primary-gold rounded-full animate-spin text-primary-gold" />
              <p className="text-xs uppercase tracking-widest text-muted-gray mt-4">Loading campaign slides...</p>
            </div>
          ) : banners.length === 0 ? (
            <div className="text-center py-20 bg-card border border-card-border/30 rounded space-y-2">
              <ImageIcon className="w-8 h-8 text-muted-gray mx-auto opacity-30" />
              <p className="text-xs text-muted-gray font-light">No custom banners scheduled yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {banners.map((ban) => (
                <div key={ban.id} className="bg-card border border-card-border/50 rounded overflow-hidden flex flex-col justify-between group hover:border-white/10 transition-all duration-300">
                  <div className="h-44 bg-[#0a0a0a] relative flex items-center justify-center border-b border-card-border/30">
                    {/* Background image preview if correct, else fallback icon */}
                    <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${ban.imageUri})` }}></div>
                    <div className="relative text-center p-6 space-y-2">
                      <span className="text-[8px] font-mono tracking-widest uppercase border border-primary-gold/30 text-primary-gold px-2 py-0.5 rounded bg-black/60">
                        {ban.type}
                      </span>
                      <h4 className="text-sm font-serif text-white font-medium truncate max-w-xs">{ban.title}</h4>
                      {ban.subtitle && <p className="text-[10px] text-muted-gray truncate max-w-xs font-light">{ban.subtitle}</p>}
                    </div>
                  </div>
                  
                  {/* Status Toggle & Details Footer */}
                  <div className="p-4 bg-white/[0.01] flex items-center justify-between text-xs font-light">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-muted-gray uppercase tracking-wider font-mono">Redirect:</span>
                      <p className="text-[10px] text-white font-mono truncate max-w-[180px]">{ban.link || 'None'}</p>
                    </div>

                    <button
                      onClick={() => handleToggleBanner(ban.id, ban.isActive)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[9px] tracking-widest uppercase border transition-all duration-200 cursor-pointer ${
                        ban.isActive
                          ? 'border-green-600/30 text-green-400 bg-green-500/5 hover:border-green-500'
                          : 'border-white/5 text-muted-gray bg-white/[0.01] hover:border-white/20'
                      }`}
                    >
                      {ban.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{ban.isActive ? 'Active' : 'Hidden'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Popups */}
      {activeTab === 'popups' && (
        <div className="space-y-8">
          <h3 className="text-xs tracking-widest uppercase text-white font-medium">Overlay Popups Scheduling</h3>
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-card border border-card-border/30 rounded">
              <Loader2 className="w-8 h-8 border-t-2 border-primary-gold rounded-full animate-spin text-primary-gold" />
              <p className="text-xs uppercase tracking-widest text-muted-gray mt-4">Retrieving marketing overlays...</p>
            </div>
          ) : popups.length === 0 ? (
            <div className="text-center py-20 bg-card border border-card-border/30 rounded">
              <p className="text-xs text-muted-gray font-light">No marketing popups configured.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {popups.map((pop) => (
                <div key={pop.id} className="bg-card border border-card-border/50 rounded p-6 flex flex-col justify-between hover:border-white/10 transition-all duration-300">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-mono tracking-widest uppercase border border-primary-gold/30 text-primary-gold px-2 py-0.5 rounded bg-primary-gold/5">
                        {pop.type} Overlay
                      </span>
                      <span className="text-[9px] text-muted-gray font-mono">
                        Delay: {pop.delay / 1000}s
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-white">{pop.title}</h4>
                      <p className="text-xs text-muted-gray font-light leading-relaxed">{pop.content}</p>
                    </div>
                  </div>

                  <div className="border-t border-card-border/30 pt-4 mt-6 flex items-center justify-between text-xs font-light">
                    <span className="text-[9px] text-muted-gray uppercase tracking-wider font-mono">Configuration Status:</span>
                    <button
                      onClick={() => handleTogglePopup(pop.id, pop.isActive)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[9px] tracking-widest uppercase border transition-all duration-200 cursor-pointer ${
                        pop.isActive
                          ? 'border-green-600/30 text-green-400 bg-green-500/5 hover:border-green-500'
                          : 'border-white/5 text-muted-gray bg-white/[0.01] hover:border-white/20'
                      }`}
                    >
                      {pop.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{pop.isActive ? 'Active' : 'Inactive'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
