
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { User, Listing, ListingStatus, Gender, Favorite } from '../types';
import { Language, translations } from '../translations';
import { compressImage } from '../lib/imageUtils';
import { generateUserBio } from '../services/geminiService';
import { uploadAvatarToStorage } from '../services/imageService';
import { supabase } from '../lib/supabase';

interface UserProfileProps {
  users: User[];
  listings: Listing[];
  lang: Language;
  currentUser: User | null;
  favorites: Favorite[];
  onUpdateUser: (updatedUser: User) => void;
  onLogout: () => void;
  onToggleFavorite: (listingId: string) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ users, listings, lang, currentUser, favorites, onUpdateUser, onLogout, onToggleFavorite }) => {
  const t = translations[lang];
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  
  const [activeTab, setActiveTab] = useState<'closet' | 'saved'>('closet');
  const rawUser = users.find(u => u.id === userId);
  const user = rawUser ? {
    ...rawUser,
    avatarUrl: rawUser.avatarUrl || (rawUser as any).avatar_url,
    reviews: rawUser.reviews || [],
    totalSales: rawUser.totalSales || 0,
    followersCount: rawUser.followersCount || 0
  } : null;
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editData, setEditData] = useState<Partial<User>>({});

  useEffect(() => {
    if (user) {
      setEditData({
        name: user.name,
        bio: user.bio,
        gender: user.gender || 'none',
        birthDate: user.birthDate || (user as any).birth_date || '',
        avatarUrl: user.avatarUrl
      });
    }
  }, [userId, isEditMode, user?.id]);

  if (!user) {
    return (
      <div className="text-center py-32">
        <h2 className="text-3xl font-extrabold text-brand-clay mb-4">{t.profile.userNotFound}</h2>
        <Link to="/" className="text-brand-terracotta font-bold hover:underline">{t.profile.back}</Link>
      </div>
    );
  }

  const isMyProfile = currentUser?.id === user.id;

  const handleSave = async () => {
    if (isMyProfile) {
      setLoading(true);
      setError(null);
      try {
        const updatePayload = {
          name: editData.name,
          bio: editData.bio,
          gender: editData.gender,
          avatar_url: editData.avatarUrl,
          birth_date: editData.birthDate
        };

        const { error: updateError } = await supabase
          .from('users')
          .update(updatePayload)
          .eq('id', user.id);

        if (updateError) throw updateError;

        onUpdateUser({ ...user, ...editData } as User);
        setIsEditMode(false);
      } catch (err: any) {
        setError(lang === 'TR' ? "Değişiklikler kaydedilemedi." : "Changes could not be saved.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentUser) {
      setLoading(true);
      try {
        const { blob } = await compressImage(file, 400, 0.6);
        const storageUrl = await uploadAvatarToStorage(currentUser.id, blob);
        setEditData(prev => ({ ...prev, avatarUrl: storageUrl }));
      } catch (err: any) {
        setError(lang === 'TR' ? "Fotoğraf yüklenemedi." : "Photo upload failed.");
      } finally {
        setLoading(false);
      }
    }
  };

  const userListings = listings.filter(l => l.sellerId === user.id && (l.status === ListingStatus.ACTIVE || l.status === ListingStatus.SOLD));
  
  const savedListings = listings.filter(l => 
    favorites.some(f => f.userId === user.id && f.listingId === l.id)
  );

  const avgRating = user.reviews?.length && user.reviews.length > 0 
    ? (user.reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / user.reviews.length).toFixed(1)
    : (lang === 'TR' ? 'Yeni' : 'New');

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24">
      {isLoggingOut && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-brand-clay/40 backdrop-blur-md">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-black text-brand-clay text-center mb-2">{t.nav.logout}</h3>
            <p className="text-brand-clay/40 text-center text-sm font-medium mb-8 leading-relaxed">{t.profile.logoutConfirm}</p>
            <div className="flex gap-4">
              <button onClick={() => setIsLoggingOut(false)} className="flex-1 py-4 bg-brand-cream text-brand-clay font-bold rounded-2xl">{t.profile.cancel}</button>
              <button onClick={() => { onLogout(); navigate('/'); }} className="flex-1 py-4 bg-rose-500 text-white font-black rounded-2xl">{t.profile.logoutBtn}</button>
            </div>
          </div>
        </div>
      )}

      <section className="bg-white rounded-[2.5rem] border border-brand-clay/5 p-8 sm:p-12 card-shadow overflow-hidden relative">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-10 relative z-10">
          <div className="relative group">
            <div className={`w-40 h-40 rounded-[2.5rem] overflow-hidden border-8 border-brand-cream shadow-xl relative ${loading ? 'opacity-50' : ''}`}>
              <img 
                src={(isEditMode ? editData.avatarUrl : user.avatarUrl) || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=C36B4F&color=fff&size=160`} 
                alt={user.name} 
                className="w-full h-full object-cover"
              />
            </div>
            {isEditMode && !loading && (
              <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-brand-clay/40 rounded-[2.5rem] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white font-black text-[9px] uppercase tracking-widest">{t.profile.changePhoto}</span>
              </button>
            )}
            <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
          </div>
          
          <div className="flex-1 text-center md:text-left space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                {isEditMode ? (
                  <input type="text" className="text-4xl font-extrabold text-brand-clay tracking-tighter bg-brand-cream border-b-2 border-brand-terracotta outline-none px-2 py-1 w-full max-w-sm rounded-t-xl" value={editData.name || ''} onChange={e => setEditData(prev => ({ ...prev, name: e.target.value }))} />
                ) : (
                  <h1 className="text-4xl font-extrabold text-brand-clay tracking-tighter">{user.name}</h1>
                )}
                <div className="flex items-center justify-center md:justify-start gap-2 mt-1">
                  <span className="text-brand-clay/40 font-black tracking-widest uppercase text-[10px]">@{user.username || user.email?.split('@')[0]}</span>
                </div>
              </div>

              {isMyProfile && (
                <div className="flex gap-2">
                  {!isEditMode ? (
                    <>
                      <button onClick={() => setIsEditMode(true)} className="px-6 py-2.5 bg-brand-clay text-white rounded-full font-bold text-xs uppercase tracking-widest transition-all">
                        {t.profile.editProfile}
                      </button>
                      <button onClick={() => setIsLoggingOut(true)} className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-full transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setIsEditMode(false)} className="px-6 py-2.5 bg-brand-cream text-brand-clay rounded-full font-bold text-xs uppercase tracking-widest">{t.profile.cancel}</button>
                      <button onClick={handleSave} disabled={loading} className="px-6 py-2.5 bg-brand-terracotta text-white rounded-full font-bold text-xs uppercase tracking-widest shadow-lg active:scale-95 disabled:opacity-50 flex items-center gap-2">
                        {t.profile.saveChanges}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            
            <p className="text-brand-clay/60 max-w-2xl text-lg font-medium italic">"{user.bio || (lang === 'TR' ? "Harika ürünler, güvenli ticaret." : "Passionate about trading great items safely.")}"</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="bg-brand-cream p-4 rounded-3xl border border-brand-clay/5 text-center min-w-[100px]">
                <p className="text-2xl font-black text-brand-clay">{avgRating} <span className="text-brand-terracotta text-sm">★</span></p>
                <p className="text-[9px] text-brand-clay/40 uppercase font-black tracking-widest mt-1">{t.profile.reputation}</p>
              </div>
              <div className="bg-brand-cream p-4 rounded-3xl border border-brand-clay/5 text-center min-w-[100px]">
                <p className="text-2xl font-black text-brand-clay">{user.totalSales}</p>
                <p className="text-[9px] text-brand-clay/40 uppercase font-black tracking-widest mt-1">{t.profile.sales}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-8">
        {/* Tab Menüsü */}
        <div className="flex border-b border-brand-clay/5 gap-8">
           <button 
            onClick={() => setActiveTab('closet')}
            className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'closet' ? 'text-brand-clay' : 'text-brand-clay/20'}`}
           >
              {t.profile.closet}
              {activeTab === 'closet' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-terracotta rounded-t-full"></div>}
           </button>
           {(isMyProfile || currentUser?.role === 'admin') && (
            <button 
              onClick={() => setActiveTab('saved')}
              className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'saved' ? 'text-brand-clay' : 'text-brand-clay/20'}`}
            >
                {t.profile.savedTreasures}
                {activeTab === 'saved' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-terracotta rounded-t-full"></div>}
            </button>
           )}
        </div>
        
        {activeTab === 'closet' ? (
          userListings.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-brand-clay/5 p-20 text-center rounded-[3rem]">
              <p className="text-brand-clay/30 font-bold">{t.profile.emptyCloset}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-6">
              {userListings.map(listing => (
                <Link to={`/listing/${listing.id}`} key={listing.id} className="group bg-white rounded-3xl overflow-hidden border border-brand-clay/5 hover:shadow-xl transition-all duration-500">
                  <div className="aspect-[4/5] relative overflow-hidden bg-brand-cream/30">
                    <img src={listing.imageUrls[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    {listing.status === ListingStatus.SOLD && (
                       <div className="absolute inset-0 bg-brand-clay/40 backdrop-blur-[1px] flex items-center justify-center">
                          <span className="bg-white text-brand-clay px-3 py-1 rounded-full text-[9px] font-black uppercase">{t.marketplace.outOfStock}</span>
                       </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h4 className="font-bold text-brand-clay text-sm truncate mb-1">{listing.title}</h4>
                    <span className="font-black text-brand-terracotta text-sm">${listing.price}</span>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : (
          savedListings.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-brand-clay/5 p-20 text-center rounded-[3rem]">
              <p className="text-brand-clay/30 font-bold">{t.profile.noSaved}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-6">
              {savedListings.map(listing => (
                <div key={listing.id} className="relative group">
                  <Link to={`/listing/${listing.id}`} className={`block bg-white rounded-3xl overflow-hidden border border-brand-clay/5 hover:shadow-xl transition-all duration-500 ${listing.status === ListingStatus.SOLD ? 'opacity-70' : ''}`}>
                    <div className="aspect-[4/5] relative overflow-hidden bg-brand-cream/30">
                      <img src={listing.imageUrls[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      {listing.status === ListingStatus.SOLD && (
                         <div className="absolute inset-0 bg-rose-500/20 backdrop-blur-[2px] flex flex-col items-center justify-center">
                            <span className="bg-rose-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl">
                              {t.marketplace.outOfStock}
                            </span>
                         </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h4 className="font-bold text-brand-clay text-sm truncate mb-1">{listing.title}</h4>
                      <div className="flex justify-between items-center">
                         <span className="font-black text-brand-terracotta text-sm">${listing.price}</span>
                         {listing.status === ListingStatus.SOLD && <span className="text-[8px] font-black text-rose-500 uppercase">Artık Mevcut Değil</span>}
                      </div>
                    </div>
                  </Link>
                  <button 
                    onClick={() => onToggleFavorite(listing.id)}
                    className="absolute top-2 right-2 p-2 bg-brand-terracotta text-white rounded-xl shadow-lg hover:scale-110 transition-transform"
                  >
                    <svg className="w-4 h-4" fill="currentColor" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default UserProfile;
