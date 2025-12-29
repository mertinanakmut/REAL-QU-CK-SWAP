
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { User, Listing, ChatMessage } from '../types';
import { Language, translations } from '../translations';
import { supabase } from '../lib/supabase';

interface ChatModalProps {
  lang: Language;
  seller: User;
  listing: Listing;
  currentUser: User;
  messages: ChatMessage[];
  onSendMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  onClose: () => void;
}

const mapChatMessage = (m: any): ChatMessage => ({
  id: m.id,
  senderId: m.sender_id,
  receiverId: m.receiver_id,
  listingId: m.listing_id,
  text: m.text,
  timestamp: Number(m.timestamp)
});

const ChatModal: React.FC<ChatModalProps> = ({ lang, seller, listing, currentUser, messages, onSendMessage, onClose }) => {
  const t = translations[lang];
  const [inputText, setInputText] = useState('');
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>(messages);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalMessages(messages);
  }, [messages]);

  useEffect(() => {
    const channel = supabase.channel(`chat_${listing.id}_${seller.id}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'chat_messages',
        filter: `listing_id=eq.${listing.id}`
      }, (payload) => {
        const newMessage = mapChatMessage(payload.new);
        if ((newMessage.senderId === seller.id && newMessage.receiverId === currentUser.id) || 
            (newMessage.senderId === currentUser.id && newMessage.receiverId === seller.id)) {
          setLocalMessages(prev => {
            if (prev.find(p => p.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
        }
      })
      .subscribe();

    return () => { channel.unsubscribe(); };
  }, [listing.id, seller.id, currentUser.id]);

  const filteredMessages = useMemo(() => {
    return localMessages.filter(m => 
      m.listingId === listing.id && 
      ((m.senderId === currentUser.id && m.receiverId === seller.id) || 
       (m.senderId === seller.id && m.receiverId === currentUser.id))
    );
  }, [localMessages, listing.id, seller.id, currentUser.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredMessages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessageData = {
      sender_id: currentUser.id,
      receiver_id: seller.id,
      listing_id: listing.id,
      text: inputText.trim(),
      timestamp: Date.now()
    };

    const { error } = await supabase.from('chat_messages').insert([newMessageData]);

    if (!error) {
      await supabase.from('notifications').insert([{
        user_id: seller.id,
        type: 'MESSAGE',
        actor_id: currentUser.id,
        listing_id: listing.id,
        data: { preview: inputText.trim().substring(0, 50) },
        created_at: Date.now()
      }]);
      setInputText('');
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-brand-clay/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg h-[90vh] sm:h-[600px] flex flex-col rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden card-shadow animate-in slide-in-from-bottom-8 duration-500">
        <header className="bg-brand-clay p-6 text-white flex items-center justify-between shadow-lg relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img src={seller.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(seller.name)}&background=8DA082&color=fff&size=48`} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white/20" alt="" />
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-brand-sage border-2 border-brand-clay rounded-full"></span>
            </div>
            <div>
              <h3 className="font-extrabold text-lg leading-tight">{seller.name}</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-brand-sage">{t.chat.online}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </header>

        <div className="bg-brand-cream border-b border-brand-clay/5 p-4 flex items-center gap-4">
          <img src={listing.imageUrls[0]} className="w-10 h-10 rounded-lg object-cover" alt="" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black text-brand-clay/30 uppercase tracking-widest truncate">{t.chat.aboutItem.replace('{title}', '')}</p>
            <p className="font-bold text-xs text-brand-clay truncate">{listing.title}</p>
          </div>
          <p className="font-black text-brand-terracotta text-sm">${listing.price}</p>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-brand-cream/30 scroll-smooth">
          {filteredMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-4">
              <div className="w-16 h-16 bg-brand-clay/5 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
              </div>
              <p className="font-bold text-sm">{t.chat.noMessages}</p>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isMine = msg.senderId === currentUser.id;
              return (
                <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${isMine ? 'bg-brand-clay text-white rounded-br-none shadow-lg' : 'bg-white text-brand-clay border border-brand-clay/5 rounded-bl-none shadow-sm'}`}>
                    {msg.text}
                    <div className={`text-[8px] font-black mt-1.5 uppercase tracking-tighter ${isMine ? 'text-white/40' : 'text-brand-clay/30'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="p-6 bg-white border-t border-brand-clay/5">
          <div className="flex gap-3 bg-brand-cream p-1.5 rounded-2xl border border-brand-clay/10 focus-within:border-brand-terracotta transition-colors shadow-inner">
            <input autoFocus value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder={t.chat.placeholder} className="flex-1 bg-transparent px-4 py-2.5 text-sm font-bold text-brand-clay outline-none" />
            <button type="submit" disabled={!inputText.trim()} className="bg-brand-terracotta text-white p-3 rounded-xl hover:bg-brand-terracottaDark transition-all disabled:opacity-30 disabled:grayscale active:scale-95">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatModal;
