
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Listing, ListingStatus, User, Favorite } from '../types';
import { Language, translations, CATEGORY_DATA } from '../translations';

interface MarketplaceProps {
  listings: Listing[];
  users: User[];
  lang: Language;
  favorites: Favorite[];
  currentUser: User | null;
  onToggleFavorite: (listingId: string) => void;
}

const Marketplace: React.FC<MarketplaceProps> = ({ listings, users, lang, favorites, currentUser, onToggleFavorite }) => {
  const t = translations[lang];
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  const categoryKeys = Object.keys(t.marketplace.categories);

  const filtered = useMemo(() => {
    let result = listings.filter(l => l.status === ListingStatus.ACTIVE);
    result = result.sort((a, b) => {
      const aBoosted = (a.boostedUntil && a.boostedUntil > Date.now()) ? 1 : 0;
      const bBoosted = (b.boostedUntil && b.boostedUntil > Date.now()) ? 1 : 0;
      if (aBoosted !== bBoosted) return bBoosted - aBoosted;
      return b.createdAt - a.createdAt;
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(l => 
        l.title.toLowerCase().includes(q) || 
        l.description.toLowerCase().includes(q) ||
        l.brand?.toLowerCase().includes(q)
      );
    }
    if (filter !== 'All') result = result.filter(l => l.category === filter);
    return result;
  }, [listings, filter, searchQuery]);

  const isFavorited = (id: string) => favorites.some(f => f.listingId === id && f.userId === currentUser?.id);

  return (
    <div className="space-y-6 md:space-y-12">
      {/* Search & Category Header */}
      <section className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1 group">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-clay/30 group-focus-within:text-brand-terracotta transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <input 
              type="text"
              placeholder={lang === 'TR' ? "Ara..." : "Search..."}
              className="w-full pl-11 pr-4 py-3 bg-white border border-brand-clay/5 rounded-xl font-bold text-brand-clay outline-none focus:border-brand-terracotta transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="p-3 bg-white border border-brand-clay/5 rounded-xl text-brand-clay/40">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
          {categoryKeys.map(cat => (
            <button 
              key={cat} 
              onClick={() => setFilter(cat)} 
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border ${filter === cat ? 'bg-brand-clay text-white border-brand-clay shadow-md' : 'bg-white text-brand-clay/40 hover:border-brand-terracotta/30 border-brand-clay/5'}`}
            >
              {(t.marketplace.categories as any)[cat]}
            </button>
          ))}
        </div>
      </section>

      {/* Main Grid */}
      <div className="space-y-6">
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-brand-clay/5">
             <p className="text-brand-clay/30 font-bold">{t.marketplace.noItems}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-6">
            {filtered.map(listing => (
              <div key={listing.id} className="relative group">
                <Link to={`/listing/${listing.id}`} className="block bg-white rounded-2xl overflow-hidden border border-brand-clay/5 shadow-sm active:scale-[0.98] transition-all">
                  <div className="aspect-[3/4] relative overflow-hidden bg-brand-cream/30">
                    <img src={listing.imageUrls[0]} alt={listing.title} className="w-full h-full object-cover" />
                    {listing.status === ListingStatus.SOLD && (
                      <div className="absolute inset-0 bg-brand-clay/30 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="bg-white/90 text-brand-clay px-2 py-0.5 rounded-md text-[8px] font-black uppercase">
                          {t.marketplace.outOfStock}
                        </span>
                      </div>
                    )}
                    {listing.boostedUntil && listing.boostedUntil > Date.now() && (
                      <div className="absolute top-1.5 left-1.5">
                        <span className="bg-brand-terracotta text-white px-2 py-0.5 rounded-md text-[7px] font-black uppercase tracking-tighter">
                          {t.boost.featured}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-brand-clay text-xs truncate mb-1">{listing.title}</h3>
                    <div className="flex items-center justify-between">
                      <span className="font-black text-brand-clay text-sm">${listing.price}</span>
                      <p className="text-[8px] text-brand-clay/30 uppercase font-black">
                        {(t.marketplace.subCatNames as any)[listing.subCategory || ''] || listing.brand || listing.category}
                      </p>
                    </div>
                  </div>
                </Link>
                <button 
                  onClick={(e) => { e.preventDefault(); onToggleFavorite(listing.id); }}
                  className={`absolute top-1.5 right-1.5 p-1.5 rounded-lg backdrop-blur-md z-10 ${isFavorited(listing.id) ? 'bg-brand-terracotta text-white' : 'bg-white/70 text-brand-clay/40'}`}
                >
                  <svg className="w-4 h-4" fill={isFavorited(listing.id) ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Landing CTA for mobile */}
      <section className="md:hidden bg-brand-clay text-white rounded-3xl p-8 text-center space-y-4 shadow-xl">
        <h2 className="text-2xl font-black">{t.landing.cta.title}</h2>
        <Link to="/sell" className="inline-block w-full py-4 bg-brand-terracotta text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-brand-terracotta/20">
          {t.landing.cta.btn}
        </Link>
      </section>
    </div>
  );
};

export default Marketplace;
