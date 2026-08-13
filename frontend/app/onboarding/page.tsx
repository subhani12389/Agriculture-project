'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Film, User as UserIcon, Check, Plus, Trash2, ArrowRight, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { api, Profile } from '@/lib/cinePrimeApi';

export default function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const availableRoles = [
    'Actor', 'Actress', 'Director', 'Assistant Director', 'Screenwriter', 
    'Cinematographer', 'Editor', 'Music Director', 'Singer', 'Dancer', 
    'VFX Artist', 'Makeup Artist', 'Costume Designer', 'Production Manager', 
    'Photographer', 'Other'
  ];

  const [selectedRoles, setSelectedRoles] = useState<string[]>(['Actor']);
  const [bio, setBio] = useState('Method actor and indie performer passionate about dramatic cinema.');
  const [experienceLevel, setExperienceLevel] = useState('3-5 Years');
  const [location, setLocation] = useState('Mumbai, Maharashtra');
  const [languages, setLanguages] = useState(['English', 'Hindi']);
  const [newLanguage, setNewLanguage] = useState('');
  const [skillTags, setSkillTags] = useState(['Method Acting', 'Action Choreography', 'Monologue Delivery']);
  const [newSkill, setNewSkill] = useState('');
  const [socialLinks, setSocialLinks] = useState({ imdb: '', instagram: '', youtube: '', linkedin: '' });
  const [contactPhone, setContactPhone] = useState('+91 98765 43210');
  const [contactEmail, setContactEmail] = useState('');
  const [isPhonePrivate, setIsPhonePrivate] = useState(true);
  const [isEmailPrivate, setIsEmailPrivate] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const res = await api.getProfileMe();
    if (res.success && res.profile) {
      const p: Profile = res.profile;
      if (p.roles && p.roles.length > 0) setSelectedRoles(p.roles);
      if (p.bio) setBio(p.bio);
      if (p.experienceLevel) setExperienceLevel(p.experienceLevel);
      if (p.location) setLocation(p.location);
      if (p.languages) setLanguages(p.languages);
      if (p.skills) setSkillTags(p.skills);
      if (p.socialLinks) setSocialLinks({ ...socialLinks, ...p.socialLinks });
      if (p.contactPhone) setContactPhone(p.contactPhone);
      if (p.contactEmail) setContactEmail(p.contactEmail);
      setIsPhonePrivate(p.isPhonePrivate ?? true);
      setIsEmailPrivate(p.isEmailPrivate ?? false);
    }
  };

  const toggleRole = (r: string) => {
    if (selectedRoles.includes(r)) {
      if (selectedRoles.length > 1) setSelectedRoles(selectedRoles.filter(item => item !== r));
    } else {
      setSelectedRoles([...selectedRoles, r]);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !skillTags.includes(newSkill.trim())) {
      setSkillTags([...skillTags, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkillTags(skillTags.filter(s => s !== skill));
  };

  const handleAddLanguage = () => {
    if (newLanguage.trim() && !languages.includes(newLanguage.trim())) {
      setLanguages([...languages, newLanguage.trim()]);
      setNewLanguage('');
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await api.updateProfile({
        roles: selectedRoles,
        bio,
        experienceLevel,
        location,
        languages,
        skills: skillTags,
        socialLinks,
        contactPhone,
        contactEmail,
        isPhonePrivate,
        isEmailPrivate
      });

      if (res.success) {
        setSuccessMsg('Profile setup successfully completed!');
        setTimeout(() => router.push('/dashboard'), 1000);
      } else {
        setError(res.error || 'Failed to save profile');
      }
    } catch (err: any) {
      setError(err.message || 'Save failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] py-12 px-4 max-w-3xl mx-auto">
      
      {/* Wizard Progress Bar */}
      <div className="mb-8 space-y-2">
        <div className="flex justify-between items-center text-xs font-mono text-gray-400">
          <span className="text-[#D4AF37] font-bold">Step {step} of 3</span>
          <span>{step === 1 ? 'Role & Bio' : step === 2 ? 'Skills & Experience' : 'Social & Contact Privacy'}</span>
        </div>
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[#D4AF37] to-[#E50914] transition-all duration-500" 
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="glass-card-gold p-8 rounded-3xl border-[#D4AF37]/40 shadow-2xl space-y-6">
        
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Step 1: Select Professional Roles & Bio */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Film className="w-6 h-6 text-[#D4AF37]" /> Select Your Professional Roles
              </h2>
              <p className="text-xs text-gray-400 mt-1">Choose one or more roles that define your film industry expertise.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {availableRoles.map(roleItem => {
                const isSelected = selectedRoles.includes(roleItem);
                return (
                  <button 
                    key={roleItem}
                    type="button"
                    onClick={() => toggleRole(roleItem)}
                    className={`p-3 rounded-xl border text-xs text-left flex items-center justify-between transition-all ${isSelected ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-bold shadow-md' : 'bg-[#0A0A0E] text-gray-300 border-white/10 hover:border-[#D4AF37]/40'}`}
                  >
                    <span>{roleItem}</span>
                    {isSelected && <Check className="w-4 h-4 text-black" />}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Professional Bio / About</label>
              <textarea 
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Highlight your training, notable projects, directors worked with, or cinematic vision..."
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-3 text-xs text-white focus:outline-none"
              />
            </div>

            <button 
              onClick={() => setStep(2)}
              className="w-full btn-gold py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
            >
              Continue to Skills & Experience <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Skills, Experience, Location, Languages */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-[#D4AF37]" /> Skills & Industry Experience
              </h2>
              <p className="text-xs text-gray-400 mt-1">Specify your skill tags, location, and languages spoken.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Years of Experience</label>
                <select 
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Fresher">Fresher / Debutant</option>
                  <option value="1-3 Years">1-3 Years</option>
                  <option value="3-5 Years">3-5 Years</option>
                  <option value="5-10 Years">5-10 Years</option>
                  <option value="10+ Years / Veteran">10+ Years / Veteran</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Base Location</label>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Mumbai, MH or Hyderabad, TS"
                  className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Skill Tags */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Key Skill Tags</label>
              <div className="flex gap-2 mb-2">
                <input 
                  type="text" 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add skill (e.g. ARRI Alexa, Stunt Work, Method Acting)"
                  className="flex-1 bg-[#0A0A0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
                <button 
                  type="button" 
                  onClick={handleAddSkill}
                  className="btn-gold px-4 py-2 rounded-xl text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skillTags.map(sk => (
                  <span key={sk} className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-1.5">
                    {sk}
                    <button onClick={() => handleRemoveSkill(sk)} className="hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            </div>

            {/* Languages */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Languages Spoken</label>
              <div className="flex gap-2 mb-2">
                <input 
                  type="text" 
                  value={newLanguage}
                  onChange={(e) => setNewLanguage(e.target.value)}
                  placeholder="Add language (e.g. Tamil, English, Punjabi)"
                  className="flex-1 bg-[#0A0A0E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
                <button 
                  type="button" 
                  onClick={handleAddLanguage}
                  className="btn-gold px-4 py-2 rounded-xl text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {languages.map(lang => (
                  <span key={lang} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs">
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setStep(1)}
                className="w-1/3 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl text-xs text-gray-300 font-semibold"
              >
                Back
              </button>
              <button 
                onClick={() => setStep(3)}
                className="w-2/3 btn-gold py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
              >
                Next: Social & Contact Settings <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Social Media & Contact Privacy */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-[#D4AF37]" /> Social Links & Contact Privacy
              </h2>
              <p className="text-xs text-gray-400 mt-1">Connect your IMDb, Instagram, and control contact visibility.</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">IMDb Profile URL</label>
                <input 
                  type="text" 
                  value={socialLinks.imdb}
                  onChange={(e) => setSocialLinks({ ...socialLinks, imdb: e.target.value })}
                  placeholder="https://imdb.com/name/nm1234567"
                  className="w-full bg-[#0A0A0E] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Instagram Handle URL</label>
                <input 
                  type="text" 
                  value={socialLinks.instagram}
                  onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
                  placeholder="https://instagram.com/yourhandle"
                  className="w-full bg-[#0A0A0E] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">YouTube Reel Link</label>
                <input 
                  type="text" 
                  value={socialLinks.youtube}
                  onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                  placeholder="https://youtube.com/@yourchannel"
                  className="w-full bg-[#0A0A0E] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 bg-[#0A0A0E] rounded-2xl border border-white/10 space-y-3">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">Contact Privacy Settings</h4>
              
              <div className="flex items-center justify-between text-xs text-gray-300">
                <span>Hide phone number from public profiles</span>
                <input 
                  type="checkbox"
                  checked={isPhonePrivate}
                  onChange={(e) => setIsPhonePrivate(e.target.checked)}
                  className="w-4 h-4 accent-[#D4AF37]"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-gray-300">
                <span>Hide email address from public search</span>
                <input 
                  type="checkbox"
                  checked={isEmailPrivate}
                  onChange={(e) => setIsEmailPrivate(e.target.checked)}
                  className="w-4 h-4 accent-[#D4AF37]"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setStep(2)}
                className="w-1/3 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl text-xs text-gray-300 font-semibold"
              >
                Back
              </button>
              <button 
                onClick={handleSaveProfile}
                disabled={loading}
                className="w-2/3 btn-gold py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
              >
                {loading ? 'Saving Profile...' : 'Complete Profile Setup'} <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
