'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Film, AlertTriangle, CheckCircle, Trash2, Award } from 'lucide-react';
import { api } from '@/lib/cinePrimeApi';

export default function SuperAdminPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const statRes = await api.getAdminAnalytics();
    if (statRes.success && statRes.analytics) {
      setAnalytics(statRes.analytics);
    }

    const userRes = await api.getAdminUsers();
    if (userRes.success && userRes.users) {
      setUsers(userRes.users);
    }
  };

  const handleToggleVerify = async (id: string, currentVal: boolean) => {
    const res = await api.toggleUserVerification(id, !currentVal, !currentVal ? 'verified' : 'unverified');
    if (res.success) {
      loadData();
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      <div className="border-b border-white/10 pb-6">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-red-500">
          Super Admin Console
        </span>
        <h1 className="text-3xl font-black text-white mt-1">
          CinePrime Platform <span className="text-gold-gradient">Oversight & Verification</span>
        </h1>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border-white/10">
          <div className="text-xs text-gray-400">Total Registered Users</div>
          <div className="text-3xl font-black text-white font-mono mt-1">{analytics?.totalUsers || 7}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-white/10">
          <div className="text-xs text-gray-400">Talent Profiles</div>
          <div className="text-3xl font-black text-amber-400 font-mono mt-1">{analytics?.totalTalents || 4}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-white/10">
          <div className="text-xs text-gray-400">Recruiter Admins</div>
          <div className="text-3xl font-black text-red-400 font-mono mt-1">{analytics?.totalAdmins || 2}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border-white/10">
          <div className="text-xs text-gray-400">Applications Handled</div>
          <div className="text-3xl font-black text-emerald-400 font-mono mt-1">{analytics?.totalApplications || 4}</div>
        </div>
      </div>

      {/* User Verification Management */}
      <div className="glass-card p-6 rounded-2xl border-white/10 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#D4AF37]" /> User Verification Badges & Moderation
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-white/5 text-gray-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Verification Badge</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white flex items-center gap-2">
                    <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                    <span>{u.name}</span>
                  </td>
                  <td className="p-3 text-gray-400">{u.email}</td>
                  <td className="p-3 font-mono capitalize text-[10px]">{u.role}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.isVerified ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-gray-500/20 text-gray-400'}`}>
                      {u.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button 
                      onClick={() => handleToggleVerify(u.id, u.isVerified)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${u.isVerified ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30' : 'btn-gold'}`}
                    >
                      {u.isVerified ? 'Revoke Badge' : 'Verify Account'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
