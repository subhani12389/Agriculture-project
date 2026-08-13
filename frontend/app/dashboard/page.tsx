'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Film, 
  Sparkles, 
  Briefcase, 
  User as UserIcon, 
  Layers, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Award, 
  Plus, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  ArrowRight,
  Eye,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { api, User, Profile, Application, Project, Vacancy } from '@/lib/cinePrimeApi';

export default function Dashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [myApplications, setMyApplications] = useState<Application[]>([]);
  const [myProjects, setMyProjects] = useState<Project[]>([]);
  const [allVacancies, setAllVacancies] = useState<Vacancy[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    const meRes = await api.getMe();
    
    if (meRes.success && meRes.user) {
      setCurrentUser(meRes.user);
      setProfile(meRes.profile || null);
    } else {
      // Fallback local user
      const stored = localStorage.getItem('cineprime_user');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setCurrentUser(parsed);
        } catch (e) {}
      }
    }

    const appRes = await api.getMyApplications();
    if (appRes.success && appRes.applications) {
      setMyApplications(appRes.applications);
    }

    const projRes = await api.getProjects();
    if (projRes.success && projRes.projects) {
      setMyProjects(projRes.projects);
    }

    const vacRes = await api.getVacancies();
    if (vacRes.success && vacRes.vacancies) {
      setAllVacancies(vacRes.vacancies);
    }

    const statsRes = await api.getAdminAnalytics();
    if (statsRes.success && statsRes.analytics) {
      setAnalytics(statsRes.analytics);
    }

    const userRes = await api.getAdminUsers();
    if (userRes.success && userRes.users) {
      setAdminUsers(userRes.users);
    }

    setLoading(false);
  };

  const activeRole = currentUser?.role || 'talent';

  const pendingApps = myApplications.filter(a => a.status === 'pending').length;
  const shortlistedApps = myApplications.filter(a => a.status === 'shortlisted').length;
  const selectedApps = myApplications.filter(a => a.status === 'selected').length;
  const rejectedApps = myApplications.filter(a => a.status === 'rejected').length;

  const toggleVerification = async (userId: string, currentVerified: boolean) => {
    const res = await api.toggleUserVerification(userId, !currentVerified, !currentVerified ? 'verified' : 'unverified');
    if (res.success) {
      loadDashboardData();
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      
      {/* Dashboard Top Header */}
      <div className="glass-card-gold p-8 rounded-3xl border-[#D4AF37]/40 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-center gap-5 relative z-10">
          <img 
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} 
            alt={currentUser?.name} 
            className="w-20 h-20 rounded-2xl object-cover border-2 border-[#D4AF37] shadow-xl"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-white font-mono">
                Welcome back, <span className="text-gold-gradient">{currentUser?.name || 'Talent Professional'}</span>
              </h1>
              {profile?.verificationStatus === 'featured' && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37] text-black text-[10px] font-extrabold uppercase">
                  Featured Star
                </span>
              )}
            </div>
            <p className="text-xs text-gray-300 flex items-center gap-2">
              <span className="capitalize px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold text-[11px]">
                {activeRole.replace('_', ' ')} Control Center
              </span>
              <span>•</span>
              <span className="text-gray-400">{profile?.location || 'Mumbai, Maharashtra'}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          {activeRole === 'talent' && (
            <>
              <Link href="/portfolio" className="btn-gold px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                <Film className="w-4 h-4" /> Manage Portfolio Reels
              </Link>
              <Link href="/onboarding" className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-4 py-2.5 rounded-xl text-xs font-bold">
                Edit Bio & Roles
              </Link>
            </>
          )}

          {activeRole === 'project_admin' && (
            <>
              <Link href="/admin/projects/create" className="btn-crimson px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                <Plus className="w-4 h-4" /> Create New Project
              </Link>
              <Link href="/admin/applicants" className="btn-gold px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
                <Layers className="w-4 h-4" /> Review Applicants
              </Link>
            </>
          )}

          {activeRole === 'super_admin' && (
            <span className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 font-mono text-xs font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> System Administrator Active
            </span>
          )}
        </div>
      </div>

      {/* -------------------- 1. TALENT DASHBOARD VIEW -------------------- */}
      {activeRole === 'talent' && (
        <div className="space-y-8">
          
          {/* Applications Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border-white/10">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span>Pending Review</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-black text-white font-mono">{pendingApps}</div>
              <div className="text-[11px] text-gray-400 mt-1">Applications awaiting response</div>
            </div>

            <div className="glass-card p-5 rounded-2xl border-amber-500/30 bg-amber-500/5">
              <div className="flex items-center justify-between text-xs text-amber-300 mb-2 font-bold">
                <span>Shortlisted</span>
                <Award className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div className="text-3xl font-black text-[#D4AF37] font-mono">{shortlistedApps}</div>
              <div className="text-[11px] text-amber-300/80 mt-1">Recruiters showed interest!</div>
            </div>

            <div className="glass-card p-5 rounded-2xl border-emerald-500/30 bg-emerald-500/5">
              <div className="flex items-center justify-between text-xs text-emerald-300 mb-2 font-bold">
                <span>Selected / Casted</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-black text-emerald-400 font-mono">{selectedApps}</div>
              <div className="text-[11px] text-emerald-300/80 mt-1">Official role offers</div>
            </div>

            <div className="glass-card p-5 rounded-2xl border-white/10">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                <span>Passed / Archived</span>
                <XCircle className="w-4 h-4 text-gray-500" />
              </div>
              <div className="text-3xl font-black text-gray-400 font-mono">{rejectedApps}</div>
              <div className="text-[11px] text-gray-400 mt-1">Applications closed</div>
            </div>
          </div>

          {/* AI Match & Recommended Vacancies */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div className="lg:col-span-2 glass-card p-6 rounded-2xl border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#D4AF37]" /> Recommended Casting Calls for Your Profile
                </h3>
                <Link href="/projects" className="text-xs text-[#D4AF37] hover:underline font-semibold">View All</Link>
              </div>

              <div className="space-y-3">
                {allVacancies.slice(0, 3).map(vac => (
                  <div key={vac.id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[#D4AF37]/40 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase font-mono">{vac.roleName}</span>
                        <h4 className="text-sm font-bold text-white">{vac.project?.title || 'Feature Film'}</h4>
                      </div>
                      <p className="text-xs text-gray-300 mt-1 line-clamp-1">{vac.auditionDetails}</p>
                    </div>
                    <Link href={`/projects/${vac.projectId}`} className="btn-gold px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap">
                      Apply
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Profile Health Gauge */}
            <div className="glass-card-gold p-6 rounded-2xl border-[#D4AF37]/30 space-y-4 text-center">
              <div className="w-16 h-16 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] mx-auto flex items-center justify-center">
                <Zap className="w-8 h-8 text-[#D4AF37]" />
              </div>
              <h3 className="text-lg font-bold text-white">AI Profile Power</h3>
              <div className="text-4xl font-black text-gold-gradient font-mono">92%</div>
              <p className="text-xs text-gray-300 leading-relaxed">
                Your portfolio, IMDb link, and video reel make your profile 3.5x more visible to top film casting directors.
              </p>
              <Link href="/portfolio" className="block w-full py-2 rounded-xl bg-amber-500/10 text-amber-300 text-xs font-bold hover:bg-[#D4AF37] hover:text-black transition-colors">
                Add More Work Reels
              </Link>
            </div>

          </div>

        </div>
      )}

      {/* -------------------- 2. RECRUITER ADMIN DASHBOARD VIEW -------------------- */}
      {activeRole === 'project_admin' && (
        <div className="space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border-white/10">
              <div className="text-xs text-gray-400 uppercase font-semibold">Active Projects</div>
              <div className="text-3xl font-black text-white font-mono mt-2">{myProjects.length}</div>
              <Link href="/admin/projects/create" className="text-xs text-[#D4AF37] font-semibold hover:underline block mt-2">
                + Create New Project
              </Link>
            </div>

            <div className="glass-card p-6 rounded-2xl border-white/10">
              <div className="text-xs text-gray-400 uppercase font-semibold">Total Vacancies Posted</div>
              <div className="text-3xl font-black text-amber-400 font-mono mt-2">{allVacancies.length}</div>
              <Link href="/admin/applicants" className="text-xs text-amber-400 font-semibold hover:underline block mt-2">
                Manage Vacancies
              </Link>
            </div>

            <div className="glass-card p-6 rounded-2xl border-white/10">
              <div className="text-xs text-gray-400 uppercase font-semibold">Applicants Received</div>
              <div className="text-3xl font-black text-emerald-400 font-mono mt-2">
                {analytics?.totalApplications || 4}
              </div>
              <Link href="/admin/applicants" className="text-xs text-emerald-400 font-semibold hover:underline block mt-2">
                Review Applicant Pipeline →
              </Link>
            </div>
          </div>

          {/* Recruiter Projects Table */}
          <div className="glass-card p-6 rounded-2xl border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-[#D4AF37]" /> Your Managed Film Projects
              </h3>
              <Link href="/admin/projects/create" className="btn-crimson px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Post Casting
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-300">
                <thead className="bg-white/5 text-gray-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Project</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Budget</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {myProjects.map(proj => (
                    <tr key={proj.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold text-white flex items-center gap-3">
                        <img src={proj.posterUrl} alt={proj.title} className="w-9 h-12 rounded object-cover" />
                        <span>{proj.title}</span>
                      </td>
                      <td className="p-3 uppercase font-mono text-[10px]">{proj.projectType}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          {proj.status}
                        </span>
                      </td>
                      <td className="p-3">{proj.location}</td>
                      <td className="p-3 font-mono font-bold text-amber-300">{proj.budgetRange}</td>
                      <td className="p-3 text-right space-x-2">
                        <Link href={`/projects/${proj.id}`} className="px-3 py-1 bg-white/10 rounded-lg hover:bg-white/20 text-white font-semibold">
                          View
                        </Link>
                        <Link href="/admin/applicants" className="px-3 py-1 bg-[#D4AF37] rounded-lg text-black font-bold">
                          Applicants
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* -------------------- 3. SUPER ADMIN DASHBOARD VIEW -------------------- */}
      {activeRole === 'super_admin' && (
        <div className="space-y-8">
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border-white/10">
              <div className="text-xs text-gray-400">Total Users</div>
              <div className="text-3xl font-black text-white font-mono mt-1">{analytics?.totalUsers || 7}</div>
            </div>

            <div className="glass-card p-5 rounded-2xl border-white/10">
              <div className="text-xs text-gray-400">Talent Accounts</div>
              <div className="text-3xl font-black text-amber-400 font-mono mt-1">{analytics?.totalTalents || 4}</div>
            </div>

            <div className="glass-card p-5 rounded-2xl border-white/10">
              <div className="text-xs text-gray-400">Recruiter Admins</div>
              <div className="text-3xl font-black text-red-400 font-mono mt-1">{analytics?.totalAdmins || 2}</div>
            </div>

            <div className="glass-card p-5 rounded-2xl border-white/10">
              <div className="text-xs text-gray-400">Platform Projects</div>
              <div className="text-3xl font-black text-emerald-400 font-mono mt-1">{analytics?.totalProjects || 3}</div>
            </div>
          </div>

          {/* User Verification Management Table */}
          <div className="glass-card p-6 rounded-2xl border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-red-400" /> Platform User Oversight & Verification Badges
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-300">
                <thead className="bg-white/5 text-gray-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">User</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Verification Badge</th>
                    <th className="p-3 text-right">Toggle Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {adminUsers.map(user => (
                    <tr key={user.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold text-white flex items-center gap-2">
                        <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                        <span>{user.name}</span>
                      </td>
                      <td className="p-3 text-gray-400">{user.email}</td>
                      <td className="p-3 capitalize font-mono text-[10px]">{user.role}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${user.isVerified ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-gray-500/20 text-gray-400'}`}>
                          {user.isVerified ? 'VERIFIED TALENT' : 'UNVERIFIED'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button 
                          onClick={() => toggleVerification(user.id, user.isVerified)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${user.isVerified ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30' : 'btn-gold'}`}
                        >
                          {user.isVerified ? 'Revoke Badge' : 'Verify Account'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
