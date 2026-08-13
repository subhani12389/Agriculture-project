'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  User as UserIcon, 
  Film, 
  MapPin, 
  ShieldCheck, 
  MessageSquare, 
  Share2, 
  QrCode, 
  ExternalLink, 
  Play, 
  X, 
  Send, 
  CheckCircle2,
  Award,
  Globe
} from 'lucide-react';
import { api, User, Profile, PortfolioItem } from '@/lib/cinePrimeApi';

export default function PublicTalentProfile() {
  const params = useParams();
  const userId = params.id as string;

  const [talentUser, setTalentUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>([]);
  const [activeMedia, setActiveMedia] = useState<PortfolioItem | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [msgSent, setMsgSent] = useState(false);
  const [submittingMsg, setSubmittingMsg] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    const res = await api.getPublicProfile(userId);
    if (res.success) {
      setTalentUser(res.user);
      setProfile(res.profile);
      setPortfolios(res.portfolios || []);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!talentUser || !msgText) return;
    setSubmittingMsg(true);

    const res = await api.sendMessage({
      recipientId: talentUser.id,
      text: msgText
    });

    if (res.success) {
      setMsgSent(true);
      setTimeout(() => {
        setShowMsgModal(false);
        setMsgSent(false);
        setMsgText('');
      }, 1200);
    }
    setSubmittingMsg(false);
  };

  if (!talentUser || !profile) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-gray-400 text-sm">
        Loading talent showcase profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      
      {/* Profile Header Hero Card */}
      <div className="glass-card-gold p-8 rounded-3xl border-[#D4AF37]/40 shadow-2xl relative overflow-hidden space-y-6">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 text-center md:text-left">
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <img 
                src={talentUser.avatar} 
                alt={talentUser.name} 
                className="w-32 h-32 rounded-3xl object-cover border-2 border-[#D4AF37] shadow-2xl" 
              />
              {talentUser.isVerified && (
                <span className="absolute -bottom-2 -right-2 p-1.5 bg-[#D4AF37] text-black rounded-full shadow-lg">
                  <ShieldCheck className="w-5 h-5" />
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <h1 className="text-3xl font-black text-white">{talentUser.name}</h1>
                {profile.verificationStatus === 'featured' && (
                  <span className="px-3 py-0.5 rounded-full bg-[#D4AF37] text-black text-xs font-extrabold uppercase">
                    Featured Spotlight
                  </span>
                )}
              </div>

              <p className="text-sm font-bold text-amber-300">
                {profile.roles.join(' • ')}
              </p>

              <div className="flex items-center justify-center md:justify-start gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#D4AF37]" /> {profile.location}</span>
                <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> {profile.experienceLevel}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowShareModal(true)}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors"
              title="Share & QR Code"
            >
              <QrCode className="w-5 h-5" />
            </button>
            
            <button 
              onClick={() => setShowMsgModal(true)}
              className="btn-gold px-6 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg"
            >
              <MessageSquare className="w-4 h-4" /> Contact Talent
            </button>
          </div>

        </div>

        {/* Bio & Social Links */}
        <div className="pt-6 border-t border-white/10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase text-[#D4AF37] tracking-wider">Biography & Experience</h3>
            <p className="text-sm text-gray-300 leading-relaxed font-light">{profile.bio}</p>
          </div>

          <div className="space-y-3 bg-[#0A0A0E] p-4 rounded-2xl border border-white/10">
            <h4 className="text-xs font-mono font-bold uppercase text-amber-400 tracking-wider">Industry Links</h4>
            <div className="space-y-2 text-xs">
              {profile.socialLinks?.imdb && (
                <a href={profile.socialLinks.imdb} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2 rounded-xl bg-white/5 hover:bg-white/10 text-amber-300">
                  <span>IMDb Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {profile.socialLinks?.instagram && (
                <a href={profile.socialLinks.instagram} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2 rounded-xl bg-white/5 hover:bg-white/10 text-rose-300">
                  <span>Instagram Showcase</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {profile.socialLinks?.youtube && (
                <a href={profile.socialLinks.youtube} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2 rounded-xl bg-white/5 hover:bg-white/10 text-red-300">
                  <span>YouTube Channel</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Media Portfolio Showcase */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Film className="w-6 h-6 text-[#D4AF37]" /> Portfolio Reels & Gallery ({portfolios.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolios.map(item => (
            <div 
              key={item.id} 
              onClick={() => setActiveMedia(item)}
              className="glass-card rounded-2xl overflow-hidden border-white/10 hover:border-[#D4AF37] transition-all cursor-pointer group space-y-3 p-3"
            >
              <div className="relative h-48 rounded-xl overflow-hidden bg-black">
                <img src={item.thumbnailUrl || item.url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#D4AF37] text-black flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </div>
                </div>
                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded bg-black/70 text-amber-300 text-[10px] font-mono uppercase font-bold border border-amber-500/30">
                  {item.type}
                </span>
              </div>
              
              <div className="px-1">
                <h4 className="text-sm font-bold text-white group-hover:text-[#D4AF37] transition-colors">{item.title}</h4>
                <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Media Lightbox Modal */}
      {activeMedia && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card p-6 rounded-3xl max-w-3xl w-full border-[#D4AF37]/50 shadow-2xl relative space-y-4">
            <button onClick={() => setActiveMedia(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white p-2">
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-lg font-bold text-white">{activeMedia.title}</h3>
            
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10">
              {activeMedia.type === 'video' || activeMedia.url.endsWith('.mp4') ? (
                <video src={activeMedia.url} controls autoPlay className="w-full h-full object-contain"></video>
              ) : (
                <iframe src={activeMedia.url.replace('watch?v=', 'embed/')} title={activeMedia.title} className="w-full h-full" allowFullScreen></iframe>
              )}
            </div>

            <p className="text-xs text-gray-300">{activeMedia.description}</p>
          </div>
        </div>
      )}

      {/* QR Code Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card-gold p-8 rounded-3xl max-w-sm w-full border-[#D4AF37]/50 text-center relative space-y-4">
            <button onClick={() => setShowShareModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-lg font-bold text-white">Share Talent Profile</h3>
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${window.location.href}`} 
              alt="QR Code" 
              className="w-48 h-48 mx-auto rounded-2xl p-2 bg-white border border-[#D4AF37]"
            />
            <p className="text-xs text-gray-300 font-mono">Scan QR code for quick mobile view</p>
          </div>
        </div>
      )}

      {/* Direct Message Modal */}
      {showMsgModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card p-8 rounded-3xl max-w-md w-full border-[#D4AF37]/50 relative space-y-4">
            <button onClick={() => setShowMsgModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white">Message {talentUser.name}</h3>
            
            {msgSent ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs text-center">
                Message sent successfully!
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="space-y-4">
                <textarea 
                  rows={4}
                  required
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Write casting message, audition invite, or inquiry..."
                  className="w-full bg-[#0A0A0E] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none"
                />
                <button 
                  type="submit" 
                  disabled={submittingMsg}
                  className="w-full btn-gold py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                >
                  {submittingMsg ? 'Sending...' : 'Send Message'} <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
