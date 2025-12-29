
import * as React from 'react';
import { useState, useEffect } from 'react';
import { Listing, ListingStatus, User } from '../types';
import { analyzeItemPrice } from '../services/geminiService';
import { supabase } from '../lib/supabase';
import { Language, translations } from '../translations';

interface AdminPanelProps {
  listings: Listing[];
  onUpdate: (id: string, status: ListingStatus) => Promise<void>;
  lang: Language;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ listings, onUpdate, lang }) => {
  const t = translations[lang];
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'queue' | 'notifications' | 'sql'>('queue');
  const [users, setUsers] = useState<User[]>([]);
  
  // Notification States
  const [targetUserId, setTargetUserId] = useState<string>('ALL');
  const [notifMessage, setNotifMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase.from('users').select('*').order('name');
      if (data) setUsers(data);
    };
    fetchUsers();
  }, []);

  const queue = listings.filter(l => l.status === ListingStatus.PENDING_REVIEW);

  const handleAIPrice = async (item: Listing) => {
    setAnalyzingId(item.id);
    try {
      const result = await analyzeItemPrice(item.title, item.description);
      alert(`YZ Önerisi: $${result.suggestedPrice}\nNeden: ${result.reasoning}`);
    } catch (err) { 
      alert("YZ analizi sırasında bir hata oluştu.");
    }
    setAnalyzingId(null);
  };

  const handleApprove = async (id: string) => {
    if (approvingId) return;
    setApprovingId(id);
    try {
      await onUpdate(id, ListingStatus.ACTIVE);
    } catch (err: any) {
      alert("Onaylama işlemi başarısız: " + (err.message || "Hata oluştu."));
    } finally {
      setApprovingId(null);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifMessage.trim()) return;

    setIsSending(true);
    try {
      const { data: { user: adminUser } } = await supabase.auth.getUser();
      if (!adminUser) throw new Error("Admin not logged in");

      const baseNotif = {
        type: 'SYSTEM',
        actor_id: adminUser.id,
        data: { message: notifMessage.trim() },
        created_at: Date.now(),
        is_read: false
      };

      if (targetUserId === 'ALL') {
        const payloads = users.map(u => ({ ...baseNotif, user_id: u.id }));
        const { error } = await supabase.from('notifications').insert(payloads);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('notifications').insert([{ ...baseNotif, user_id: targetUserId }]);
        if (error) throw error;
      }

      alert(t.admin.success);
      setNotifMessage('');
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-brand-clay tracking-tight">{t.admin.title}</h1>
          <p className="text-brand-clay/40 font-medium">{t.admin.subtitle}</p>
        </div>
        <div className="flex bg-white/50 backdrop-blur-sm p-1.5 rounded-2xl border border-brand-clay/5">
          <button 
            onClick={() => setActiveTab('queue')} 
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'queue' ? 'bg-brand-clay text-white shadow-lg' : 'text-brand-clay/40 hover:text-brand-clay'}`}
          >
            {t.admin.queue} ({queue.length})
          </button>
          <button 
            onClick={() => setActiveTab('notifications')} 
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'notifications' ? 'bg-brand-clay text-white shadow-lg' : 'text-brand-clay/40 hover:text-brand-clay'}`}
          >
            {t.admin.notifTab}
          </button>
          <button 
            onClick={() => setActiveTab('sql')} 
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'sql' ? 'bg-brand-clay text-white shadow-lg' : 'text-brand-clay/40 hover:text-brand-clay'}`}
          >
            SQL Editor
          </button>
        </div>
      </header>

      {activeTab === 'queue' && (
        <div className="grid gap-6">
          {queue.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-[3rem] border border-brand-clay/5 shadow-inner">
              <p className="text-brand-clay/20 font-black uppercase tracking-widest">{t.admin.empty}</p>
            </div>
          ) : (
            queue.map(item => (
              <div key={item.id} className="bg-white p-6 rounded-[2.5rem] border border-brand-clay/5 shadow-sm flex flex-col sm:flex-row items-center gap-8 animate-in slide-in-from-bottom-4">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-brand-cream shrink-0 shadow-md">
                  <img src={item.imageUrls[0]} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-xl font-bold text-brand-clay leading-tight">{item.title}</h3>
                  <div className="flex items-center justify-center sm:justify-start gap-3 mt-1">
                    <span className="text-brand-terracotta font-black text-sm">${item.price}</span>
                    <span className="text-[10px] font-black text-brand-clay/20 uppercase tracking-widest">/ {item.category}</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button 
                    disabled={analyzingId === item.id || approvingId === item.id}
                    onClick={() => handleAIPrice(item)} 
                    className="px-6 py-3 bg-brand-cream text-brand-clay font-black text-[10px] rounded-xl uppercase tracking-widest hover:bg-brand-clay hover:text-white transition-all disabled:opacity-50"
                  >
                    {analyzingId === item.id ? t.admin.analyzing : t.admin.aiPrice}
                  </button>
                  <button 
                    disabled={approvingId === item.id || analyzingId === item.id}
                    onClick={() => handleApprove(item.id)} 
                    className="px-8 py-3 bg-brand-sage text-white font-black text-[10px] rounded-xl uppercase tracking-widest shadow-xl shadow-brand-sage/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {approvingId === item.id ? '...' : t.admin.approve}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="max-w-2xl mx-auto bg-white p-10 rounded-[3rem] border border-brand-clay/5 shadow-xl animate-in zoom-in-95">
          <h2 className="text-2xl font-black text-brand-clay mb-2">{t.admin.sendNotifTitle}</h2>
          <p className="text-brand-clay/40 font-medium mb-10">{t.admin.subtitle}</p>
          
          <form onSubmit={handleSendNotification} className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-brand-clay/40 uppercase tracking-widest ml-1">{t.admin.targetUser}</label>
              <select 
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                className="w-full p-5 bg-brand-cream rounded-2xl font-bold text-brand-clay border border-transparent focus:border-brand-terracotta outline-none transition-all"
              >
                <option value="ALL">📢 {t.admin.allUsers} ({users.length})</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>👤 {u.name} (@{u.username || u.email.split('@')[0]})</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-brand-clay/40 uppercase tracking-widest ml-1">{t.admin.messageLabel}</label>
              <textarea 
                required
                rows={5}
                value={notifMessage}
                onChange={(e) => setNotifMessage(e.target.value)}
                placeholder={t.admin.placeholder}
                className="w-full p-6 bg-brand-cream rounded-2xl font-medium text-brand-clay border border-transparent focus:border-brand-terracotta outline-none transition-all resize-none"
              />
            </div>

            <button 
              disabled={isSending || !notifMessage.trim()}
              type="submit"
              className="w-full py-5 bg-brand-terracotta text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-brand-terracotta/20 hover:scale-[0.98] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {isSending ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path></svg>
              )}
              {isSending ? t.admin.sending : t.admin.sendBtn}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'sql' && (
        <div className="bg-slate-900 text-brand-sage p-10 rounded-[2.5rem] border border-white/5 font-mono text-xs overflow-auto max-h-[500px] shadow-2xl">
          <p className="text-white/40 mb-4 uppercase tracking-[0.2em] font-black">Database Utilities</p>
          <pre>
            {`-- QuickSwap Schema V4
-- Notifications RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
-- ...`}
          </pre>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
