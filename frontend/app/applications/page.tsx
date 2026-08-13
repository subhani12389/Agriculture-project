'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Layers, Clock, Award, CheckCircle2, XCircle, MapPin, MessageSquare, ExternalLink } from 'lucide-react';
import { api, Application } from '@/lib/cinePrimeApi';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    const res = await api.getMyApplications();
    if (res.success && res.applications) {
      setApplications(res.applications);
    }
    setLoading(false);
  };

  const filteredApps = applications.filter(app => {
    if (filterStatus === 'all') return true;
    return app.status === filterStatus;
  });

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
            Application Tracking
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">
            My Casting <span className="text-gold-gradient">Applications</span>
          </h1>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 bg-[#0A0A0E] p-1.5 rounded-2xl border border-white/10 text-xs">
          <button 
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'all' ? 'bg-[#D4AF37] text-black shadow' : 'text-gray-400 hover:text-white'}`}
          >
            All ({applications.length})
          </button>
          <button 
            onClick={() => setFilterStatus('pending')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'pending' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-gray-400 hover:text-white'}`}
          >
            Pending
          </button>
          <button 
            onClick={() => setFilterStatus('shortlisted')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'shortlisted' ? 'bg-[#D4AF37] text-black font-extrabold shadow' : 'text-gray-400 hover:text-white'}`}
          >
            Shortlisted ⭐
          </button>
          <button 
            onClick={() => setFilterStatus('selected')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'selected' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-gray-400 hover:text-white'}`}
          >
            Selected 🎉
          </button>
          <button 
            onClick={() => setFilterStatus('rejected')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'rejected' ? 'bg-red-500/20 text-red-300 border border-red-500/40' : 'text-gray-400 hover:text-white'}`}
          >
            Rejected
          </button>
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-4">
        {filteredApps.length === 0 ? (
          <div className="glass-card p-12 text-center rounded-3xl border-white/10 space-y-3">
            <Layers className="w-12 h-12 text-gray-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">No applications found</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              You haven't submitted any casting call applications matching this filter status yet.
            </p>
            <Link href="/projects" className="inline-block btn-gold px-6 py-2.5 rounded-xl text-xs font-bold mt-2">
              Browse Casting Calls
            </Link>
          </div>
        ) : (
          filteredApps.map(app => (
            <div 
              key={app.id}
              className="glass-card p-6 rounded-2xl border-white/10 hover:border-[#D4AF37]/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4">
                <img 
                  src={app.project?.posterUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=400'} 
                  alt="Poster" 
                  className="w-16 h-24 rounded-xl object-cover border border-[#D4AF37] shrink-0" 
                />
                
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold font-mono uppercase">
                      {app.vacancy?.roleName || 'Role'}
                    </span>
                    <h3 className="text-lg font-bold text-white">{app.project?.title || 'Film Project'}</h3>
                  </div>

                  <p className="text-xs text-gray-300 line-clamp-2 italic bg-black/30 p-2.5 rounded-xl border border-white/5 max-w-xl">
                    "{app.coverMessage}"
                  </p>

                  <div className="text-[11px] text-gray-400 flex items-center gap-4 pt-1">
                    <span>Applied on: {new Date(app.appliedAt).toLocaleDateString()}</span>
                    {app.project?.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-[#D4AF37]" /> {app.project.location}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Badge & Action Button */}
              <div className="flex flex-col items-end gap-3 w-full md:w-auto border-t md:border-t-0 border-white/10 pt-3 md:pt-0">
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                  app.status === 'shortlisted' ? 'bg-[#D4AF37] text-black shadow-lg shadow-[#D4AF37]/20 font-extrabold' :
                  app.status === 'selected' ? 'bg-emerald-500 text-black font-extrabold shadow-lg shadow-emerald-500/20' :
                  app.status === 'rejected' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                  'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {app.status === 'shortlisted' && <Award className="w-4 h-4" />}
                  {app.status === 'selected' && <CheckCircle2 className="w-4 h-4" />}
                  {app.status === 'pending' && <Clock className="w-4 h-4" />}
                  {app.status === 'rejected' && <XCircle className="w-4 h-4" />}
                  <span>{app.status}</span>
                </span>

                <Link 
                  href="/messages" 
                  className="btn-gold px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Message Recruiter
                </Link>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
