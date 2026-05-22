import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, MessageCircle, Clock, ShieldCheck, Search } from 'lucide-react';

interface Message {
  message_id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  timestamp: string;
}

export default function Chat({ role }: { role: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const currentUserId = 1; // Mocking Alice
  const isAdmin = role === 'admin';

  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
  }, []);

  useEffect(() => {
    if (selectedUser) {
      const fetchMessages = () => {
        fetch(`/api/messages/${currentUserId}/${selectedUser.user_id}`)
          .then(r => r.json())
          .then(setMessages);
      };
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedUser]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        sender_id: currentUserId, 
        receiver_id: selectedUser.user_id, 
        content: newMessage 
      })
    });
    if (res.ok) {
      setNewMessage('');
      // Optimistic update would go here
    }
  };

  const filteredUsers = users.filter(u => 
    u.user_id !== currentUserId && 
    (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.role.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className={`flex h-[calc(100vh-16rem)] border overflow-hidden ${
      isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-xl rounded-3xl'
    }`}>
      {/* User Sidebar */}
      <div className={`w-80 border-r flex flex-col ${isAdmin ? 'border-slate-800' : 'border-gray-50'}`}>
        <div className="p-6 border-b border-inherit">
           <div className={`flex items-center gap-3 px-4 py-2 border rounded-xl mb-4 ${
             isAdmin ? 'bg-slate-900 border-slate-800' : 'bg-gray-50 border-gray-100'
           }`}>
              <Search className="w-3.5 h-3.5 opacity-30" />
              <input 
                type="text" 
                placeholder="Search peers..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent text-[11px] font-bold uppercase w-full focus:outline-none"
              />
           </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredUsers.map(user => (
            <button 
              key={user.user_id}
              onClick={() => setSelectedUser(user)}
              className={`w-full p-6 text-left border-b border-inherit transition-colors flex items-center gap-4 ${
                selectedUser?.user_id === user.user_id 
                ? (isAdmin ? 'bg-emerald-500/10' : 'bg-blue-50/50') 
                : 'hover:bg-inherit/10'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${
                isAdmin ? 'bg-slate-800 text-slate-400' : 'bg-blue-100 text-blue-600'
              }`}>
                {user.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-bold uppercase tracking-tight ${isAdmin ? 'text-white' : 'text-gray-900'}`}>{user.name}</p>
                <p className="text-[10px] font-mono opacity-40 uppercase truncate">
                  {user.role === 'admin' ? 'Root Node' : 'Data Peer'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            <div className={`p-6 border-b flex items-center justify-between ${isAdmin ? 'border-slate-800' : 'border-gray-50'}`}>
               <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full bg-emerald-500 animate-pulse`} />
                  <div>
                    <h3 className={`text-sm font-bold uppercase tracking-tight ${isAdmin ? 'text-white' : 'text-gray-900'}`}>{selectedUser.name}</h3>
                    <p className="text-[10px] font-mono opacity-30 uppercase">ENCRYPTED_TUNNEL_ACTIVE</p>
                  </div>
               </div>
               <ShieldCheck className="w-5 h-5 opacity-10" />
            </div>

            <div ref={scrollRef} className="flex-1 p-8 overflow-y-auto space-y-6">
               <AnimatePresence initial={false}>
                {messages.map(msg => (
                  <motion.div 
                    key={msg.message_id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] p-4 rounded-2xl text-sm ${
                      msg.sender_id === currentUserId 
                      ? (isAdmin ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20')
                      : (isAdmin ? 'bg-slate-800 text-slate-200' : 'bg-gray-100 text-gray-800')
                    }`}>
                      <p className="leading-relaxed">{msg.content}</p>
                      <p className="text-[9px] font-mono opacity-40 uppercase mt-2 text-right">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </motion.div>
                ))}
               </AnimatePresence>
            </div>

            <div className={`p-6 border-t ${isAdmin ? 'border-slate-800' : 'border-gray-50'}`}>
               <div className={`flex gap-4 p-2 pl-6 rounded-2xl border ${
                 isAdmin ? 'bg-slate-900 border-slate-700' : 'bg-gray-50 border-gray-100'
               }`}>
                  <input 
                    type="text" 
                    placeholder="Enter transmission node..." 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-1 bg-transparent text-sm focus:outline-none"
                  />
                  <button 
                    onClick={sendMessage}
                    className={`p-3 rounded-xl transition-all active:scale-90 ${
                      isAdmin ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white shadow-md'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                  </button>
               </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center opacity-20 text-center p-12">
             <MessageCircle className="w-16 h-16 mb-4" />
             <h4 className="text-xl font-bold uppercase tracking-tight">Select peer to initialize sync</h4>
             <p className="text-xs font-mono mt-2 uppercase tracking-widest">Awaiting encryption handshake_</p>
          </div>
        )}
      </div>
    </div>
  );
}
