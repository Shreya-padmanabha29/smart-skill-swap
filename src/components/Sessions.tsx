import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  CheckCircle, 
  Clock, 
  Timer, 
  Users, 
  History, 
  Star, 
  X,
  Calendar,
  Layers,
  Activity
} from 'lucide-react';

export default function Sessions({ role }: { role: string }) {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [ratings, setRatings] = useState({ quality: 5, communication: 5, punctuality: 5 });
  const [feedback, setFeedback] = useState('');

  const isAdmin = role === 'admin';

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/sessions');
      if (res.ok) setSessions(await res.json());
    } catch (e) {
      console.error("Session fetch failed", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const completeSession = async (session: any) => {
    const id = session.session_id;
    const endTime = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const res = await fetch('/api/sessions/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: id, end_time: endTime })
    });
    if (res.ok) {
       setActiveSession(session);
       setShowRatingModal(true);
       fetchSessions();
    }
  };

  const submitFeedback = async () => {
    if (!activeSession) return;
    const overallRating = (ratings.quality + ratings.communication + ratings.punctuality) / 3;
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        session_id: activeSession.session_id, 
        rater_id: 1, // Mocking Alice
        val_rating: Math.round(overallRating * 10) / 10, 
        comment: feedback 
      })
    });
    if (res.ok) {
      setShowRatingModal(false);
      setFeedback('');
      setRatings({ quality: 5, communication: 5, punctuality: 5 });
    }
  };

  return (
    <div className="space-y-12">
      {/* Ongoing Sessions Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
           <div className="flex items-center gap-3">
             <div className={`p-2 rounded-lg ${isAdmin ? 'bg-slate-800' : 'bg-blue-100'}`}>
                <Activity className={`w-5 h-5 ${isAdmin ? 'text-emerald-400' : 'text-blue-600'}`} />
             </div>
             <h3 className={`font-bold uppercase tracking-tight text-xl ${isAdmin ? 'text-white' : 'text-gray-900'}`}>Live Learning Cycles</h3>
           </div>
           <span className="font-mono text-[10px] opacity-30 uppercase tracking-[0.2em]">{sessions.filter(s => s.status === 'Scheduled').length} ACTIVE_NODES</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sessions.filter(s => s.status === 'Scheduled').map((session, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-8 border transition-all relative overflow-hidden ${
                isAdmin 
                ? 'bg-slate-900/50 border-slate-800' 
                : 'bg-white border-gray-100 shadow-sm rounded-3xl hover:shadow-xl hover:border-blue-200 group'
              }`}
            >
              <div className="flex justify-between items-start mb-8">
                 <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                   <span className="font-mono text-[10px] uppercase text-emerald-500 font-bold">Synchronizing...</span>
                 </div>
                 <span className="font-mono text-[9px] opacity-20">S_ID: {session.session_id}</span>
              </div>

              <div className="flex items-center gap-4 mb-8">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isAdmin ? 'bg-slate-800' : 'bg-blue-50'}`}>
                   <Users className={`w-6 h-6 ${isAdmin ? 'text-slate-400' : 'text-blue-600'}`} />
                </div>
                <div>
                  <p className={`font-bold uppercase tracking-tight text-sm ${isAdmin ? 'text-white' : 'text-gray-900'}`}>
                    {session.user1_name} & {session.user2_name}
                  </p>
                  <p className="text-[10px] font-mono opacity-40 uppercase">P2P EXCHANGE CHANNEL</p>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                <div className={`flex justify-between items-center p-4 rounded-xl ${isAdmin ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                   <span className="text-[10px] font-mono opacity-50 uppercase flex items-center gap-2"><Clock className="w-3 h-3" /> Start_Time</span>
                   <span className={`text-xs font-mono font-bold ${isAdmin ? 'text-blue-400' : 'text-blue-600'}`}>
                      {new Date(session.start_time).toLocaleTimeString()}
                   </span>
                </div>
              </div>

              <button 
                onClick={() => completeSession(session)}
                className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg ${
                    isAdmin 
                    ? 'bg-emerald-500 text-white shadow-emerald-500/20 active:scale-95' 
                    : 'bg-gray-900 text-white hover:bg-black shadow-gray-900/10'
                }`}
              >
                <CheckCircle className="w-4 h-4" /> Terminate Session
              </button>
            </motion.div>
          ))}

          {sessions.filter(s => s.status === 'Scheduled').length === 0 && (
            <div className={`col-span-full py-16 text-center border-2 border-dashed rounded-3xl ${
              isAdmin ? 'border-slate-800 text-slate-600' : 'border-gray-100 text-gray-400'
            }`}>
              <Play className="w-8 h-8 mx-auto mb-4 opacity-20" />
              <p className="font-mono text-xs uppercase tracking-[0.2em]">Queue Neutral_ No sessions currently provisioned</p>
            </div>
          )}
        </div>
      </section>

      {/* History Section */}
      <section>
        <div className="flex items-center justify-between mb-8 px-2">
           <div className="flex items-center gap-3">
             <div className={`p-2 rounded-lg ${isAdmin ? 'bg-slate-800' : 'bg-purple-100'}`}>
                <History className={`w-5 h-5 ${isAdmin ? 'text-purple-400' : 'text-purple-600'}`} />
             </div>
             <h3 className={`font-bold uppercase tracking-tight text-xl ${isAdmin ? 'text-white' : 'text-gray-900'}`}>Audit Archive</h3>
           </div>
           <div className={`font-mono text-[10px] uppercase border px-4 py-1.5 rounded-full ${
               isAdmin ? 'border-slate-800 text-slate-500' : 'border-gray-200 text-gray-400 shadow-sm'
           }`}>
             TRIGGER: LOG_DURATION_AUTOMATED
           </div>
        </div>

        <div className={`overflow-hidden border ${
            isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-sm rounded-3xl'
        }`}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`font-mono text-[10px] uppercase tracking-widest border-b ${
                  isAdmin ? 'bg-slate-900 text-slate-400 border-white/5' : 'bg-gray-50 text-gray-500 border-gray-100'
              }`}>
                <th className="px-8 py-5">Node_ID</th>
                <th className="px-8 py-5">Participants</th>
                <th className="px-8 py-5">Interval</th>
                <th className="px-8 py-5 text-right">Throughput</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sessions.filter(s => s.status === 'Completed').map((session, i) => (
                <tr key={i} className={`transition-colors ${isAdmin ? 'hover:bg-white/[0.02]' : 'hover:bg-gray-50'}`}>
                  <td className="px-8 py-6 font-mono text-xs opacity-40">#S{session.session_id}</td>
                  <td className="px-8 py-6">
                    <div className={`text-sm font-bold uppercase tracking-tight ${isAdmin ? 'text-slate-200' : 'text-gray-900'}`}>
                      {session.user1_name} <span className="opacity-30 italic px-1">via</span> {session.user2_name}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-mono opacity-50 uppercase flex items-center gap-2"><Calendar className="w-3 h-3" /> {session.start_time.split(' ')[0]}</span>
                        <span className="text-[10px] font-mono opacity-30 italic">{session.start_time.split(' ')[1]} → {session.end_time?.split(' ')[1] || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className={`font-mono font-bold px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-2 ${
                        isAdmin ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-600 text-white'
                    }`}>
                      <Layers className="w-3 h-3" /> {session.duration} MINS
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sessions.filter(s => s.status === 'Completed').length === 0 && (
            <div className="py-20 text-center font-mono text-xs opacity-20 uppercase tracking-widest">
              No historical data cached in local node_
            </div>
          )}
        </div>
      </section>

      {/* Rating Modal */}
      <AnimatePresence>
        {showRatingModal && activeSession && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-2xl bg-black/60">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className={`w-full max-w-md overflow-hidden ${
                isAdmin ? 'bg-slate-900 border border-slate-800' : 'bg-white rounded-[2rem] shadow-2xl'
              }`}
            >
              <div className="p-8 border-b border-white/5 flex justify-between items-center">
                <h3 className={`text-xl font-bold uppercase tracking-tight ${isAdmin ? 'text-white' : 'text-gray-900'}`}>Session Feedback</h3>
                <button onClick={() => setShowRatingModal(false)} className="p-2 hover:bg-black/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-8 space-y-8">
                 <div className="space-y-6">
                    {[
                      { key: 'quality', label: 'Teaching Quality' },
                      { key: 'communication', label: 'Communication' },
                      { key: 'punctuality', label: 'Punctuality' }
                    ].map(criterion => (
                      <div key={criterion.key}>
                        <p className="text-[10px] font-mono opacity-50 uppercase mb-2 tracking-widest">{criterion.label}</p>
                        <div className="flex gap-2">
                           {[1, 2, 3, 4, 5].map(v => (
                               <button 
                                   key={v} 
                                   onClick={() => setRatings({...ratings, [criterion.key]: v})}
                                   className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                                       ratings[criterion.key as keyof typeof ratings] >= v 
                                       ? (isAdmin ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white') 
                                       : (isAdmin ? 'bg-slate-800 text-slate-600' : 'bg-gray-100 text-gray-400')
                                   }`}
                               >
                                   <Star className={`w-4 h-4 ${ratings[criterion.key as keyof typeof ratings] >= v ? 'fill-current' : ''}`} />
                               </button>
                           ))}
                        </div>
                      </div>
                    ))}
                    
                    <div className="pt-4 border-t border-dashed border-opacity-10 border-current text-center">
                       <p className="text-[10px] font-mono opacity-40 uppercase">Calculated Overall Index</p>
                       <p className="text-2xl font-bold font-mono text-emerald-500">
                          {((ratings.quality + ratings.communication + ratings.punctuality) / 3).toFixed(1)}
                       </p>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase opacity-40 font-mono tracking-widest">Feedback Log</label>
                    <textarea 
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Transmission notes..."
                        className={`w-full p-4 rounded-2xl border text-sm font-medium h-32 focus:outline-none transition-colors ${
                            isAdmin ? 'bg-slate-800 border-slate-700 text-white focus:border-emerald-500' : 'bg-gray-50 border-gray-100 focus:border-blue-200'
                        }`}
                    />
                 </div>

                 <button 
                    onClick={submitFeedback}
                    className={`w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all shadow-xl ${
                        isAdmin ? 'bg-emerald-500 text-white' : 'bg-gray-900 text-white'
                    }`}
                 >Publish to Registry</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
