'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Film, Search, Filter, MapPin, Briefcase, Calendar, ChevronRight, Sparkles } from 'lucide-react';
import { api, Project, Vacancy } from '@/lib/cinePrimeApi';

function ProjectsContent() {
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [activeTab, setActiveTab] = useState<'projects' | 'vacancies'>('projects');
  
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [selectedRole, setSelectedRole] = useState(searchParams.get('role') || '');
  const [selectedType, setSelectedType] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [query, selectedRole, selectedType, selectedLocation]);

  const fetchData = async () => {
    setLoading(true);
    const pRes = await api.getProjects({
      query,
      type: selectedType,
      location: selectedLocation
    });

    if (pRes.success && pRes.projects) {
      setProjects(pRes.projects);
    }

    const vRes = await api.getVacancies({
      query,
      role: selectedRole,
      location: selectedLocation
    });

    if (vRes.success && vRes.vacancies) {
      setVacancies(vRes.vacancies);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
          Recruitment Directory
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-white">
          Browse Projects & <span className="text-gold-gradient">Casting Vacancies</span>
        </h1>
        <p className="text-sm text-gray-300">
          Discover active film, web series, commercial, and short film casting calls seeking verified talents.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-card-gold p-4 rounded-2xl border-[#D4AF37]/30 shadow-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, keyword, skills..."
              className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <select 
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none"
            >
              <option value="">All Roles</option>
              <option value="Actor">Actor</option>
              <option value="Actress">Actress</option>
              <option value="Director">Director</option>
              <option value="Cinematographer">Cinematographer</option>
              <option value="VFX Artist">VFX Artist</option>
              <option value="Editor">Editor</option>
              <option value="Music Director">Music Director</option>
            </select>
          </div>

          <div>
            <select 
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none"
            >
              <option value="">All Project Types</option>
              <option value="movie">Feature Movie</option>
              <option value="web_series">Web Series</option>
              <option value="short_film">Short Film</option>
              <option value="commercial">Commercial Ad</option>
            </select>
          </div>

          <div>
            <input 
              type="text" 
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              placeholder="Location (e.g. Mumbai, Varanasi)"
              className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
          <div className="flex items-center gap-2 bg-[#0A0A0E] p-1 rounded-xl border border-white/10">
            <button 
              onClick={() => setActiveTab('projects')}
              className={`px-4 py-1.5 rounded-lg font-bold transition-all ${activeTab === 'projects' ? 'bg-[#D4AF37] text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
            >
              Film Projects ({projects.length})
            </button>
            <button 
              onClick={() => setActiveTab('vacancies')}
              className={`px-4 py-1.5 rounded-lg font-bold transition-all ${activeTab === 'vacancies' ? 'bg-[#D4AF37] text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
            >
              Role Vacancies ({vacancies.length})
            </button>
          </div>

          <button 
            onClick={() => { setQuery(''); setSelectedRole(''); setSelectedType(''); setSelectedLocation(''); }}
            className="text-gray-400 hover:text-[#D4AF37] text-xs font-semibold"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projects.map(project => (
            <div key={project.id} className="glass-card rounded-2xl overflow-hidden border-white/10 hover:border-[#D4AF37]/50 transition-all group flex flex-col justify-between">
              <div className="relative h-60 overflow-hidden">
                <img 
                  src={project.posterUrl} 
                  alt={project.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-transparent to-transparent"></div>
                
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#E50914] text-white text-[10px] font-extrabold uppercase tracking-wider shadow">
                  {project.projectType.replace('_', ' ')}
                </span>
                
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-amber-300 text-[11px] font-semibold flex items-center gap-1 border border-amber-500/30">
                  <MapPin className="w-3 h-3 text-[#D4AF37]" /> {project.location}
                </span>
              </div>

              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-[#D4AF37] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs text-gray-300 line-clamp-3 mt-1 leading-relaxed">
                    {project.synopsis}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase text-gray-400 font-semibold block">Budget Range</span>
                    <span className="text-xs font-bold text-amber-300 font-mono">{project.budgetRange}</span>
                  </div>

                  <Link 
                    href={`/projects/${project.id}`} 
                    className="btn-gold px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    View Project <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vacancies List */}
      {activeTab === 'vacancies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {vacancies.map(vac => (
            <div key={vac.id} className="glass-card p-6 rounded-2xl border-white/10 hover:border-[#D4AF37]/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase font-mono">
                      {vac.roleName}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1">
                      {vac.project?.title || 'Film Project'}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-amber-400 font-mono bg-black/40 px-3 py-1 rounded-lg border border-amber-500/20">
                    {vac.budget}
                  </span>
                </div>

                <p className="text-xs text-gray-300 mb-4 bg-black/30 p-3 rounded-xl border border-white/5">
                  <span className="font-semibold text-amber-300">Audition Details:</span> {vac.auditionDetails}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {vac.requiredSkills.map((sk, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-white/5 text-[11px] text-gray-300 border border-white/10">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="text-xs text-gray-400">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#D4AF37]" /> {vac.location}</span>
                </div>

                <Link 
                  href={`/projects/${vac.projectId}`} 
                  className="btn-gold px-4 py-2 rounded-xl text-xs font-bold"
                >
                  Apply for Role
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-gray-400 text-xs">Loading projects directory...</div>}>
      <ProjectsContent />
    </Suspense>
  );
}
