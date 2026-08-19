"use client";

import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../../../utils/api';
import { useAuth } from '../../../../context/AuthContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Check, 
  Loader2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  ArrowLeft,
  Settings,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';

interface Post {
  id: string;
  title: string;
  slug: string;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  ogImage: string | null;
  category: string;
  author: string;
  featuredImage: string;
  content: string;
  tags: string[];
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function AdminBlogsCMS() {
  const { token } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  
  // Feedback alerts
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form edit state
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    ogImage: '',
    category: 'Gastronomy',
    author: '',
    featuredImage: '',
    content: '',
    tagsString: '',
    status: 'DRAFT' as 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED',
  });

  const loadBlogs = async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      // Admin requests all statuses (DRAFT, PUBLISHED etc.)
      const res = await apiFetch(`/blogs?status=All`);
      setPosts(res);
    } catch (err: any) {
      console.error('Failed to load blog posts:', err);
      setErrorMsg(err.message || 'Failed to query database for blog posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, [token]);

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Helper to sync Slug from Title
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const generatedSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    
    setFormData(prev => ({
      ...prev,
      title,
      slug: editMode ? prev.slug : generatedSlug
    }));
  };

  // Open Form for Create
  const handleOpenCreate = () => {
    setEditMode(false);
    setActivePostId(null);
    setFormData({
      title: '',
      slug: '',
      metaTitle: '',
      metaDescription: '',
      canonicalUrl: '',
      ogImage: '',
      category: 'Gastronomy',
      author: 'Jean-Pierre Laurent',
      featuredImage: '',
      content: '',
      tagsString: '',
      status: 'DRAFT',
    });
    setShowForm(true);
  };

  // Open Form for Edit
  const handleOpenEdit = (post: Post) => {
    setEditMode(true);
    setActivePostId(post.id);
    setFormData({
      title: post.title,
      slug: post.slug,
      metaTitle: post.metaTitle || '',
      metaDescription: post.metaDescription || '',
      canonicalUrl: post.canonicalUrl || '',
      ogImage: post.ogImage || '',
      category: post.category,
      author: post.author,
      featuredImage: post.featuredImage,
      content: post.content,
      tagsString: post.tags.join(', '),
      status: post.status,
    });
    setShowForm(true);
  };

  // Submit creation or update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const parsedTags = formData.tagsString
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const payload = {
        title: formData.title,
        slug: formData.slug,
        metaTitle: formData.metaTitle || undefined,
        metaDescription: formData.metaDescription || undefined,
        canonicalUrl: formData.canonicalUrl || undefined,
        ogImage: formData.ogImage || undefined,
        category: formData.category,
        author: formData.author,
        featuredImage: formData.featuredImage,
        content: formData.content,
        tags: parsedTags,
        status: formData.status,
      };

      if (editMode && activePostId) {
        // Edit API call
        const updated = await apiFetch(`/blogs/${activePostId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setPosts(posts.map(p => p.id === activePostId ? updated : p));
        triggerSuccess('Editorial post updated successfully.');
      } else {
        // Create API call
        const created = await apiFetch('/blogs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setPosts([created, ...posts]);
        triggerSuccess('Editorial post published/saved successfully.');
      }
      setShowForm(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit article metadata.');
    } finally {
      setSaving(false);
    }
  };

  // Delete article
  const handleDelete = async (id: string) => {
    if (!confirm('Are you absolute certain you want to archive and permanently delete this editorial article?')) return;
    setErrorMsg(null);
    try {
      await apiFetch(`/blogs/${id}`, {
        method: 'DELETE',
      });
      setPosts(posts.filter(p => p.id !== id));
      triggerSuccess('Article deleted from directory.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete article.');
    }
  };

  // Quick toggle status between DRAFT and PUBLISHED
  const handleToggleStatus = async (post: Post) => {
    setErrorMsg(null);
    const newStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      const updated = await apiFetch(`/blogs/${post.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      setPosts(posts.map(p => p.id === post.id ? updated : p));
      triggerSuccess(`Article status toggled to ${newStatus}.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle status.');
    }
  };

  // Filter logic
  const filteredPosts = posts.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-10 min-h-[80vh]">
      {/* Page Header */}
      <div className="border-b border-card-border/30 pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif tracking-widest text-white">EDITORIAL CMS</h1>
          <p className="text-xs text-muted-gray font-light mt-1 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary-gold" /> Compose blog posts, write meta attributes, and manage editorial storytelling articles.
          </p>
        </div>
        {!showForm && (
          <button
            onClick={handleOpenCreate}
            className="bg-primary-gold hover:bg-primary-gold-hover text-black font-semibold px-4 py-2.5 rounded text-[10px] tracking-widest uppercase flex items-center gap-1.5 transition-all duration-300 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Article</span>
          </button>
        )}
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

      {/* Conditional Rendering: Form vs Table list */}
      {showForm ? (
        <div className="bg-card border border-card-border/50 rounded p-6 lg:p-10">
          <div className="flex items-center gap-2 mb-8">
            <button 
              type="button" 
              onClick={() => setShowForm(false)} 
              className="text-xs text-muted-gray hover:text-white uppercase tracking-wider flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalog
            </button>
            <span className="text-muted-gray/50">|</span>
            <span className="text-xs text-primary-gold uppercase tracking-widest font-mono">
              {editMode ? 'Modify Story' : 'New Chronicle'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Primary Details */}
            <div className="space-y-6">
              <h3 className="text-xs tracking-widest uppercase text-primary-gold border-b border-card-border pb-2 font-medium">
                Article Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={handleTitleChange}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Slug (Auto-generated) *</label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Author Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  >
                    <option value="Gastronomy">Gastronomy & Pairing</option>
                    <option value="Heritage">Heritage & sanctuaries</option>
                    <option value="Education">Education & grading</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Featured Image URL *</label>
                  <div className="space-y-1">
                    <input
                      type="text"
                      required
                      placeholder="e.g. /images/products/beluga.jpg or /uploads/..."
                      value={formData.featuredImage}
                      onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                      className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                    />
                    <p className="text-[9px] text-muted-gray font-light">
                      Tip: Upload asset first to <Link href="/admin/cms/media" className="text-primary-gold hover:underline">Media Assets</Link> and copy its URL here.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Tags (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. pairing, beluga, guide"
                    value={formData.tagsString}
                    onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  />
                </div>
              </div>
            </div>

            {/* Content HTML Editor */}
            <div className="space-y-4">
              <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light block border-b border-card-border pb-2">
                Article Body (HTML/Markdown supported) *
              </label>
              <textarea
                rows={12}
                required
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="<h3>Heading</h3><p>Start writing narrative...</p>"
                className="w-full bg-[#090909] border border-card-border rounded p-4 text-xs text-white outline-none focus:border-primary-gold font-mono leading-relaxed"
              />
            </div>

            {/* SEO Attributes */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-card-border pb-2">
                <Settings className="w-3.5 h-3.5 text-primary-gold" />
                <h3 className="text-xs tracking-widest uppercase text-primary-gold font-medium">
                  Search Engine Optimization (SEO) & Publishing
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Meta Title Override</label>
                  <input
                    type="text"
                    value={formData.metaTitle}
                    onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">OG / Social Sharing Image Link</label>
                  <input
                    type="text"
                    value={formData.ogImage}
                    onChange={(e) => setFormData({ ...formData, ogImage: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Canonical URL</label>
                  <input
                    type="url"
                    value={formData.canonicalUrl}
                    onChange={(e) => setFormData({ ...formData, canonicalUrl: e.target.value })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">Publishing State</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-[#090909] border border-card-border rounded px-4 py-2.5 text-xs text-white outline-none focus:border-primary-gold font-light"
                  >
                    <option value="DRAFT">Draft Mode</option>
                    <option value="PUBLISHED">Published Live</option>
                    <option value="ARCHIVED">Archived / Hidden</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] tracking-widest uppercase text-muted-gray font-light">SEO Meta Description</label>
                <textarea
                  rows={2}
                  value={formData.metaDescription}
                  onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                  className="w-full bg-[#090909] border border-card-border rounded p-4 text-xs text-white outline-none focus:border-primary-gold font-light"
                />
              </div>
            </div>

            {/* Submission Actions */}
            <div className="pt-6 border-t border-card-border/30 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-white/5 hover:border-white/20 text-muted-gray hover:text-white px-6 py-3 rounded text-[10px] tracking-widest uppercase font-light cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-primary-gold hover:bg-primary-gold-hover text-black font-semibold px-8 py-3 rounded text-[10px] tracking-widest uppercase flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 border-t-2 border-black rounded-full animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{editMode ? 'Update Article' : 'Publish Article'}</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Table of Articles */
        <div className="space-y-6">
          {/* Controls: Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch">
            <div className="relative max-w-md w-full">
              <input
                type="text"
                placeholder="Search Title or Author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border border-card-border rounded px-4 py-2.5 pl-10 text-xs text-white placeholder:text-muted-gray/50 uppercase tracking-widest outline-none focus:border-primary-gold font-light"
              />
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-muted-gray/50" />
            </div>

            <div className="flex gap-2 shrink-0">
              {['All', 'DRAFT', 'PUBLISHED', 'ARCHIVED'].map(st => (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  className={`px-4 py-2.5 text-[9px] tracking-widest uppercase rounded border transition-all ${
                    selectedStatus === st
                      ? 'bg-primary-gold border-primary-gold text-black font-semibold'
                      : 'bg-card border-card-border text-muted-gray hover:text-white hover:border-white/20'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* List display */}
          <div className="bg-card border border-card-border/50 rounded overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <Loader2 className="w-8 h-8 border-t-2 border-primary-gold rounded-full animate-spin text-primary-gold" />
                <p className="text-xs uppercase tracking-widest text-muted-gray mt-4">Retrieving story archives...</p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-20">
                <AlertCircle className="w-8 h-8 text-muted-gray mx-auto opacity-35 mb-2" />
                <p className="text-xs text-muted-gray font-light uppercase tracking-widest">No articles found in archives.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-card-border/40 text-[9px] uppercase tracking-[0.2em] text-muted-gray bg-white/[0.01]">
                      <th className="py-4 px-6 font-light">Title & Slug</th>
                      <th className="py-4 px-6 font-light">Category</th>
                      <th className="py-4 px-6 font-light">Author</th>
                      <th className="py-4 px-6 font-light">Status</th>
                      <th className="py-4 px-6 font-light">Published</th>
                      <th className="py-4 px-6 font-light text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border/30 text-xs font-light">
                    {filteredPosts.map(post => (
                      <tr key={post.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-4 px-6 max-w-xs md:max-w-md">
                          <div className="font-medium text-white truncate">{post.title}</div>
                          <div className="text-[10px] text-muted-gray font-mono truncate mt-0.5">{post.slug}</div>
                        </td>
                        <td className="py-4 px-6 uppercase tracking-wider text-[10px] text-primary-gold">
                          {post.category}
                        </td>
                        <td className="py-4 px-6 text-muted-gray">{post.author}</td>
                        <td className="py-4 px-6">
                          <button
                            onClick={() => handleToggleStatus(post)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[9px] uppercase tracking-widest border transition-all duration-200 cursor-pointer ${
                              post.status === 'PUBLISHED'
                                ? 'border-green-600/30 text-green-400 bg-green-500/5 hover:border-green-500'
                                : post.status === 'DRAFT'
                                ? 'border-yellow-600/30 text-yellow-400 bg-yellow-500/5 hover:border-yellow-500'
                                : 'border-red-600/30 text-red-400 bg-red-500/5 hover:border-red-500'
                            }`}
                          >
                            {post.status === 'PUBLISHED' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            <span>{post.status}</span>
                          </button>
                        </td>
                        <td className="py-4 px-6 text-muted-gray text-[10px] font-mono">
                          {post.publishedAt 
                            ? new Date(post.publishedAt).toLocaleDateString('en-US') 
                            : 'Unpublished'}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <button
                              onClick={() => handleOpenEdit(post)}
                              className="p-2 border border-white/5 hover:border-white/20 text-muted-gray hover:text-white rounded transition-colors"
                              title="Edit Article"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(post.id)}
                              className="p-2 border border-white/5 hover:border-red-500/40 text-muted-gray hover:text-red-400 rounded transition-colors"
                              title="Delete Article"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
