'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, User as UserIcon, CheckCheck, Film, ArrowLeft } from 'lucide-react';
import { api, Conversation, MessageItem, User } from '@/lib/cinePrimeApi';

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setLoading(true);
    const meRes = await api.getMe();
    if (meRes.success && meRes.user) {
      setCurrentUser(meRes.user);
    }

    const convRes = await api.getConversations();
    if (convRes.success && convRes.conversations) {
      setConversations(convRes.conversations);
      if (convRes.conversations.length > 0 && convRes.conversations[0].otherUser) {
        selectConversation(convRes.conversations[0].otherUser);
      }
    }
    setLoading(false);
  };

  const selectConversation = async (user: User) => {
    setActiveUser(user);
    const historyRes = await api.getMessagesWithUser(user.id);
    if (historyRes.success && historyRes.messages) {
      setMessages(historyRes.messages);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser || !newMessageText.trim()) return;

    const textToSend = newMessageText.trim();
    setNewMessageText('');

    const res = await api.sendMessage({
      recipientId: activeUser.id,
      text: textToSend
    });

    if (res.success && res.data) {
      setMessages([...messages, res.data]);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      
      <div>
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
          Direct Recruitment Chat
        </span>
        <h1 className="text-3xl font-black text-white mt-1">
          Casting <span className="text-gold-gradient">Conversations</span>
        </h1>
      </div>

      <div className="glass-card rounded-3xl border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[600px] shadow-2xl">
        
        {/* Left Side: Conversations Roster */}
        <div className="border-r border-white/10 bg-[#0A0A0E]/80 flex flex-col justify-between">
          <div className="p-4 border-b border-white/10">
            <h3 className="text-xs font-mono font-bold uppercase text-amber-300">Active Conversations</h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-400">
                No active conversations. Reach out to talent profiles or casting recruiters to start messaging.
              </div>
            ) : (
              conversations.map(conv => (
                <button
                  key={conv.conversationId}
                  onClick={() => conv.otherUser && selectConversation(conv.otherUser)}
                  className={`w-full p-4 flex items-start gap-3 transition-colors text-left ${activeUser?.id === conv.otherUser?.id ? 'bg-[#D4AF37]/15 border-l-4 border-[#D4AF37]' : 'hover:bg-white/5'}`}
                >
                  <img 
                    src={conv.otherUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} 
                    alt={conv.otherUser?.name} 
                    className="w-10 h-10 rounded-full object-cover border border-[#D4AF37]" 
                  />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white truncate">{conv.otherUser?.name}</h4>
                      {conv.unreadCount > 0 && (
                        <span className="w-4 h-4 rounded-full bg-[#E50914] text-white text-[9px] font-bold flex items-center justify-center">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-400 truncate">{conv.lastMessage.text}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Chat Window */}
        <div className="md:col-span-2 flex flex-col justify-between bg-[#07070A]">
          {activeUser ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-white/10 bg-[#0A0A0E] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={activeUser.avatar} alt={activeUser.name} className="w-9 h-9 rounded-full object-cover border border-[#D4AF37]" />
                  <div>
                    <h3 className="text-sm font-bold text-white">{activeUser.name}</h3>
                    <span className="text-[10px] text-amber-300 font-mono capitalize">{activeUser.role.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              {/* Messages Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map(msg => {
                  const isMe = msg.senderId === currentUser?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-md p-3.5 rounded-2xl text-xs space-y-1 ${isMe ? 'bg-[#D4AF37] text-black font-medium shadow-md' : 'bg-white/10 text-gray-200 border border-white/10'}`}>
                        <p className="leading-relaxed">{msg.text}</p>
                        <div className={`text-[9px] text-right font-mono ${isMe ? 'text-black/60' : 'text-gray-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message Composer Footer */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10 bg-[#0A0A0E] flex items-center gap-2">
                <input 
                  type="text" 
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  placeholder="Type your casting inquiry or audition message..."
                  className="flex-1 bg-[#12121A] border border-white/10 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                />
                <button type="submit" className="btn-gold p-2.5 rounded-xl font-bold">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-gray-500">
              Select a conversation to open messages
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
