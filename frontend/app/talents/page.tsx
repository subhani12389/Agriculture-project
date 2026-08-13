'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { User as UserIcon, Search, MapPin, ShieldCheck, Star, Film, ChevronRight } from 'lucide-react';
import { api } from '@/lib/cinePrimeApi';

export default function TalentsPage() {
  const [talents, setTalents] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTalents();
  }, [query, selectedRole, selectedLocation, selectedExperience, featuredOnly]);

  const fetchTalents = async () => {
    setLoading(true);
    const res = await api.searchTalents({
      query,
      role: selectedRole,
      location: selectedLocation,
      experience: selectedExperience,
      featured: featuredOnly ? 'true' : ''
    });

    if (res.success && res.talents) {
      setTalents(res.talents);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
          Verified Industry Roster
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-white">
          Discover Film <span className="text-gold-gradient">Talent & Crew</span>
        </h1>
        <p className="text-sm text-gray-300">
          Connect with actors, directors, cinematographers, VFX compositors, editors, and screenwriters.
        </p>
      </div>

      {/* Filter & Search Controls */}
      <div className="glass-card-gold p-4 rounded-2xl border-[#D4AF37]/30 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, skills, bio..."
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
              <option value="Actor">Actor / Actress</option>
              <option value="Director">Director</option>
              <option value="Cinematographer">Cinematographer</option>
              <option value="VFX Artist">VFX Artist</option>
              <option value="Editor">Editor</option>
              <option value="Music Director">Music Director</option>
            </select>
          </div>

          <div>
            <select 
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none"
            >
              <option value="">Experience Level</option>
              <option value="1-3 Years">1-3 Years</option>
              <option value="3-5 Years">3-5 Years</option>
              <option value="5-10 Years">5-10 Years</option>
              <option value="10+ Years / Veteran">10+ Years / Veteran</option>
            </select>
          </div>

          <div>
            <input 
              type="text" 
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              placeholder="Location (e.g. Mumbai)"
              className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <button 
            onClick={() => setFeaturedOnly(!featuredOnly)}
            className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${featuredOnly ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'bg-[#0A0A0E] text-amber-300 border-white/10 hover:border-[#D4AF37]'}`}
          >
            <Star className="w-3.5 h-3.5 fill-current" /> Featured Only
          </button>

        </div>
      </div>

      {/* Talent Roster Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {talents.map(item => (
          <div key={item.profile.id} className="glass-card rounded-2xl p-5 border-white/10 hover:border-[#D4AF37]/50 transition-all flex flex-col justify-between group">
            <div>
              <div className="relative w-24 h-24 mx-auto mb-4">
                <img 
                  src={item.user.avatar} 
                  alt={item.user.name} 
                  className="w-full h-full rounded-full object-cover border-2 border-[#D4AF37] shadow-xl group-hover:scale-105 transition-transform" 
                />
                {item.user.isVerified && (
                  <span className="absolute bottom-0 right-0 p-1 bg-[#D4AF37] text-black rounded-full shadow-lg">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-white text-center flex items-center justify-center gap-1">
                {item.user.name}
              </h3>

              <p className="text-xs text-amber-300 text-center font-semibold mt-0.5">
                {item.profile.roles.join(' • ')}
              </p>

              <div className="text-[11px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1">
                <MapPin className="w-3 h-3 text-[#D4AF37]" /> {item.profile.location}
              </div>

              <p className="text-xs text-gray-300 mt-3 line-clamp-3 italic text-center font-serif">
                "{item.profile.bio}"
              </p>

              <div className="flex flex-wrap gap-1 justify-center mt-3">
                {item.profile.skills.slice(0, 3).map((sk: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-gray-300 border border-white/10">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-white/10">
              <Link 
                href={`/talents/${item.user.id}`}
                className="w-full btn-gold py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
              >
                View Reel & Profile <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
