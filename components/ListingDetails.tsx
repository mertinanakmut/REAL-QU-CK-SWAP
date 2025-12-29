
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Listing, User, ListingStatus, ListingType, ChatMessage, Favorite } from '../types';
import { Language, translations } from '../translations';
import ChatModal from './ChatModal';
import { supabase } from '../lib/supabase';

interface ListingDetailsProps {
  listings: Listing[];
  users: User[];
  lang: Language;
  currentUser: User | null;
  messages: ChatMessage[];
  favorites: Favorite[];
  onAction: (id: string, status: ListingStatus, extra?: Partial<Listing>) => void;
  onSendMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  onPurchase: (listingId: string) => void;
  onToggleFavorite: (listingId: string) => void;
}

const ListingDetails: React.FC<ListingDetailsProps> = ({ listings, users, lang, currentUser, messages, favorites, onAction, onSendMessage, onPurchase, onToggleFavorite }) => {
  const t = translations[lang];
  const navigate = useNavigate();
  const { listingId } = useParams<{ listingId: string }>();
  const listing = listings.find(l => l.id === listingId);
  const seller = users.find(u => u.id === listing?.sellerId);

  const [activeImage, setActiveImage] = useState(0);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [listingId]);

  if (!listing) return (
    <div className="text-center py-20">
      <h2 className="text-xl font-bold text-brand-clay">{lang === 'TR' ? 'Ürün bulunamadı' : 'Listing not found'}</h2>
      <Link to="/" className="text-brand-terracotta font-bold mt-4 inline-block underline">Geri Dön</Link>
    </div>
  );

  const handleOpenCheckout = () => {
    if (!currentUser) { navigate('/auth'); return; }
    setIsCheckoutOpen(true);
  };

  const handleOpenChat = () => {
    if (!currentUser) { navigate('/auth'); return; }
    setIsChatOpen(true);
  };

  const completePurchase = async () => {
    if (!currentUser) { navigate('/auth'); return; }
    try {
      await supabase.from('orders').insert([{
        listing_id: listing.id,
        buyer_id: currentUser.id,
        seller_id: listing.sellerId,
        price: listing.price,
        status: 'PREPARING',
        created_at: Date.now()
      }]);
      await supabase.from('listings').update({ status: ListingStatus.SOLD }).eq('id', listing.id);
      await supabase.from('notifications').insert([{
        user_id: listing.sellerId,
        type: 'SALE',
        actor_id: currentUser.id,
        listing_id: listing.id,
        created_at: Date.now()
      }]);
      setCheckoutStep(3);
      onPurchase(listing.id);
    } catch (err: any) {
      alert(err.message || "Ödeme sırasında bir hata oluştu.");
    }
  };

  const isSeller = currentUser?.id === listing.sellerId;
  const isFavorited = favorites.some(f => f.listingId === listing.id && f.userId === currentUser?.id);

  return (
    <div className="max-w-4xl mx-auto pb-32">
      {/* Checkout Modal Simplified for Mobile */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[120] flex items-end md:items-center justify-center p-0 md:p-4 bg-brand-clay/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-lg rounded-t-[2rem] md:rounded-[2.5rem] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-full duration-300">
            <header className="p-6 border-b border-brand-clay/5 flex justify-between items-center">
              <h3 className="text-sm font-black text-brand-clay uppercase tracking-widest">Güvenli Ödeme</h3>
              <button onClick={() => {setIsCheckoutOpen(false); setCheckoutStep(1);}} className="text-brand-clay/30">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </header>
            <div className="p-6">
              {checkoutStep < 3 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 bg-brand-cream p-4 rounded-xl border border-brand-clay/5">
                    <img src={listing.imageUrls[0]} className="w-16 h-16 rounded-lg object-cover" alt="" />
                    <div className="flex-1">
                      <p className="font-bold text-sm text-brand-clay">{listing.title}</p>
                      <p className="font-black text-brand-terracotta">${listing.price}</p>
                    </div>
                  </div>
                  <button onClick={checkoutStep === 1 ? () => setCheckoutStep(2) : completePurchase} className="w-full py-4 bg-brand-terracotta text-white rounded-xl font-black text-xs uppercase shadow-xl shadow-brand-terracotta/30">
                    {checkoutStep === 1 ? "Adres Onayla" : "Öde ve Bitir"}
                  </button>
                </div>
              )}
              {checkoutStep === 3 && (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 bg-brand-sage/10 text-brand-sage rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                  <h4 className="text-xl font-black text-brand-clay">İşlem Tamam!</h4>
                  <button onClick={() => navigate('/dashboard')} className="w-full py-4 bg-brand-clay text-white rounded-xl font-black text-xs uppercase">Panelime Git</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {isChatOpen && seller && currentUser && (
        <ChatModal 
            lang={lang} 
            seller={seller} 
            listing={listing} 
            currentUser={currentUser} 
            messages={messages} 
            onSendMessage={onSendMessage} 
            onClose={() => setIsChatOpen(false)} 
        />
      )}

      <div className="md:grid md:grid-cols-2 md:gap-8">
        {/* Images */}
        <section className="relative -mx-4 md:mx-0">
          <div className="aspect-[3/4] overflow-hidden bg-white md:rounded-3xl relative">
            <img src={listing.imageUrls[activeImage]} className="w-full h-full object-cover" alt="" />
            {listing.status === ListingStatus.SOLD && (
              <div className="absolute inset-0 bg-brand-clay/40 backdrop-blur-sm flex items-center justify-center">
                <span className="bg-white px-6 py-2 rounded-full font-black uppercase tracking-widest text-brand-clay">{t.marketplace.outOfStock}</span>
              </div>
            )}
            <button 
              onClick={() => onToggleFavorite(listing.id)}
              className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md shadow-lg transition-all ${isFavorited ? 'bg-brand-terracotta text-white' : 'bg-white/80 text-brand-clay/40'}`}
            >
               <svg className="w-5 h-5" fill={isFavorited ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
            </button>
          </div>
          {listing.imageUrls.length > 1 && (
            <div className="flex gap-2 p-4 overflow-x-auto scrollbar-hide">
              {listing.imageUrls.map((url, idx) => (
                <button key={idx} onClick={() => setActiveImage(idx)} className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 ${activeImage === idx ? 'border-brand-terracotta' : 'border-transparent opacity-50'}`}>
                  <img src={url} className="w-full h-full object-cover" alt="" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Info */}
        <section className="p-4 md:p-0 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-black text-brand-clay leading-tight">{listing.title}</h1>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-black text-brand-terracotta">${listing.price}</span>
              <span className="text-[10px] font-black text-brand-clay/30 uppercase tracking-widest bg-brand-cream px-2 py-1 rounded-md border border-brand-clay/5">{(t.listingForm.conditions as any)[listing.condition]}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 py-4 border-y border-brand-clay/5">
             <Link to={`/profile/${seller?.id}`} className="shrink-0">
                <img src={seller?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(seller?.name || '')}`} className="w-12 h-12 rounded-xl object-cover border border-brand-clay/5" alt="" />
             </Link>
             <div className="flex-1">
                <Link to={`/profile/${seller?.id}`} className="font-black text-brand-clay text-sm hover:text-brand-terracotta">{seller?.name}</Link>
                <p className="text-[10px] font-black text-brand-clay/30 uppercase tracking-widest">{seller?.totalSales} {t.profile.sales}</p>
             </div>
             <Link to={`/profile/${seller?.id}`} className="p-2.5 bg-brand-cream text-brand-clay/40 rounded-xl">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"></path></svg>
             </Link>
          </div>

          <div className="space-y-2">
             <h3 className="text-[10px] font-black text-brand-clay/30 uppercase tracking-widest">{t.listingForm.description}</h3>
             <p className="text-sm font-medium leading-relaxed text-brand-clay/80">{listing.description}</p>
          </div>
        </section>
      </div>

      {/* Mobile Sticky Actions */}
      <div className="md:hidden fixed bottom-20 left-0 right-0 z-[105] p-4 bg-white/80 backdrop-blur-lg border-t border-brand-clay/5 flex gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <button onClick={handleOpenChat} className="flex-1 py-4 bg-brand-clay text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
          {t.chat.title}
        </button>
        <button disabled={listing.status === ListingStatus.SOLD || isSeller} onClick={handleOpenCheckout} className={`flex-[1.5] py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${listing.status === ListingStatus.SOLD || isSeller ? 'bg-brand-clay/5 text-brand-clay/20' : 'bg-brand-terracotta text-white shadow-lg'}`}>
          {listing.status === ListingStatus.SOLD ? t.marketplace.outOfStock : isSeller ? 'Benim İlanım' : t.listingDetails.buyNow}
        </button>
      </div>
    </div>
  );
};

export default ListingDetails;
