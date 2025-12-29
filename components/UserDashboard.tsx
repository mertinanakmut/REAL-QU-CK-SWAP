
import React, { useState } from 'react';
// Fixed: Language and translations should be imported from translations.ts
import { Listing, User, Order, OrderStatus } from '../types';
import { Language, translations } from '../translations';

interface UserDashboardProps {
  user: User;
  listings: Listing[];
  orders: Order[];
  onUpdateOrderShipping: (orderId: string, carrier: string, trackingCode: string) => void;
  lang: Language;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user, listings, orders, onUpdateOrderShipping, lang }) => {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'sales' | 'purchases'>('sales');
  const [shippingInput, setShippingInput] = useState<{orderId: string, carrier: string, code: string} | null>(null);

  const mySales = orders.filter(o => o.sellerId === user.id);
  const myPurchases = orders.filter(o => o.buyerId === user.id);

  const getListing = (id: string) => listings.find(l => l.id === id);

  return (
    <div className="space-y-12 pb-32">
      <header>
        <h1 className="text-4xl font-extrabold text-brand-clay">Hoş geldin, {user.name}</h1>
        <p className="text-brand-clay/40 font-medium mt-1">Bakiyen: <span className="text-brand-terracotta font-black">${user.balance}</span></p>
      </header>

      {/* Sipariş Yönetimi Tabları */}
      <div className="bg-white rounded-3xl p-2 border border-brand-clay/5 flex gap-2">
        <button onClick={() => setActiveTab('sales')} className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'sales' ? 'bg-brand-clay text-white shadow-lg' : 'text-brand-clay/40'}`}>Sattıklarım ({mySales.length})</button>
        <button onClick={() => setActiveTab('purchases')} className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'purchases' ? 'bg-brand-clay text-white shadow-lg' : 'text-brand-clay/40'}`}>Aldıklarım ({myPurchases.length})</button>
      </div>

      <div className="space-y-6">
        {(activeTab === 'sales' ? mySales : myPurchases).map(order => {
          const item = getListing(order.listingId);
          if (!item) return null;

          return (
            <div key={order.id} className="bg-white rounded-[2.5rem] border border-brand-clay/5 p-8 flex flex-col md:flex-row items-center gap-8 shadow-sm">
              <img src={item.imageUrls[0]} className="w-24 h-24 rounded-2xl object-cover" alt="" />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg text-brand-clay">{item.title}</h3>
                    <p className="text-xs font-black text-brand-terracotta uppercase mt-1">Sipariş No: #{order.id.split('_')[1]}</p>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase ${
                    order.status === OrderStatus.CANCELLED ? 'bg-rose-50 text-rose-500' :
                    order.status === OrderStatus.SHIPPED ? 'bg-brand-sage/10 text-brand-sage' : 'bg-brand-clay/5 text-brand-clay/40'
                  }`}>
                    {order.status}
                  </span>
                </div>

                {/* Kargo Bilgisi Girişi (Sadece Satıcı ve Hazırlanıyor Durumu İçin) */}
                {activeTab === 'sales' && order.status === OrderStatus.PREPARING && (
                  <div className="mt-6 pt-6 border-t border-brand-clay/5 space-y-4">
                    <p className="text-[10px] font-black text-brand-clay/30 uppercase tracking-widest">Kargo Bilgilerini Gir</p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <input 
                        type="text" 
                        placeholder="Kargo Firması" 
                        className="flex-1 p-4 bg-brand-cream rounded-xl text-xs font-bold outline-none"
                        onChange={(e) => setShippingInput(prev => ({ ...prev!, orderId: order.id, carrier: e.target.value }))}
                      />
                      <input 
                        type="text" 
                        placeholder="Takip No" 
                        className="flex-1 p-4 bg-brand-cream rounded-xl text-xs font-bold outline-none"
                        onChange={(e) => setShippingInput(prev => ({ ...prev!, orderId: order.id, code: e.target.value }))}
                      />
                      <button 
                        onClick={() => shippingInput && onUpdateOrderShipping(order.id, shippingInput.carrier, shippingInput.code)}
                        className="px-8 py-4 bg-brand-terracotta text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-brand-terracotta/20"
                      >
                        Gönder
                      </button>
                    </div>
                  </div>
                )}

                {/* Kargo Bilgisi Görüntüleme */}
                {order.shippingInfo && (
                  <div className="mt-6 pt-6 border-t border-brand-clay/5 flex items-center gap-4">
                    <div className="bg-brand-sage/10 p-3 rounded-xl text-brand-sage">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 12H4M20 12l-4-4M20 12l-4 4"></path></svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-brand-clay/30 uppercase tracking-widest">Kargo Bilgisi</p>
                      <p className="text-xs font-bold text-brand-clay">{order.shippingInfo.carrier} - {order.shippingInfo.trackingCode}</p>
                    </div>
                  </div>
                )}
                
                {order.isSystemCancelled && (
                  <div className="mt-4 p-4 bg-rose-50 rounded-2xl border border-rose-100">
                    <p className="text-[10px] font-bold text-rose-600">⚠️ Zaman aşımı nedeniyle sistem tarafından iptal edildi.</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {(activeTab === 'sales' ? mySales : myPurchases).length === 0 && (
          <div className="text-center py-20 bg-white rounded-[3rem] border border-brand-clay/5">
             <p className="text-brand-clay/30 font-bold">Henüz bir sipariş yok.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
