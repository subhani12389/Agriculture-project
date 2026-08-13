'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Layers, CheckCircle2, Award, XCircle, Clock, MessageSquare, ExternalLink, ShieldCheck, Film, Eye } from 'lucide-react';
import { api, Application, Project } from '@/lib/cinePrimeApi';

export default function RecruiterApplicantsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [applications, setApplications] = useState<Application[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedAppModal, setSelectedAppModal] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecruiterProjects();
  }, []);

  const loadRecruiterProjects = async () => {
    setLoading(true);
    const res = await api.getProjects();
    if (res.success && res.projects && res.projects.length > 0) {
      setProjects(res.projects);
      const firstId = res.projects[0].id;
      setSelectedProjectId(firstId);
      loadApplicationsForProject(firstId);
    }
    setLoading(false);
  };

  const loadApplicationsForProject = async (projId: string) => {
    const res = await api.getProjectApplications(projId);
    if (res.success && res.applications) {
      setApplications(res.applications);
    }
  };

  const handleUpdateStatus = async (appId: string, status: 'pending' | 'shortlisted' | 'rejected' | 'selected') => {
    const res = await api.updateApplicationStatus(appId, status);
    if (res.success) {
      setApplications(applications.map(a => a.id === appId ? { ...a, status } : a));
      if (selectedAppModal && selectedAppModal.id === appId) {
        setSelectedAppModal({ ...selectedAppModal, status });
      }
    }
  };

  const filteredApps = applications.filter(a => {
    if (filterStatus === 'all') return true;
    return a.status === filterStatus;
  });

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#E50914]">
            Recruitment Pipeline
          </span>
          <h1 className="text-3xl font-black text-white mt-1">
            Applicant <span className="text-gold-gradient">Review Portal</span>
          </h1>
        </div>

        {/* Project Selector */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 font-semibold">Select Project:</span>
          <select 
            value={selectedProjectId}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);
              loadApplicationsForProject(e.target.value);
            }}
            className="bg-[#0A0A0E] border border-[#D4AF37]/50 rounded-xl px-4 py-2 text-xs text-amber-300 font-bold focus:outline-none"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-[#0A0A0E] p-1.5 rounded-2xl border border-white/10 text-xs w-fit">
        <button 
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'all' ? 'bg-[#D4AF37] text-black shadow' : 'text-gray-400 hover:text-white'}`}
        >
          All Candidates ({applications.length})
        </button>
        <button 
          onClick={() => setFilterStatus('pending')}
          className={`px-4 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'pending' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-gray-400 hover:text-white'}`}
        >
          Pending
        </button>
        <button 
          onClick={() => setFilterStatus('shortlisted')}
          className={`px-4 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'shortlisted' ? 'bg-[#D4AF37] text-black font-extrabold shadow' : 'text-gray-400 hover:text-white'}`}
        >
          Shortlisted ⭐
        </button>
        <button 
          onClick={() => setFilterStatus('selected')}
          className={`px-4 py-1.5 rounded-xl font-bold transition-all ${filterStatus === 'selected' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-gray-400 hover:text-white'}`}
        >
          Selected 🎉
        </button>
      </div>

      {/* Applicants Table */}
      <div className="glass-card rounded-2xl border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-white/5 text-gray-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-4">Candidate</th>
                <th className="p-4">Role Applied</th>
                <th className="p-4">Cover Note</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Pipeline Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredApps.map(app => (
                <tr key={app.id} className="hover:bg-white/5 transition-colors">
                  
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src={app.talent?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} 
                        alt={app.talent?.name} 
                        className="w-10 h-10 rounded-full object-cover border border-[#D4AF37]" 
                      />
                      <div>
                        <div className="font-bold text-white flex items-center gap-1">
                          {app.talent?.name} {app.talent?.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />}
                        </div>
                        <span className="text-[11px] text-gray-400">{app.profile?.location || 'Mumbai'}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4 font-bold text-amber-300 font-mono">
                    {app.vacancy?.roleName || 'Talent Role'}
                  </td>

                  <td className="p-4 max-w-xs">
                    <p className="line-clamp-2 text-gray-300 italic font-serif">"{app.coverMessage}"</p>
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                      app.status === 'shortlisted' ? 'bg-[#D4AF37] text-black shadow' :
                      app.status === 'selected' ? 'bg-emerald-500 text-black shadow' :
                      app.status === 'rejected' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                      'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {app.status}
                    </span>
                  </td>

                  <td className="p-4 text-right space-x-1.5">
                    <button 
                      onClick={() => setSelectedAppModal(app)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs"
                    >
                      <Eye className="w-3.5 h-3.5 inline mr-1" /> Portfolio
                    </button>

                    <button 
                      onClick={() => handleUpdateStatus(app.id, 'shortlisted')}
                      className="px-3 py-1.5 rounded-lg btn-gold text-xs font-bold"
                    >
                      Shortlist
                    </button>

                    <button 
                      onClick={() => handleUpdateStatus(app.id, 'selected')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-extrabold"
                    >
                      Select
                    </button>

                    <button 
                      onClick={() => handleUpdateStatus(app.id, 'rejected')}
                      className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 text-xs font-bold"
                    >
                      Reject
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Candidate Portfolio Review Modal */}
      {selectedAppModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card p-6 sm:p-8 rounded-3xl max-w-2xl w-full border-[#D4AF37]/50 shadow-2xl relative space-y-5">
            <button onClick={() => setSelectedAppModal(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white p-2">
              ✕
            </button>

            <div className="flex items-center gap-4">
              <img src={selectedAppModal.talent?.avatar} alt={selectedAppModal.talent?.name} className="w-14 h-14 rounded-full object-cover border-2 border-[#D4AF37]" />
              <div>
                <h3 className="text-xl font-bold text-white">{selectedAppModal.talent?.name}</h3>
                <p className="text-xs text-amber-300">{selectedAppModal.profile?.roles.join(' • ')}</p>
              </div>
            </div>

            <div className="p-4 bg-[#0A0A0E] rounded-2xl border border-white/10 space-y-2">
              <h4 className="text-xs font-mono font-bold uppercase text-[#D4AF37]">Applicant Cover Note</h4>
              <p className="text-xs text-gray-300 leading-relaxed">{selectedAppModal.coverMessage}</p>
            </div>

            {selectedAppModal.auditionVideoUrl && (
              <div className="space-y-1">
                <h4 className="text-xs font-mono font-bold uppercase text-amber-300">Submitted Audition Reel</h4>
                <a href={selectedAppModal.auditionVideoUrl} target="_blank" rel="noreferrer" className="text-xs text-[#D4AF37] hover:underline flex items-center gap-1">
                  <Film className="w-4 h-4" /> Open Audition Reel Link ↗
                </a>
              </div>
            )}

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <Link href={`/talents/${selectedAppModal.talentUserId}`} className="text-xs text-[#D4AF37] hover:underline font-semibold">
                Open Full Public Portfolio →
              </Link>
              <Link href="/messages" className="btn-gold px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Start Conversation
              </Link>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
