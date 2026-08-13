'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Briefcase, MessageSquare, Award, Clock } from 'lucide-react';
import { api, NotificationItem } from '@/lib/cinePrimeApi';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    fetchNotifs();
  }, []);

  const fetchNotifs = async () => {
    const res = await api.getNotifications();
    if (res.success && res.notifications) {
      setNotifications(res.notifications);
    }
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    fetchNotifs();
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
            Alerts & Reminders
          </span>
          <h1 className="text-3xl font-black text-white mt-1">
            Notifications <span className="text-gold-gradient">Hub</span>
          </h1>
        </div>

        <button 
          onClick={handleMarkAllRead}
          className="btn-gold px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
        >
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="glass-card p-12 text-center rounded-3xl text-xs text-gray-400">
            No notifications available.
          </div>
        ) : (
          notifications.map(n => (
            <Link 
              key={n.id}
              href={n.link || '/dashboard'}
              className={`block p-4 rounded-2xl border transition-all ${n.isRead ? 'glass-card text-gray-300 border-white/5' : 'glass-card-gold text-white border-[#D4AF37]/40 shadow-lg'}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase font-bold text-amber-300">
                    {n.type.replace('_', ' ')}
                  </span>
                  <h4 className="text-sm font-bold text-white">{n.title}</h4>
                  <p className="text-xs text-gray-300">{n.message}</p>
                </div>
                <span className="text-[10px] text-gray-400 font-mono shrink-0">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>

    </div>
  );
}
