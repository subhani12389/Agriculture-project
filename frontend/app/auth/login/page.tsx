'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Film, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '@/lib/cinePrimeApi';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('aarav@talent.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.login(email, password);
      if (res.success && res.token) {
        api.setToken(res.token);
        localStorage.setItem('cineprime_user', JSON.stringify(res.user));
        router.push('/dashboard');
      } else {
        setError(res.error || 'Login failed. Please check credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#07070a] relative">
      <div className="w-full max-w-md glass-card p-8 rounded-3xl border-[#D4AF37]/30 shadow-2xl space-y-6">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D4AF37] to-[#E50914] p-0.5 mx-auto flex items-center justify-center">
            <div className="w-full h-full bg-[#0A0A0E] rounded-[14px] flex items-center justify-center">
              <Film className="w-6 h-6 text-[#D4AF37]" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-white font-mono">Sign In to <span className="text-gold-gradient">CinePrime</span></h2>
          <p className="text-xs text-gray-400">Access your talent portfolio, casting calls, and recruiter messages</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@cineprime.com"
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-gray-300">Password</label>
              <Link href="/auth/forgot-password" className="text-[11px] text-[#D4AF37] hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0A0A0E] border border-white/10 focus:border-[#D4AF37] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-gold py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Credentials Quick Switcher */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <p className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold text-center">Quick Demo Passwords:</p>
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <button 
              type="button"
              onClick={() => { setEmail('aarav@talent.com'); setPassword('password123'); }}
              className="p-1.5 rounded bg-white/5 border border-white/10 hover:border-[#D4AF37] text-gray-300 text-center"
            >
              Talent User
            </button>
            <button 
              type="button"
              onClick={() => { setEmail('recruiter@dharmafilms.com'); setPassword('password123'); }}
              className="p-1.5 rounded bg-white/5 border border-white/10 hover:border-[#D4AF37] text-amber-300 text-center"
            >
              Recruiter Admin
            </button>
            <button 
              type="button"
              onClick={() => { setEmail('admin@cineprime.com'); setPassword('admin123'); }}
              className="p-1.5 rounded bg-white/5 border border-white/10 hover:border-red-500 text-red-300 text-center"
            >
              Super Admin
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400">
          Don't have an account? <Link href="/auth/register" className="text-[#D4AF37] font-semibold hover:underline">Register Now</Link>
        </p>

      </div>
    </div>
  );
}
