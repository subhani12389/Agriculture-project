'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Film, 
  Sparkles, 
  Search, 
  Briefcase, 
  User as UserIcon, 
  ArrowRight, 
  CheckCircle, 
  Award, 
  Play, 
  Zap, 
  Star, 
  Video, 
  Camera, 
  Music, 
  Wand2, 
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  MapPin,
  Calendar,
  Layers
} from 'lucide-react';
import { api, Project, Vacancy, User, Profile } from '@/lib/cinePrimeApi';

export default function Home() {
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [openVacancies, setOpenVacancies] = useState<Vacancy[]>([]);
  const [featuredTalents, setFeaturedTalents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const projRes = await api.getProjects({ featured: 'true' });
    if (projRes.success && projRes.projects) {
      setFeaturedProjects(projRes.projects);
    }

    const vacRes = await api.getVacancies({ status: 'open' });
    if (vacRes.success && vacRes.vacancies) {
      setOpenVacancies(vacRes.vacancies.slice(0, 4));
    }

    const talentRes = await api.searchTalents({ featured: 'true' });
    if (talentRes.success && talentRes.talents) {
      setFeaturedTalents(talentRes.talents);
    }
  };

  const talentCategories = [
    { title: 'Actors & Lead Performers', count: '4,200+', icon: UserIcon, color: 'from-amber-500/20 to-yellow-600/20 border-amber-500/30 text-amber-300' },
    { title: 'Directors & ADs', count: '1,850+', icon: Film, color: 'from-red-500/20 to-rose-600/20 border-red-500/30 text-red-300' },
    { title: 'Cinematographers & DoPs', count: '2,100+', icon: Camera, color: 'from-emerald-500/20 to-teal-600/20 border-emerald-500/30 text-emerald-300' },
    { title: 'VFX & CGI Compositors', count: '1,400+', icon: Wand2, color: 'from-purple-500/20 to-indigo-600/20 border-purple-500/30 text-purple-300' },
    { title: 'Music & Sound Composers', count: '980+', icon: Music, color: 'from-cyan-500/20 to-blue-600/20 border-cyan-500/30 text-cyan-300' },
    { title: 'Editors & Colorists', count: '1,650+', icon: Video, color: 'from-[#D4AF37]/20 to-orange-600/20 border-[#D4AF37]/30 text-amber-200' }
  ];

  return (
    <div className="relative min-h-screen bg-[#07070a] overflow-hidden text-gray-100">
      
      {/* Dynamic Background Glow Elements */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-[#D4AF37]/15 via-[#E50914]/10 to-transparent blur-3xl rounded-full pointer-events-none"></div>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-[#D4AF37]/40 text-amber-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-md shadow-lg shadow-[#D4AF37]/10 animate-fade-in">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            Next-Gen Film Casting & Recruitment Platform
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight leading-none">
            Where Cinema Meets <br />
            <span className="text-gold-gradient font-serif">Extraordinary Talent</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed font-light">
            Discover verified actors, visionary directors, cinematographers, VFX artists, and production crews for movies, web series, and short films.
          </p>

          {/* Quick Search Bar */}
          <div className="max-w-2xl mx-auto pt-4">
            <div className="glass-card-gold p-2 rounded-2xl flex flex-col sm:flex-row items-center gap-2 shadow-2xl">
              <div className="flex items-center gap-2 px-3 w-full sm:w-auto flex-1 text-left">
                <Search className="w-5 h-5 text-[#D4AF37]" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search role, skills, project, or location..."
                  className="bg-transparent text-sm text-white placeholder-gray-400 focus:outline-none w-full py-2"
                />
              </div>

              <select 
                value={selectedRoleFilter}
                onChange={(e) => setSelectedRoleFilter(e.target.value)}
                className="bg-[#0D0D12] text-xs text-gray-300 px-3 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-[#D4AF37] w-full sm:w-auto"
              >
                <option value="">All Categories</option>
                <option value="Actor">Actor / Actress</option>
                <option value="Director">Director</option>
                <option value="Cinematographer">Cinematographer</option>
                <option value="VFX Artist">VFX Artist</option>
                <option value="Editor">Editor</option>
                <option value="Music Director">Music Director</option>
              </select>

              <Link 
                href={`/projects?query=${encodeURIComponent(searchQuery)}&role=${encodeURIComponent(selectedRoleFilter)}`}
                className="btn-gold px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 w-full sm:w-auto whitespace-nowrap"
              >
                Search Vacancies <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link href="/auth/register?role=talent" className="btn-gold px-8 py-3.5 rounded-xl text-sm font-bold shadow-xl flex items-center gap-2">
              <UserIcon className="w-4 h-4" /> Join as Talent
            </Link>
            <Link href="/admin/projects/create" className="btn-crimson px-8 py-3.5 rounded-xl text-sm font-bold shadow-xl flex items-center gap-2">
              <Briefcase className="w-4 h-4" /> Post a Casting Call
            </Link>
          </div>

          {/* Metrics Ticker */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 text-center">
            <div className="glass-card p-4 rounded-2xl border-amber-500/20">
              <div className="text-3xl font-black text-white font-mono">500+</div>
              <div className="text-xs text-amber-400 font-medium uppercase tracking-wider mt-1">Active Projects</div>
            </div>
            <div className="glass-card p-4 rounded-2xl border-amber-500/20">
              <div className="text-3xl font-black text-white font-mono">12,500+</div>
              <div className="text-xs text-amber-400 font-medium uppercase tracking-wider mt-1">Verified Talents</div>
            </div>
            <div className="glass-card p-4 rounded-2xl border-amber-500/20">
              <div className="text-3xl font-black text-white font-mono">8,900+</div>
              <div className="text-xs text-amber-400 font-medium uppercase tracking-wider mt-1">Applications Processed</div>
            </div>
            <div className="glass-card p-4 rounded-2xl border-amber-500/20">
              <div className="text-3xl font-black text-white font-mono">98.4%</div>
              <div className="text-xs text-amber-400 font-medium uppercase tracking-wider mt-1">Recruiter Satisfaction</div>
            </div>
          </div>

        </div>
      </section>

      {/* Featured Projects Banner Carousel Section */}
      <section className="py-16 bg-[#09090E] border-y border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37] mb-1">
                Spotlight Productions
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                Featured <span className="text-gold-gradient">Casting Calls</span>
              </h2>
            </div>
            <Link href="/projects" className="text-sm font-semibold text-[#D4AF37] hover:underline flex items-center gap-1">
              View All Projects <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map(project => (
              <div key={project.id} className="glass-card rounded-2xl overflow-hidden border-white/10 hover:border-[#D4AF37]/50 transition-all duration-300 group flex flex-col justify-between">
                <div className="relative h-56 overflow-hidden">
                  <img 
                    src={project.posterUrl} 
                    alt={project.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-transparent to-transparent"></div>
                  
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#E50914] text-white text-[11px] font-bold uppercase tracking-wider shadow-md">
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
                    <p className="text-xs text-gray-300 line-clamp-2 mt-1 leading-relaxed">
                      {project.synopsis}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase text-gray-400 font-semibold block">Budget Pool</span>
                      <span className="text-xs font-bold text-amber-300 font-mono">{project.budgetRange}</span>
                    </div>

                    <Link 
                      href={`/projects/${project.id}`} 
                      className="px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-[#D4AF37] text-[#D4AF37] hover:text-black text-xs font-bold transition-all flex items-center gap-1"
                    >
                      View Roles <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Live Open Vacancies Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#E50914]">
            Immediate Openings
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Urgent <span className="text-crimson-gradient">Role Vacancies</span>
          </h2>
          <p className="text-sm text-gray-400 mt-2">
            One-click application with cover note and reel highlight.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {openVacancies.map(vac => (
            <div key={vac.id} className="glass-card-crimson p-6 rounded-2xl border-red-500/20 hover:border-red-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] font-bold uppercase font-mono">
                      {vac.roleName}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1">
                      {vac.project?.title || 'Feature Film Project'}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-amber-400 font-mono bg-black/40 px-3 py-1 rounded-lg border border-amber-500/20">
                    {vac.budget}
                  </span>
                </div>

                <p className="text-xs text-gray-300 mb-4 bg-black/30 p-3 rounded-xl border border-white/5">
                  <span className="font-semibold text-amber-300">Audition Note:</span> {vac.auditionDetails}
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
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#D4AF37]" /> {vac.location}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-red-400" /> Deadline: {vac.deadline}</span>
                </div>

                <Link 
                  href={`/projects/${vac.projectId}`} 
                  className="btn-gold px-4 py-2 rounded-xl text-xs font-bold shadow-md"
                >
                  Apply Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Talent Roster */}
      <section className="py-20 bg-[#09090E] border-t border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
                Top Rated Roster
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
                Featured <span className="text-gold-gradient">Industry Professionals</span>
              </h2>
            </div>
            <Link href="/talents" className="text-sm font-semibold text-[#D4AF37] hover:underline flex items-center gap-1">
              Explore All Talents <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredTalents.map(item => (
              <div key={item.profile.id} className="glass-card rounded-2xl p-5 border-white/10 hover:border-[#D4AF37]/50 transition-all text-center flex flex-col justify-between">
                <div>
                  <div className="relative w-24 h-24 mx-auto mb-4">
                    <img 
                      src={item.user.avatar} 
                      alt={item.user.name} 
                      className="w-full h-full rounded-full object-cover border-2 border-[#D4AF37] shadow-xl" 
                    />
                    {item.profile.verificationStatus === 'featured' && (
                      <span className="absolute bottom-0 right-0 p-1 bg-[#D4AF37] text-black rounded-full shadow-lg">
                        <ShieldCheck className="w-4 h-4" />
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-white flex items-center justify-center gap-1">
                    {item.user.name}
                  </h3>

                  <p className="text-xs text-amber-300 font-medium mt-0.5">
                    {item.profile.roles.join(' • ')}
                  </p>

                  <div className="text-[11px] text-gray-400 mt-2 flex items-center justify-center gap-1">
                    <MapPin className="w-3 h-3 text-[#D4AF37]" /> {item.profile.location}
                  </div>

                  <p className="text-xs text-gray-300 mt-3 line-clamp-2 italic font-serif">
                    "{item.profile.bio}"
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/10">
                  <Link 
                    href={`/talents/${item.user.id}`}
                    className="w-full btn-gold py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                  >
                    View Portfolio & Reels
                  </Link>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* AI Talent Matcher Feature Promo Banner */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card-gold p-8 sm:p-12 rounded-3xl relative overflow-hidden border-[#D4AF37]/40 shadow-2xl">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#D4AF37]/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold uppercase font-mono">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" /> AI Portfolio Engine
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                Get AI Match Scores & Role Recommendations
              </h2>
              <p className="text-sm text-gray-300 leading-relaxed">
                Our smart AI algorithm analyzes your uploaded video reels, dialogue monologues, skill tags, and experience level to calculate instant audition match percentages for every active casting call.
              </p>
              <div className="pt-2 flex items-center gap-4">
                <Link href="/dashboard" className="btn-gold px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2">
                  Try AI Portfolio Score <Zap className="w-4 h-4 text-black" />
                </Link>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border-white/10 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-amber-400 font-bold">Role: Lead Action Protagonist</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">98% Match</span>
              </div>
              <p className="text-gray-300">✓ Monologue dramatic range matched</p>
              <p className="text-gray-300">✓ Anamorphic stunt showreel verified</p>
              <p className="text-gray-300">✓ Hindi & English fluency confirmed</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
