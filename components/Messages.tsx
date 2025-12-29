
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { User, Listing, ChatMessage } from '../types';
import { Language, translations } from '../translations';
import { supabase } from '../lib/supabase';

interface MessagesProps {
  currentUser: User;
  lang: Language;
  listings: Listing[];
  users: User[];
}

interface ChatThread {
  listingId: string;
  participantId: string;
  lastMessage: ChatMessage;
}

const mapChatMessage = (m: any): ChatMessage => ({
  id: m.id,
  senderId: m.sender_id,
  receiverId: m.receiver_id,
  listingId: m.listing_id,
  text: m.text,
  timestamp: Number(m.timestamp)
});

const Messages: React.FC<MessagesProps> = ({ currentUser, lang, listings, users }) => {
  const t = translations[lang];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedThread, setSelectedThread] = useState<ChatThread | null>(null);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .or(`sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`)
      .order('timestamp', { ascending: true });
    if (data) setMessages(data.map(mapChatMessage));
  };

  useEffect(() => {
    fetchMessages();
    const channel = supabase.channel('chat_realtime_main')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'chat_messages'
      }, (payload) => {
        const newMessage = mapChatMessage(payload.new);
        if (newMessage.senderId === currentUser.id || newMessage.receiverId === currentUser.id) {
          setMessages(prev => [...prev, newMessage]);
        }
      })
      .subscribe();
    return () => { channel.unsubscribe(); };
  }, [currentUser.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, selectedThread]);

  const threads = useMemo(() => {
    const map = new Map<string, ChatThread>();
    messages.forEach(msg => {
      const participantId = msg.senderId === currentUser.id ? msg.receiverId : msg.senderId;
      const key = `${msg.listingId}_${participantId}`;
      map.set(key, { listingId: msg.listingId, participantId, lastMessage: msg });
    });
    return Array.from(map.values()).sort((a, b) => b.lastMessage.timestamp - a.lastMessage.timestamp);
  }, [messages, currentUser.id]);

  const activeMessages = useMemo(() => {
    if (!selectedThread) return [];
    return messages.filter(m => 
      m.listingId === selectedThread.listingId && 
      ((m.senderId === currentUser.id && m.receiverId === selectedThread.participantId) || 
       (m.senderId === selectedThread.participantId && m.receiverId === currentUser.id))
    );
  }, [messages, selectedThread, currentUser.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedThread) return;
    const payload = {
      sender_id: currentUser.id,
      receiver_id: selectedThread.participantId,
      listing_id: selectedThread.listingId,
      text: inputText.trim(),
      timestamp: Date.now()
    };
    const { error } = await supabase.from('chat_messages').insert([payload]);
    if (!error) setInputText('');
  };

  return (
    <div className="fixed inset-0 top-16 md:top-20 md:relative md:h-[calc(100vh-160px)] md:max-w-7xl md:mx-auto md:bg-white md:rounded-[2rem] md:border border-brand-clay/5 flex overflow-hidden">
      {/* Threads List */}
      <aside className={`w-full md:w-80 border-r border-brand-clay/5 flex flex-col bg-brand-cream/10 ${selectedThread ? 'hidden md:flex' : 'flex'}`}>
        <header className="p-6 md:p-8 border-b border-brand-clay/5 bg-white">
          <h2 className="text-xl font-black text-brand-clay uppercase tracking-widest">{t.chat.inbox}</h2>
        </header>
        <div className="flex-1 overflow-y-auto scrollbar-hide bg-white">
          {threads.length === 0 ? (
            <div className="p-12 text-center text-xs font-bold text-brand-clay/20 italic">{t.chat.noMessages}</div>
          ) : (
            threads.map(thread => {
              const participant = users.find(u => u.id === thread.participantId);
              const listing = listings.find(l => l.id === thread.listingId);
              const isActive = selectedThread?.listingId === thread.listingId && selectedThread?.participantId === thread.participantId;
              return (
                <button key={`${thread.listingId}_${thread.participantId}`} onClick={() => setSelectedThread(thread)} className={`w-full p-4 md:p-6 flex gap-4 text-left transition-all border-b border-brand-clay/5 hover:bg-brand-cream/30 ${isActive ? 'bg-brand-cream/50' : ''}`}>
                  <div className="relative shrink-0">
                    <img src={listing?.imageUrls[0]} className="w-12 h-12 rounded-xl object-cover border border-brand-clay/5" alt="" />
                    <img src={participant?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(participant?.name || '')}`} className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg border-2 border-white object-cover shadow-sm" alt="" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="text-xs font-black text-brand-clay truncate">{participant?.name}</h4>
                      <span className="text-[8px] font-black text-brand-clay/30 uppercase">{new Date(thread.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-[10px] font-bold text-brand-clay/40 truncate">{listing?.title}</p>
                    <p className="text-[10px] truncate text-brand-clay/30 mt-1">{thread.lastMessage.text}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Chat Area */}
      <main className={`flex-1 flex flex-col bg-white ${!selectedThread ? 'hidden md:flex' : 'flex'}`}>
        {selectedThread ? (
          <>
            <header className="p-4 md:p-6 border-b border-brand-clay/5 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <button onClick={() => setSelectedThread(null)} className="md:hidden p-2 text-brand-clay/40">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"></path></svg>
                </button>
                <img src={users.find(u => u.id === selectedThread.participantId)?.avatarUrl} className="w-9 h-9 md:w-10 md:h-10 rounded-xl object-cover" alt="" />
                <div>
                  <h3 className="font-black text-brand-clay text-sm">{users.find(u => u.id === selectedThread.participantId)?.name}</h3>
                  <p className="text-[9px] font-black text-brand-terracotta uppercase tracking-widest">{listings.find(l => l.id === selectedThread.listingId)?.title}</p>
                </div>
              </div>
              <Link to={`/listing/${selectedThread.listingId}`} className="p-2.5 bg-brand-cream text-brand-clay/40 rounded-xl">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </Link>
            </header>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 bg-brand-cream/5 scroll-smooth">
              {activeMessages.map((msg, i) => {
                const isMine = msg.senderId === currentUser.id;
                return (
                  <div key={i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl text-xs font-medium shadow-sm ${isMine ? 'bg-brand-clay text-white rounded-br-none' : 'bg-white text-brand-clay border border-brand-clay/5 rounded-bl-none'}`}>
                      {msg.text}
                      <div className="text-[7px] font-black mt-1.5 uppercase opacity-40 text-right">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSend} className="p-4 md:p-8 border-t border-brand-clay/5 bg-white pb-24 md:pb-8">
              <div className="flex gap-3 p-2 bg-brand-cream rounded-2xl border border-brand-clay/10 focus-within:border-brand-terracotta transition-colors shadow-inner">
                <input autoFocus placeholder={t.chat.placeholder} className="flex-1 bg-transparent px-3 py-2.5 text-xs font-bold text-brand-clay outline-none" value={inputText} onChange={(e) => setInputText(e.target.value)} />
                <button type="submit" disabled={!inputText.trim()} className="bg-brand-terracotta text-white p-3 rounded-xl hover:bg-brand-terracottaDark transition-all active:scale-95 shadow-lg shadow-brand-terracotta/20">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center opacity-30 text-center space-y-4 p-8">
             <div className="w-20 h-20 bg-brand-clay/5 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
             </div>
             <p className="text-xs font-black uppercase tracking-[0.2em]">{t.chat.selectChat}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Messages;
