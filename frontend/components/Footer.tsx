import React from 'react';
import Link from 'next/link';
import { Film, Sparkles, Award, Shield, Clapperboard, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#050508] border-t border-[#D4AF37]/20 pt-16 pb-12 text-gray-400 text-sm relative overflow-hidden">
      {/* Glow Backdrop */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-[#D4AF37]/10 blur-3xl rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#E50914] p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-[#0A0A0E] rounded-[10px] flex items-center justify-center">
                  <Film className="w-5 h-5 text-[#D4AF37]" />
                </div>
              </div>
              <span className="text-xl font-black text-white font-mono tracking-wider">
                CINE<span className="text-gold-gradient">PRIME</span>
              </span>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              The premier talent showcase & casting recruitment portal connecting actors, directors, cinematographers, VFX artists, and film professionals with top-tier film studios and production teams.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
                <Award className="w-3.5 h-3.5 text-[#D4AF37]" /> Verified Industry Network
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-300 text-[11px] font-semibold">
                <Clapperboard className="w-3.5 h-3.5 text-[#E50914]" /> 500+ Casting Calls
              </span>
            </div>
          </div>

          {/* For Talent */}
          <div>
            <h4 className="text-white text-xs uppercase tracking-widest font-bold font-mono mb-4 border-l-2 border-[#D4AF37] pl-2">
              For Talent
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/talents" className="hover:text-[#D4AF37] transition-colors">Browse Talent Roster</Link></li>
              <li><Link href="/projects" className="hover:text-[#D4AF37] transition-colors">Active Casting Calls</Link></li>
              <li><Link href="/onboarding" className="hover:text-[#D4AF37] transition-colors">Build Industry Profile</Link></li>
              <li><Link href="/portfolio" className="hover:text-[#D4AF37] transition-colors">Showcase Video Reels</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#D4AF37] transition-colors">AI Role Matcher</Link></li>
            </ul>
          </div>

          {/* For Recruiters */}
          <div>
            <h4 className="text-white text-xs uppercase tracking-widest font-bold font-mono mb-4 border-l-2 border-[#E50914] pl-2">
              For Recruiters
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/admin/projects/create" className="hover:text-amber-300 transition-colors">Post Project Vacancy</Link></li>
              <li><Link href="/admin/applicants" className="hover:text-amber-300 transition-colors">Applicant Review Pipeline</Link></li>
              <li><Link href="/messages" className="hover:text-amber-300 transition-colors">Direct Recruiter Chat</Link></li>
              <li><Link href="/super-admin" className="hover:text-amber-300 transition-colors">Super Admin Portal</Link></li>
            </ul>
          </div>

          {/* Roles Categories */}
          <div>
            <h4 className="text-white text-xs uppercase tracking-widest font-bold font-mono mb-4 border-l-2 border-amber-400 pl-2">
              Categories
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {['Actors', 'Actresses', 'Directors', 'Cinematographers', 'Editors', 'VFX Artists', 'Music Directors', 'Screenwriters', 'Dancers'].map((role, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-gray-300">
                  {role}
                </span>
              ))}
            </div>
          </div>

        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2026 CinePrime Talent & Project Hiring Platform. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:text-gray-300">Privacy Policy</Link>
            <Link href="#" className="hover:text-gray-300">Terms of Service</Link>
            <span className="flex items-center gap-1 text-gray-400">
              Crafted with <Heart className="w-3.5 h-3.5 text-[#E50914] fill-current inline" /> for Cinema
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
