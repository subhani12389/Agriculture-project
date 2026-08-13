'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Film, Plus, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/cinePrimeApi';

export default function CreateProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [projectType, setProjectType] = useState<'movie' | 'web_series' | 'short_film' | 'commercial' | 'theatre' | 'music_video'>('movie');
  const [synopsis, setSynopsis] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [location, setLocation] = useState('Mumbai, Maharashtra');
  const [budgetRange, setBudgetRange] = useState('₹15 Cr - ₹25 Cr');
  
  // Vacancy fields
  const [roleName, setRoleName] = useState('Actor');
  const [requiredSkills, setRequiredSkills] = useState('Method Acting, Dialogue Delivery, Hindi');
  const [experienceLevel, setExperienceLevel] = useState('3-5 Years');
  const [budget, setBudget] = useState('₹12,00,000 per project');
  const [auditionDetails, setAuditionDetails] = useState('Submit a 2-minute monologue portraying intense dramatic emotion.');
  const [deadline, setDeadline] = useState('2026-09-30');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create Project
      const projRes = await api.createProject({
        title,
        projectType,
        synopsis,
        posterUrl: posterUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800',
        bannerUrl: bannerUrl || posterUrl,
        location,
        budgetRange
      });

      if (!projRes.success || !projRes.project) {
        setError(projRes.error || 'Failed to create project');
        setLoading(false);
        return;
      }

      // 2. Post Initial Vacancy
      const vacRes = await api.createVacancy({
        projectId: projRes.project.id,
        roleName,
        requiredSkills: requiredSkills.split(',').map(s => s.trim()),
        experienceLevel,
        location,
        budget,
        auditionDetails,
        deadline
      });

      setSuccess('Project and casting vacancy created successfully!');
      setTimeout(() => router.push(`/projects/${projRes.project.id}`), 1000);
    } catch (err: any) {
      setError(err.message || 'Error creating project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-8">
      
      <div>
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#E50914]">
          Recruiter Control Panel
        </span>
        <h1 className="text-3xl font-black text-white mt-1">
          Post a New Film Project & <span className="text-gold-gradient">Casting Vacancy</span>
        </h1>
      </div>

      <div className="glass-card-gold p-8 rounded-3xl border-[#D4AF37]/40 shadow-2xl space-y-6">
        
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-4 border-b border-white/10 pb-6">
            <h3 className="text-sm font-bold uppercase text-amber-300 font-mono">1. Project Information</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Project Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Shadows over Varanasi"
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Project Type</label>
                <select 
                  value={projectType}
                  onChange={(e: any) => setProjectType(e.target.value)}
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="movie">Feature Movie</option>
                  <option value="web_series">Web Series</option>
                  <option value="short_film">Short Film</option>
                  <option value="commercial">Commercial Ad</option>
                  <option value="theatre">Theatre Production</option>
                  <option value="music_video">Music Video</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Project Synopsis</label>
              <textarea 
                rows={3}
                required
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Detailed plot outline, theme, and creative direction..."
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-3 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Poster Image URL</label>
                <input 
                  type="text" 
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Shooting Location & Budget</label>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (e.g. Varanasi & Mumbai)"
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase text-red-400 font-mono">2. Casting Role Vacancy Requirements</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Vacancy Role Name</label>
                <select 
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Actor">Actor</option>
                  <option value="Actress">Actress</option>
                  <option value="Director">Director</option>
                  <option value="Cinematographer">Cinematographer</option>
                  <option value="VFX Artist">VFX Artist</option>
                  <option value="Editor">Editor</option>
                  <option value="Music Director">Music Director</option>
                  <option value="Screenwriter">Screenwriter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Remuneration Budget</label>
                <input 
                  type="text" 
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. ₹12,00,000 package"
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Required Skills (Comma Separated)</label>
              <input 
                type="text" 
                value={requiredSkills}
                onChange={(e) => setRequiredSkills(e.target.value)}
                placeholder="Method Acting, Action, Hindi"
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Audition Instructions & Requirements</label>
              <textarea 
                rows={3}
                required
                value={auditionDetails}
                onChange={(e) => setAuditionDetails(e.target.value)}
                placeholder="Monologue instructions, scene clip expectations, or reel submission deadline..."
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-3 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Application Deadline</label>
              <input 
                type="date" 
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-crimson py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-xl"
          >
            {loading ? 'Publishing Casting Call...' : 'Publish Project & Casting Vacancy'} <ArrowRight className="w-4 h-4" />
          </button>

        </form>

      </div>
    </div>
  );
}
