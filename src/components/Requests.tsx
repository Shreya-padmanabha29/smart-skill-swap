import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Check, 
  X, 
  ShieldCheck, 
  MessageSquare, 
  Clock, 
  AlertCircle,
  Inbox,
  ArrowUpRight,
  ShieldAlert
} from 'lucide-react';

export default function Requests({ role }: { role: string }) {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const isAdmin = role === 'admin';

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/requests');
      if (res.ok) setRequests(await res.json());
    } catch (e) {
      console.error("Requests fetch failed", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id: number, action: 'accept' | 'reject') => {
    try {
      const endpoint = action === 'accept' ? '/api/requests/accept' : '/api/requests/reject'; // assuming reject exists or just handle locally
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: id })
      });
      if (res.ok) {
        setFeedback({ msg: `Request ${action}ed successfully!`, type: 'success' });
        fetchRequests();
      } else {
        setFeedback({ msg: `Failed to ${action} request.`, type: 'error' });
      }
    } catch (e) {
        setFeedback({ msg: "Network error occurred.", type: 'error' });
    } finally {
        setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="space-y-8">
      <AnimatePresence>
        {feedback && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className={`fixed top-24 left-1/2 z-50 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 font-bold text-xs uppercase tracking-widest ${
              feedback.type === 'success' 
              ? (isAdmin ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white') 
              : 'bg-red-500 text-white'
            }`}
          >
            {feedback.type === 'success' ? <Check className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            {feedback.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Inbox */}
        <div className={`lg:col-span-2 p-8 border ${
           isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-sm rounded-3xl'
        }`}>
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isAdmin ? 'bg-slate-800' : 'bg-blue-50'}`}>
                <Inbox className={`w-5 h-5 ${isAdmin ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
              <div>
                <h3 className={`font-bold uppercase tracking-tight text-xl ${isAdmin ? 'text-white' : 'text-gray-900'}`}>Proposal Incoming</h3>
                <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest mt-0.5">Awaiting peer synchronization</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {requests.filter(r => r.status === 'Pending').map((req, i) => (
              <motion.div 
                key={i} 
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-6 border transition-all ${
                  isAdmin 
                  ? 'bg-slate-900 border-slate-800 hover:border-slate-700' 
                  : 'bg-gray-50/50 border-gray-100 rounded-2xl hover:bg-white hover:shadow-lg'
                }`}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                     <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${
                        isAdmin ? 'bg-slate-800 text-slate-400' : 'bg-blue-100 text-blue-600'
                     }`}>
                        {req.sender_name.charAt(0)}
                     </div>
                     <div>
                        <p className={`font-bold text-sm tracking-tight ${isAdmin ? 'text-slate-200' : 'text-gray-900'}`}>{req.sender_name}</p>
                        <p className="text-[10px] font-mono opacity-40 uppercase">UID_{req.sender_id}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-tighter">
                     <Clock className="w-3 h-3" />
                     {req.status}
                  </div>
                </div>

                <div className="mb-8 pl-1">
                   <p className="text-[10px] font-mono opacity-40 uppercase mb-2 tracking-widest font-bold">Target_Skill</p>
                   <p className={`text-2xl font-bold tracking-tighter uppercase ${isAdmin ? 'text-white' : 'text-gray-900'}`}>{req.skill_name}</p>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => handleAction(req.request_id, 'accept')}
                    className={`flex-1 py-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg ${
                      isAdmin 
                      ? 'bg-emerald-500 text-white shadow-emerald-500/20' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20'
                    }`}
                  >
                    <Check className="w-3 h-3" /> Accept Swap
                  </button>
                  <button 
                    onClick={() => handleAction(req.request_id, 'reject')}
                    className={`px-6 py-4 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all ${
                      isAdmin 
                      ? 'border-slate-700 text-slate-400 hover:bg-slate-800' 
                      : 'border-gray-200 text-gray-400 hover:bg-red-50 hover:text-red-500 hover:border-red-100'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}

            {requests.filter(r => r.status === 'Pending').length === 0 && (
              <div className={`py-16 text-center border-2 border-dashed rounded-[2rem] ${
                isAdmin ? 'border-slate-800 text-slate-600' : 'border-gray-100 text-gray-300'
              }`}>
                <MessageSquare className="w-8 h-8 mx-auto mb-4 opacity-20" />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Inbox_Empty: No pending transmissions</p>
              </div>
            )}
          </div>
        </div>

        {/* Analytics/Info */}
        <div className="space-y-8">
          <div className={`p-8 border ${
            isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-sm rounded-3xl'
          }`}>
            <h3 className={`font-bold uppercase tracking-tight text-lg mb-4 flex items-center gap-2 ${isAdmin ? 'text-white' : 'text-gray-900'}`}>
              <ShieldCheck className={`w-5 h-5 ${isAdmin ? 'text-emerald-400' : 'text-blue-500'}`} /> Logic Shield
            </h3>
            <p className="text-xs opacity-50 leading-relaxed font-medium mb-6">
              Platform synchronization utilizes atomic state transitions to ensure total data consistency across distributed user clusters.
            </p>
            <div className="space-y-3">
               {[
                 { label: 'Atomic Security', status: 'Optimal' },
                 { label: 'Encryption Layer', status: 'v2_Active' },
                 { label: 'Sync Integrity', status: 'Stable' }
               ].map((item, i) => (
                 <div key={i} className={`flex justify-between p-3 rounded-lg border border-white/5 ${isAdmin ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                    <span className="text-[10px] font-mono opacity-50 uppercase">{item.label}</span>
                    <span className={`text-[10px] font-bold uppercase ${isAdmin ? 'text-emerald-400' : 'text-blue-600'}`}>{item.status}</span>
                 </div>
               ))}
            </div>
          </div>

          <div className={`p-8 border ${
            isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-sm rounded-3xl'
          }`}>
            <div className="flex items-center justify-between mb-8">
              <h4 className={`text-xs font-bold uppercase ${isAdmin ? 'text-slate-400' : 'text-gray-500'}`}>History Archive</h4>
              <ArrowUpRight className="w-4 h-4 opacity-20" />
            </div>
            <div className="space-y-5">
              {requests.filter(r => r.status !== 'Pending').slice(0, 5).map((req, i) => (
                <div key={i} className="flex items-center gap-4 group">
                   <div className={`w-1 h-8 rounded-full ${req.status === 'Accepted' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                   <div className="flex-1">
                      <p className={`text-[11px] font-bold uppercase tracking-tight ${isAdmin ? 'text-slate-300' : 'text-gray-900'}`}>
                        {req.sender_name} <span className="opacity-30 italic px-1">for</span> {req.skill_name}
                      </p>
                      <p className="text-[9px] font-mono opacity-40 uppercase">{req.status}</p>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
