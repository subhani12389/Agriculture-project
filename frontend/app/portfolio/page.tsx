'use client';

import React, { useState, useEffect } from 'react';
import { Film, Plus, Trash2, Video, Image as ImageIcon, FileText, Star, AlertCircle, Check } from 'lucide-react';
import { api, PortfolioItem } from '@/lib/cinePrimeApi';

export default function PortfolioStudio() {
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'image' | 'video' | 'youtube' | 'pdf' | 'resume'>('youtube');
  const [url, setUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = async () => {
    const res = await api.getProfileMe();
    if (res.success && res.portfolios) {
      setPortfolios(res.portfolios);
    }
  };

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.addPortfolio({
        title,
        type,
        url,
        thumbnailUrl: thumbnailUrl || url,
        description,
        featured
      });

      if (res.success && res.portfolio) {
        setPortfolios([res.portfolio, ...portfolios]);
        setSuccessMsg('Portfolio item added successfully!');
        setTitle('');
        setUrl('');
        setThumbnailUrl('');
        setDescription('');
        setShowAddForm(false);
      } else {
        setError(res.error || 'Failed to add item');
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this portfolio item?')) return;
    const res = await api.deletePortfolio(id);
    if (res.success) {
      setPortfolios(portfolios.filter(p => p.id !== id));
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
            Media Management Studio
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">
            Portfolio & <span className="text-gold-gradient">Video Reels</span>
          </h1>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-gold px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg"
        >
          <Plus className="w-4 h-4" /> {showAddForm ? 'Close Form' : 'Add New Work Reel / Stills'}
        </button>
      </div>

      {/* Add Item Form Modal */}
      {showAddForm && (
        <div className="glass-card-gold p-6 sm:p-8 rounded-3xl border-[#D4AF37]/50 shadow-2xl space-y-5 animate-fade-in">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-[#D4AF37]" /> Add Work Reel, Headshot, or Resume
          </h3>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAddPortfolio} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Action Monologue Reel 2026"
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Media Format</label>
                <select 
                  value={type}
                  onChange={(e: any) => setType(e.target.value)}
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="youtube">YouTube Reel Link</option>
                  <option value="video">Direct Video File MP4</option>
                  <option value="image">Headshot / Studio Still</option>
                  <option value="pdf">PDF Resume / Script</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Media URL</label>
              <input 
                type="text" 
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or image URL"
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Thumbnail Preview URL (Optional)</label>
              <input 
                type="text" 
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Description / Notes</label>
              <textarea 
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe scene role, camera gear used, lighting setup, or stunt highlights..."
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-3 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                id="featured"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#D4AF37]"
              />
              <label htmlFor="featured" className="text-xs text-amber-300 font-semibold cursor-pointer">
                Highlight as Featured Spotlight on Profile Hero
              </label>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-gold py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
            >
              {loading ? 'Adding Portfolio Item...' : 'Save Portfolio Reel'}
            </button>
          </form>
        </div>
      )}

      {/* Portfolio Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolios.map(item => (
          <div key={item.id} className="glass-card rounded-2xl p-4 border-white/10 hover:border-[#D4AF37]/50 transition-all space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="relative h-48 rounded-xl overflow-hidden bg-black border border-white/10">
                <img src={item.thumbnailUrl || item.url} alt={item.title} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded bg-black/70 text-amber-300 text-[10px] font-mono uppercase font-bold border border-amber-500/30">
                  {item.type}
                </span>
                {item.featured && (
                  <span className="absolute top-2 right-2 p-1 bg-[#D4AF37] text-black rounded-full shadow" title="Featured">
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </span>
                )}
              </div>

              <div>
                <h4 className="text-base font-bold text-white">{item.title}</h4>
                <p className="text-xs text-gray-400 line-clamp-2 mt-1">{item.description}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <a 
                href={item.url} 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-[#D4AF37] hover:underline font-semibold"
              >
                Open Media Link ↗
              </a>
              
              <button 
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                title="Delete item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
