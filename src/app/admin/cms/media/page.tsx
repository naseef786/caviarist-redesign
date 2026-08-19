"use client";

import React, { useState, useEffect } from 'react';
import { apiFetch, API_BASE_URL } from '../../../../utils/api';
import { useAuth } from '../../../../context/AuthContext';
import { 
  Upload, 
  Trash2, 
  Copy, 
  Check, 
  Search, 
  Loader2, 
  AlertCircle, 
  Image as ImageIcon,
  Sparkles,
  FileText
} from 'lucide-react';

interface MediaAsset {
  id: string;
  fileName: string;
  fileUri: string;
  fileSize: number;
  mimeType: string;
  category: string;
  createdAt: string;
}

const CATEGORIES = ['All', 'Product', 'Blog', 'Banner', 'General'];

export default function AdminMediaLibrary() {
  const { token } = useAuth();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Feedback alerts
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Upload states
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState('General');

  const loadAssets = async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch('/media');
      setAssets(res);
    } catch (err: any) {
      console.error('Failed to load media assets:', err);
      setErrorMsg(err.message || 'Failed to query database for media assets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, [token]);

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Handle file drop/change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadFile(e.target.files[0]);
    }
  };

  // Submit media upload
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    setUploading(true);
    setErrorMsg(null);
    try {
      const base64Data = await fileToBase64(uploadFile);
      
      const payload = {
        fileName: uploadFile.name,
        mimeType: uploadFile.type,
        category: uploadCategory,
        base64Data,
      };

      const added = await apiFetch('/media/upload', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setAssets([added, ...assets]);
      setUploadFile(null);
      triggerSuccess('Media asset uploaded and cached successfully.');
    } catch (err: any) {
      console.error('Upload failed:', err);
      setErrorMsg(err.message || 'Failed to upload media asset.');
    } finally {
      setUploading(false);
    }
  };

  // Delete media asset
  const handleDelete = async (id: string) => {
    if (!confirm('Are you absolute certain you want to delete this media asset? It will be removed from disk and cannot be restored.')) return;
    setErrorMsg(null);
    try {
      await apiFetch(`/media/${id}`, {
        method: 'DELETE',
      });
      setAssets(assets.filter(a => a.id !== id));
      triggerSuccess('Media file deleted successfully.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete media asset.');
    }
  };

  // Copy URL Helper
  const handleCopyUrl = (asset: MediaAsset) => {
    // Generate absolute URL (host backend dynamically resolved)
    const host = new URL(API_BASE_URL).origin;
    
    // Check if it is a relative upload URI or standard fallback static image
    const fullUrl = asset.fileUri.startsWith('/') ? `${host}${asset.fileUri}` : asset.fileUri;

    navigator.clipboard.writeText(fullUrl);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filter lists
  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.fileName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (a.category && a.category.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || a.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-10 min-h-[80vh]">
      {/* Page Header */}
      <div className="border-b border-card-border/30 pb-6">
        <h1 className="text-3xl font-serif tracking-widest text-white">MEDIA LIBRARY</h1>
        <p className="text-xs text-muted-gray font-light mt-1 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-primary-gold" /> Upload product tins, luxury background banners, and editorial assets. Copy direct links to drop into CMS inputs.
        </p>
      </div>

      {/* Action alerts */}
      {successMsg && (
        <div className="p-4 bg-green-950/20 border border-green-500/20 rounded text-xs text-green-400 font-light flex items-center gap-2">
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

      {/* Layout Split: Upload Area & Assets Display */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Upload Card */}
        <div className="lg:col-span-4 bg-card border border-card-border/50 rounded p-6 space-y-6">
          <h3 className="text-xs tracking-widest uppercase text-primary-gold border-b border-card-border pb-2 font-medium">
            Upload New Asset
          </h3>

          <form onSubmit={handleUploadSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Asset Classification</label>
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
              >
                <option value="Product">Product Tiny-Shot</option>
                <option value="Blog">Editorial Blog Story</option>
                <option value="Banner">Landing Campaign Banner</option>
                <option value="General">General Backdrop</option>
              </select>
            </div>

            {/* Drag and Drop Zone */}
            <div className="space-y-2">
              <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Select Image File</label>
              <div className="border border-dashed border-card-border hover:border-primary-gold/50 rounded-lg p-6 text-center cursor-pointer transition-colors duration-300 bg-[#090909]/40 relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="space-y-3">
                  <div className="p-2.5 bg-white/[0.02] border border-white/5 rounded-full inline-block">
                    <Upload className="w-5 h-5 text-muted-gray" />
                  </div>
                  <div className="text-xs text-white font-light">
                    {uploadFile ? (
                      <span className="text-primary-gold font-medium block truncate max-w-[200px] mx-auto">
                        {uploadFile.name}
                      </span>
                    ) : (
                      <span>CHOOSE IMAGE FILE</span>
                    )}
                  </div>
                  <p className="text-[9px] text-muted-gray uppercase tracking-wider font-light">
                    {uploadFile ? `${(uploadFile.size / 1024).toFixed(1)} KB` : 'JPG, PNG, WEBP UP TO 5MB'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!uploadFile || uploading}
              className="w-full bg-primary-gold hover:bg-primary-gold-hover disabled:bg-card-border/50 text-black font-semibold py-3 rounded text-[10px] tracking-widest uppercase flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer disabled:text-muted-gray"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 border-t-2 border-black rounded-full animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>Upload To Vault</span>
            </button>
          </form>
        </div>

        {/* Media grid list */}
        <div className="lg:col-span-8 space-y-6">
          {/* Filters & search */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch">
            <div className="relative max-w-sm w-full">
              <input
                type="text"
                placeholder="Search Assets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border border-card-border rounded px-4 py-2.5 pl-10 text-xs text-white placeholder:text-muted-gray/50 uppercase tracking-widest outline-none focus:border-primary-gold font-light"
              />
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-muted-gray/50" />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-[9px] tracking-widest uppercase rounded border transition-all ${
                    selectedCategory === cat
                      ? 'bg-primary-gold border-primary-gold text-black font-semibold'
                      : 'bg-card border-card-border text-muted-gray hover:text-white hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grid display */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 bg-card border border-card-border/30 rounded">
              <Loader2 className="w-8 h-8 border-t-2 border-primary-gold rounded-full animate-spin text-primary-gold" />
              <p className="text-xs uppercase tracking-widest text-muted-gray mt-4">Consulting vaults...</p>
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="text-center py-24 bg-card border border-card-border/30 rounded space-y-3">
              <ImageIcon className="w-8 h-8 text-muted-gray opacity-35 mx-auto" />
              <p className="text-xs text-muted-gray font-light uppercase tracking-widest">No assets found in vault selection.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {filteredAssets.map(asset => (
                <div key={asset.id} className="bg-card border border-card-border/50 rounded-sm overflow-hidden flex flex-col justify-between group hover:border-white/10 transition-all duration-300">
                  {/* Photo window */}
                  <div className="aspect-[4/3] relative bg-[#0b0b0b] flex items-center justify-center border-b border-card-border/30 overflow-hidden">
                    <div 
                      className="absolute inset-0 bg-contain bg-no-repeat bg-center opacity-90 transition-transform duration-700 group-hover:scale-105"
                      style={{ backgroundImage: `url(${asset.fileUri})` }}
                    />
                    <div className="absolute top-2.5 left-2.5 bg-black/80 backdrop-blur-sm border border-white/10 px-2 py-0.5 rounded text-[8px] tracking-widest uppercase text-primary-gold">
                      {asset.category}
                    </div>
                  </div>

                  {/* Asset Details & Copy Actions */}
                  <div className="p-3.5 space-y-2 bg-[#090909]/40">
                    <div className="min-w-0">
                      <p className="text-[10px] text-white truncate font-medium uppercase">{asset.fileName}</p>
                      <p className="text-[8px] text-muted-gray uppercase tracking-widest mt-0.5">
                        {(asset.fileSize / 1024).toFixed(1)} KB • {asset.mimeType.split('/')[1] || 'img'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1 border-t border-card-border/30 pt-2.5">
                      <button
                        onClick={() => handleCopyUrl(asset)}
                        className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-[8px] tracking-widest uppercase border transition-all duration-200 cursor-pointer ${
                          copiedId === asset.id
                            ? 'border-green-600/30 text-green-400 bg-green-500/5'
                            : 'border-white/5 text-primary-gold bg-primary-gold/5 hover:border-primary-gold/40'
                        }`}
                      >
                        {copiedId === asset.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                      </button>
                      <button
                        onClick={() => handleDelete(asset.id)}
                        className="p-1.5 border border-white/5 hover:border-red-500/40 text-muted-gray hover:text-red-400 rounded transition-colors"
                        title="Delete Asset"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
