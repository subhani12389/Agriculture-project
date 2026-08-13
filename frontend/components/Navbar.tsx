'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Film, 
  User as UserIcon, 
  Bell, 
  MessageSquare, 
  Briefcase, 
  Search, 
  LogOut, 
  Sparkles, 
  ShieldCheck, 
  Menu, 
  X,
  Layers,
  ChevronDown
} from 'lucide-react';
import { api, User, NotificationItem } from '../lib/cinePrimeApi';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<'talent' | 'project_admin' | 'super_admin'>('talent');

  useEffect(() => {
    fetchUserData();
  }, [pathname]);

  const fetchUserData = async () => {
    const res = await api.getMe();
    if (res.success && res.user) {
      setCurrentUser(res.user);
      setActiveRole(res.user.role);
      fetchNotifs();
    } else {
      // Check stored user if offline
      const stored = localStorage.getItem('cineprime_user');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setCurrentUser(parsed);
          setActiveRole(parsed.role);
        } catch (e) {}
      }
    }
  };

  const fetchNotifs = async () => {
    const res = await api.getNotifications();
    if (res.success && res.notifications) {
      setNotifications(res.notifications);
    }
  };

  const handleLogout = () => {
    api.clearToken();
    setCurrentUser(null);
    router.push('/auth/login');
  };

  const handleSwitchRole = async (newRole: 'talent' | 'project_admin' | 'super_admin') => {
    if (!currentUser) return;
    const updated = { ...currentUser, role: newRole };
    setCurrentUser(updated);
    setActiveRole(newRole);
    localStorage.setItem('cineprime_user', JSON.stringify(updated));
    // Quick notification toast or refresh
    router.push('/dashboard');
  };

  const unreadNotifCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-50 bg-[#07070a]/90 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#D4AF37] via-[#B8860B] to-[#E50914] p-0.5 flex items-center justify-center shadow-lg shadow-[#D4AF37]/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#0A0A0E] rounded-[10px] flex items-center justify-center">
                <Film className="w-6 h-6 text-[#D4AF37]" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black tracking-wider text-white flex items-center gap-1 font-mono">
                CINE<span className="text-gold-gradient">PRIME</span>
              </span>
              <span className="text-[10px] tracking-widest text-amber-400/80 uppercase font-semibold block -mt-1">
                Talent & Casting Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link 
              href="/projects" 
              className={`transition-colors hover:text-[#D4AF37] flex items-center gap-1.5 ${pathname.startsWith('/projects') ? 'text-[#D4AF37] font-semibold' : 'text-gray-300'}`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Projects & Vacancies</span>
            </Link>

            <Link 
              href="/talents" 
              className={`transition-colors hover:text-[#D4AF37] flex items-center gap-1.5 ${pathname.startsWith('/talents') ? 'text-[#D4AF37] font-semibold' : 'text-gray-300'}`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Talent Directory</span>
            </Link>

            {currentUser && (
              <>
                <Link 
                  href="/applications" 
                  className={`transition-colors hover:text-[#D4AF37] flex items-center gap-1.5 ${pathname === '/applications' ? 'text-[#D4AF37] font-semibold' : 'text-gray-300'}`}
                >
                  <Layers className="w-4 h-4" />
                  <span>Applications</span>
                </Link>

                <Link 
                  href="/messages" 
                  className={`transition-colors hover:text-[#D4AF37] flex items-center gap-1.5 ${pathname === '/messages' ? 'text-[#D4AF37] font-semibold' : 'text-gray-300'}`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Messages</span>
                </Link>
              </>
            )}

            <Link 
              href="/dashboard" 
              className={`transition-colors hover:text-[#D4AF37] flex items-center gap-1.5 ${pathname === '/dashboard' ? 'text-[#D4AF37] font-semibold' : 'text-gray-300'}`}
            >
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <span>Dashboard</span>
            </Link>
          </nav>

          {/* Right Action Icons & Profile */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Quick Demo Role Switcher */}
            {currentUser && (
              <div className="relative group">
                <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1 text-xs text-amber-300 font-medium cursor-pointer">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="capitalize">{activeRole.replace('_', ' ')}</span>
                  <ChevronDown className="w-3 h-3" />
                </div>
                <div className="absolute right-0 mt-2 w-48 bg-[#12121A] border border-[#D4AF37]/30 rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
                  <p className="text-[10px] uppercase text-gray-400 px-2 py-1 font-semibold">Switch Persona Mode</p>
                  <button 
                    onClick={() => handleSwitchRole('talent')}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg flex items-center gap-2 hover:bg-white/5 ${activeRole === 'talent' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}`}
                  >
                    <UserIcon className="w-3.5 h-3.5" /> Talent View
                  </button>
                  <button 
                    onClick={() => handleSwitchRole('project_admin')}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg flex items-center gap-2 hover:bg-white/5 ${activeRole === 'project_admin' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}`}
                  >
                    <Briefcase className="w-3.5 h-3.5" /> Recruiter Admin
                  </button>
                  <button 
                    onClick={() => handleSwitchRole('super_admin')}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg flex items-center gap-2 hover:bg-white/5 ${activeRole === 'super_admin' ? 'text-red-400 font-bold' : 'text-gray-300'}`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Super Admin
                  </button>
                </div>
              </div>
            )}

            {currentUser ? (
              <div className="flex items-center gap-3">
                {/* Notifications Dropdown */}
                <div className="relative">
                  <button 
                    onClick={() => setShowNotifMenu(!showNotifMenu)}
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white hover:border-[#D4AF37]/50 transition-all relative"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E50914] text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                        {unreadNotifCount}
                      </span>
                    )}
                  </button>

                  {showNotifMenu && (
                    <div className="absolute right-0 mt-3 w-80 bg-[#12121A] border border-[#D4AF37]/30 rounded-2xl shadow-2xl p-4 z-50">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                        <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                          <Bell className="w-4 h-4 text-[#D4AF37]" /> Notifications
                        </h4>
                        <button 
                          onClick={() => api.markAllNotificationsRead().then(fetchNotifs)}
                          className="text-[11px] text-[#D4AF37] hover:underline font-medium"
                        >
                          Mark all read
                        </button>
                      </div>

                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-gray-400 text-center py-4">No new notifications</p>
                        ) : (
                          notifications.slice(0, 5).map(n => (
                            <Link 
                              key={n.id} 
                              href={n.link || '/notifications'} 
                              onClick={() => { setShowNotifMenu(false); api.markNotificationRead(n.id); }}
                              className={`block p-2.5 rounded-xl border text-xs transition-colors ${n.isRead ? 'bg-white/5 border-white/5 text-gray-400' : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-white font-medium'}`}
                            >
                              <div className="font-semibold text-amber-300">{n.title}</div>
                              <div className="text-[11px] text-gray-300 mt-0.5 line-clamp-2">{n.message}</div>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Menu Dropdown */}
                <div className="relative">
                  <button 
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 border border-white/10 hover:border-[#D4AF37]/50 rounded-full p-1 transition-all"
                  >
                    <img 
                      src={currentUser.avatar} 
                      alt={currentUser.name} 
                      className="w-9 h-9 rounded-full object-cover border border-[#D4AF37]" 
                    />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-3 w-56 bg-[#12121A] border border-[#D4AF37]/30 rounded-2xl shadow-2xl p-2 z-50">
                      <div className="px-3 py-2 border-b border-white/10 mb-2">
                        <p className="text-sm font-bold text-white">{currentUser.name}</p>
                        <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
                      </div>

                      <Link 
                        href="/onboarding" 
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-[#D4AF37]" /> Edit Profile & Roles
                      </Link>

                      <Link 
                        href="/portfolio" 
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <Film className="w-4 h-4 text-amber-400" /> Manage Portfolio
                      </Link>

                      <Link 
                        href="/dashboard" 
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-[#D4AF37]" /> Control Center
                      </Link>

                      <div className="border-t border-white/10 my-1"></div>

                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-xl transition-colors font-medium text-left"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link 
                  href="/auth/login" 
                  className="px-4 py-2 text-xs font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  Log In
                </Link>
                <Link 
                  href="/auth/register" 
                  className="btn-gold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-lg"
                >
                  Join CinePrime
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0A0A0E] border-b border-[#D4AF37]/20 px-4 py-4 space-y-3">
          <Link href="/projects" className="block text-sm text-gray-300 py-1" onClick={() => setMobileMenuOpen(false)}>Projects & Vacancies</Link>
          <Link href="/talents" className="block text-sm text-gray-300 py-1" onClick={() => setMobileMenuOpen(false)}>Talent Directory</Link>
          {currentUser ? (
            <>
              <Link href="/applications" className="block text-sm text-gray-300 py-1" onClick={() => setMobileMenuOpen(false)}>Applications</Link>
              <Link href="/messages" className="block text-sm text-gray-300 py-1" onClick={() => setMobileMenuOpen(false)}>Messages</Link>
              <Link href="/dashboard" className="block text-sm text-amber-400 py-1 font-semibold" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
              <button onClick={handleLogout} className="block text-sm text-red-400 py-1 font-semibold">Sign Out</button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/auth/login" className="text-center text-sm text-gray-300 py-2 border border-white/10 rounded-xl">Log In</Link>
              <Link href="/auth/register" className="text-center text-sm btn-gold py-2 rounded-xl">Join CinePrime</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
