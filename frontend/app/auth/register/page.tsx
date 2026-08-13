'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Film, Mail, Lock, User as UserIcon, Briefcase, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '@/lib/cinePrimeApi';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'talent' | 'project_admin'>('talent');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.register(name, email, password, role);
      if (res.success && res.token) {
        api.setToken(res.token);
        localStorage.setItem('cineprime_user', JSON.stringify(res.user));
        if (role === 'talent') {
          router.push('/onboarding');
        } else {
          router.push('/dashboard');
        }
      } else {
        setError(res.error || 'Registration failed.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#07070a] relative">
      <div className="w-full max-w-lg glass-card p-8 rounded-3xl border-[#D4AF37]/30 shadow-2xl space-y-6">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D4AF37] to-[#E50914] p-0.5 mx-auto flex items-center justify-center">
            <div className="w-full h-full bg-[#0A0A0E] rounded-[14px] flex items-center justify-center">
              <Film className="w-6 h-6 text-[#D4AF37]" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-white font-mono">Create Your <span className="text-gold-gradient">CinePrime</span> Account</h2>
          <p className="text-xs text-gray-400">Join the entertainment industry recruitment network</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Role Selector Card */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-[#0A0A0E] rounded-2xl border border-white/10">
          <button 
            type="button"
            onClick={() => setRole('talent')}
            className={`p-3 rounded-xl flex flex-col items-center gap-1.5 transition-all text-center ${role === 'talent' ? 'bg-[#D4AF37] text-black font-bold shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-xs">Film Talent</span>
            <span className="text-[10px] opacity-80 font-normal">Actors, Crew, VFX, Directors</span>
          </button>

          <button 
            type="button"
            onClick={() => setRole('project_admin')}
            className={`p-3 rounded-xl flex flex-col items-center gap-1.5 transition-all text-center ${role === 'project_admin' ? 'bg-[#E50914] text-white font-bold shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <Briefcase className="w-5 h-5" />
            <span className="text-xs">Project Admin / Recruiter</span>
            <span className="text-[10px] opacity-80 font-normal">Producers, Casting Directors</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Full Name / Organization</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma or Dharma Productions"
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-gold py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? 'Creating Account...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-gray-400">
          Already registered? <Link href="/auth/login" className="text-[#D4AF37] font-semibold hover:underline">Log In</Link>
        </p>

      </div>
    </div>
  );
}
