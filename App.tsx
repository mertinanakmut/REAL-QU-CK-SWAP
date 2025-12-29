
import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { Listing, User, Notification, ChatMessage, Favorite, ListingStatus } from './types';
import { Language, translations } from './translations';
import Marketplace from './components/Marketplace';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';
import ListingForm from './components/ListingForm';
import UserProfile from './components/UserProfile';
import Auth from './components/Auth';
import ListingDetails from './components/ListingDetails';
import Messages from './components/Messages';
import { supabase } from './lib/supabase';

const mapUser = (u: any): User => ({
  id: u.id,
  name: u.name || u.email?.split('@')[0],
  username: u.username,
  email: u.email,
  role: u.role || 'user',
  avatarUrl: u.avatar_url,
  balance: Number(u.balance) || 0,
  joinDate: Number(u.join_date) || Date.now(),
  bio: u.bio,
  gender: u.gender,
  birthDate: u.birth_date,
  totalSales: u.total_sales || 0,
  followersCount: u.followers_count || 0
});

const mapListing = (l: any): Listing => ({
  id: l.id,
  title: l.title,
  description: l.description,
  price: Number(l.price),
  category: l.category,
  subCategory: l.sub_category,
  brand: l.brand,
  condition: l.condition,
  type: l.type as any,
  status: l.status as any,
  imageUrls: l.image_urls || [],
  sellerId: l.seller_id,
  createdAt: Number(l.created_at),
  updatedAt: Number(l.updated_at),
  visualAnalysis: l.visual_analysis,
  boostedUntil: l.boosted_until ? Number(l.boosted_until) : undefined,
  offerAmount: l.offer_amount ? Number(l.offer_amount) : undefined
});

const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [listings, setListings] = useState<Listing[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [lang, setLang] = useState<Language>('TR');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  
  const t = translations[lang];

  const fetchData = async () => {
    const { data: listData } = await supabase.from('listings').select('*').order('created_at', { ascending: false });
    const { data: userData } = await supabase.from('users').select('*');
    if (listData) setListings(listData.map(mapListing));
    if (userData) setUsers(userData.map(mapUser));
  };

  const fetchUserProfile = async (id: string) => {
    const { data } = await supabase.from('users').select('*').eq('id', id).single();
    if (data) setCurrentUser(mapUser(data));
  };

  const fetchNotifications = async (userId: string) => {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);
    
    if (data) {
      setNotifications(data.map((n: any) => ({
        id: n.id,
        userId: n.user_id,
        type: n.type,
        actorId: n.actor_id,
        listingId: n.listing_id,
        data: n.data,
        isRead: n.is_read,
        createdAt: n.created_at ? Number(n.created_at) : Date.now()
      })));
    }
  };

  useEffect(() => {
    fetchData();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) fetchUserProfile(session.user.id);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) fetchUserProfile(session.user.id);
      else setCurrentUser(null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchNotifications(currentUser.id);
      const notifSub = supabase.channel('notifs_realtime_main')
        .on('postgres_changes', { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'notifications', 
          filter: `user_id=eq.${currentUser.id}` 
        }, () => {
          fetchNotifications(currentUser.id);
          fetchData(); // Bildirim geldiğinde verileri de tazele
        })
        .subscribe();
      return () => { notifSub.unsubscribe(); };
    }
  }, [currentUser?.id]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    if (!currentUser) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', currentUser.id);
    fetchNotifications(currentUser.id);
  };

  const handleUpdateListingStatus = async (id: string, status: ListingStatus) => {
    const { error } = await supabase.from('listings').update({ status }).eq('id', id);
    if (!error) fetchData();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-brand-cream text-brand-clay font-sans pb-24 md:pb-0">
      {/* Üst Header */}
      <header className="sticky top-0 z-[100] bg-white/80 backdrop-blur-lg border-b border-brand-clay/5 px-4 h-16 md:h-20 flex items-center">
        <nav className="max-w-7xl mx-auto flex items-center justify-between w-full">
          <Link to="/" className="text-2xl md:text-3xl font-black text-brand-clay tracking-tighter shrink-0">
            QUICK<span className="text-brand-terracotta">SWAP</span>
          </Link>
          
          <div className="flex items-center gap-2 md:gap-6">
            <Link to="/" className="hidden md:block text-[10px] font-black uppercase tracking-widest hover:text-brand-terracotta transition-colors">{t.nav.marketplace}</Link>
            
            {currentUser ? (
              <>
                <Link to="/messages" className="hidden md:flex p-3 rounded-2xl bg-brand-clay/5 text-brand-clay/40 hover:text-brand-terracotta transition-all relative">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                </Link>

                {/* Bildirim Butonu */}
                <div className="relative" ref={notifRef}>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsNotifOpen(!isNotifOpen);
                    }} 
                    className={`p-2.5 md:p-3 rounded-xl md:rounded-2xl transition-all relative group z-[110] ${isNotifOpen ? 'bg-brand-terracotta text-white' : 'bg-brand-clay/5 text-brand-clay/40 hover:text-brand-terracotta'}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                    {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-terracotta text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white animate-bounce">{unreadCount}</span>}
                  </button>

                  {/* Bildirim Penceresi */}
                  {isNotifOpen && (
                    <div className="fixed md:absolute right-4 md:right-0 top-20 md:mt-4 w-[calc(100vw-32px)] md:w-80 bg-white rounded-3xl shadow-2xl border border-brand-clay/5 overflow-hidden animate-in slide-in-from-top-2 duration-300 z-[150]">
                      <header className="p-5 border-b border-brand-clay/5 bg-brand-cream/30 flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-clay">{t.notifications.title}</span>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllRead} className="text-[9px] font-black text-brand-terracotta uppercase hover:underline">{t.notifications.markAllRead}</button>
                        )}
                      </header>
                      <div className="max-h-[60vh] md:max-h-96 overflow-y-auto scrollbar-hide">
                        {notifications.length === 0 ? (
                          <div className="p-12 text-center text-xs font-bold text-brand-clay/20 italic">{t.notifications.empty}</div>
                        ) : (
                          notifications.map(n => {
                            const actor = users.find(u => u.id === n.actorId);
                            const listing = listings.find(l => l.id === n.listingId);
                            const actorName = actor?.name || 'Birisi';
                            
                            let content = '';
                            if (n.type === 'SALE') content = t.notifications.sale.replace('{name}', actorName).replace('{title}', listing?.title || '');
                            else if (n.type === 'MESSAGE') content = t.notifications.message.replace('{name}', actorName);
                            else if (n.type === 'FAVORITE') content = t.notifications.favorite.replace('{name}', actorName).replace('{title}', listing?.title || '');
                            else content = n.data?.message || t.notifications.system;

                            return (
                              <div key={n.id} className={`p-4 border-b border-brand-clay/5 hover:bg-brand-cream/50 transition-colors ${!n.isRead ? 'bg-brand-terracotta/[0.03]' : ''}`}>
                                <div className="flex gap-3">
                                  <img src={actor?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(actorName)}&background=random`} className="w-9 h-9 rounded-xl object-cover" alt="" />
                                  <div className="flex-1">
                                    <p className="text-xs text-brand-clay leading-snug font-bold">{content}</p>
                                    <p className="text-[8px] font-black text-brand-clay/20 uppercase mt-1">
                                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                  </div>
                                  {!n.isRead && <div className="w-2 h-2 bg-brand-terracotta rounded-full self-center"></div>}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link to="/dashboard" className="hidden md:block text-[10px] font-black uppercase tracking-widest hover:text-brand-terracotta transition-colors">{t.nav.dashboard}</Link>
                
                {/* Admin Linki - currentUser.role admin ise görünür */}
                {currentUser.role === 'admin' && (
                  <Link to="/admin" className="text-[10px] font-black uppercase tracking-widest text-brand-terracotta flex items-center gap-1 bg-brand-terracotta/5 px-3 py-1.5 rounded-lg border border-brand-terracotta/20">
                    <span className="w-1.5 h-1.5 bg-brand-terracotta rounded-full animate-pulse"></span>
                    {t.nav.admin}
                  </Link>
                )}

                <Link to={`/profile/${currentUser.id}`} className="w-9 h-9 md:w-10 md:h-10 rounded-xl md:rounded-2xl overflow-hidden border-2 border-brand-terracotta hover:scale-105 transition-transform">
                   <img src={currentUser.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=C36B4F&color=fff`} className="w-full h-full object-cover" alt="" />
                </Link>
                <Link to="/sell" className="hidden md:block px-6 py-3 bg-brand-terracotta text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">{t.nav.sell}</Link>
              </>
            ) : (
              <Link to="/auth" className="px-5 md:px-8 py-2 md:py-3 bg-brand-clay text-white rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">{t.nav.login}</Link>
            )}
          </div>
        </nav>
      </header>

      {/* Mobil Alt Navigasyon */}
      {currentUser && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[200] bg-white border-t border-brand-clay/5 px-6 h-20 flex items-center justify-between shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <Link to="/" className={`flex flex-col items-center gap-1 ${location.pathname === '/' ? 'text-brand-terracotta' : 'text-brand-clay/30'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
            <span className="text-[8px] font-black uppercase tracking-widest">Akış</span>
          </Link>
          <Link to="/messages" className={`flex flex-col items-center gap-1 ${location.pathname === '/messages' ? 'text-brand-terracotta' : 'text-brand-clay/30'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
            <span className="text-[8px] font-black uppercase tracking-widest">Mesaj</span>
          </Link>
          <Link to="/sell" className="flex flex-col items-center -mt-8">
            <div className="w-14 h-14 bg-brand-terracotta rounded-full flex items-center justify-center text-white shadow-xl shadow-brand-terracotta/40 border-4 border-white">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
            </div>
          </Link>
          <Link to="/dashboard" className={`flex flex-col items-center gap-1 ${location.pathname === '/dashboard' ? 'text-brand-terracotta' : 'text-brand-clay/30'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
            <span className="text-[8px] font-black uppercase tracking-widest">Panel</span>
          </Link>
          <Link to={`/profile/${currentUser.id}`} className={`flex flex-col items-center gap-1 ${location.pathname.includes('/profile') ? 'text-brand-terracotta' : 'text-brand-clay/30'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            <span className="text-[8px] font-black uppercase tracking-widest">Profil</span>
          </Link>
        </nav>
      )}

      <main className="max-w-7xl mx-auto px-4 py-6 md:py-12">
        <Routes>
          <Route path="/" element={<Marketplace listings={listings} users={users} lang={lang} favorites={[]} currentUser={currentUser} onToggleFavorite={() => {}} />} />
          <Route path="/dashboard" element={<UserDashboard user={currentUser!} listings={listings} orders={[]} onUpdateOrderShipping={() => {}} lang={lang} />} />
          <Route path="/admin" element={<AdminPanel listings={listings} onUpdate={handleUpdateListingStatus} lang={lang} />} />
          <Route path="/sell" element={<ListingForm user={currentUser!} lang={lang} onAdd={fetchData} />} />
          <Route path="/messages" element={<Messages currentUser={currentUser!} lang={lang} listings={listings} users={users} />} />
          <Route path="/profile/:userId" element={<UserProfile users={users} listings={listings} lang={lang} currentUser={currentUser} favorites={[]} onUpdateUser={(updatedUser: User) => setCurrentUser(updatedUser)} onLogout={() => supabase.auth.signOut()} onToggleFavorite={() => {}} />} />
          <Route path="/listing/:listingId" element={<ListingDetails listings={listings} users={users} lang={lang} currentUser={currentUser} messages={[]} favorites={[]} onAction={handleUpdateListingStatus} onSendMessage={() => {}} onPurchase={fetchData} onToggleFavorite={() => {}} />} />
          <Route path="/auth" element={<Auth lang={lang} onAuth={() => {}} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
