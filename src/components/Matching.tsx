import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Zap, 
  Send, 
  ArrowRight, 
  Plus, 
  X, 
  CheckCircle2, 
  User, 
  BookOpen, 
  Cpu,
  MapPin
} from 'lucide-react';

export default function Matching({ role }: { role: string }) {
  const [matchingResults, setMatchingResults] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const isAdmin = role === 'admin';
  const isDefaultTheme = role === 'user';

  useEffect(() => {
    async function loadData() {
      try {
        const m = await fetch('/api/matching-skills').then(r => r.json());
        const s = await fetch('/api/skills').then(r => r.json());
        setMatchingResults(m);
        setSkills(s);
      } catch (e) {
        console.error("Match load failed", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const sendRequest = async (teacher_id: number, learner_id: number, skill_id: number) => {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender_id: teacher_id, receiver_id: learner_id, skill_id })
    });
    if (res.ok) {
      setSuccessMsg("Proposal transmitted successfully!");
      setTimeout(() => setSuccessMsg(''), 3000);
      setShowModal(false);
    }
  };

  const [newSkill, setNewSkill] = useState({ skill_id: 1, type: 'Teach', level: 3 });

  const addMySkill = async () => {
    const res = await fetch('/api/user-skills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: 1, 
        skill_id: newSkill.skill_id, 
        type: newSkill.type, 
        skill_level: newSkill.level 
      })
    });
    if (res.ok) {
        setSuccessMsg("Skill added to registry.");
        setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  const [filters, setFilters] = useState({ location: '', level: 'All' });

  const filteredMatches = matchingResults.filter(m => 
    (m.skill_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.teacher_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.learner_name.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (filters.location === '' || m.location?.toLowerCase().includes(filters.location.toLowerCase())) &&
    (filters.level === 'All' || m.level === filters.level)
  );

  return (
    <div className="space-y-8">
      {successMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 font-bold text-xs uppercase tracking-widest ${
            isAdmin ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {successMsg}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-3 space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h2 className={`text-2xl font-bold tracking-tight uppercase ${isAdmin ? 'text-white' : 'text-gray-900'}`}>
                Knowledge Exchange Hub
              </h2>
              <p className="text-[10px] font-mono opacity-50 uppercase mt-1 tracking-widest">
                Nodes awaiting synchronized skill transmission
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              <div className={`flex items-center gap-3 px-4 py-2 border rounded-xl w-full md:w-64 ${
                  isAdmin ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-gray-100 shadow-sm'
              }`}>
                <Search className="w-4 h-4 opacity-30" />
                <input 
                  type="text" 
                  placeholder="Filter marketplace..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent text-xs font-medium w-full focus:outline-none"
                />
              </div>

              {!isAdmin && (
                <>
                  <select 
                    value={filters.level}
                    onChange={(e) => setFilters({...filters, level: e.target.value})}
                    className="px-4 py-2 bg-white border border-gray-100 rounded-xl text-xs font-bold uppercase tracking-tight text-gray-500 focus:outline-none shadow-sm"
                  >
                    <option value="All">All Levels</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Expert">Expert</option>
                  </select>

                  <div className="flex items-center gap-3 px-4 py-2 bg-white border border-gray-100 rounded-xl text-xs font-bold shadow-sm">
                    <MapPin className="w-3.5 h-3.5 opacity-30" />
                    <input 
                      type="text" 
                      placeholder="Location..." 
                      value={filters.location}
                      onChange={(e) => setFilters({...filters, location: e.target.value})}
                      className="bg-transparent w-24 focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMatches.map((match, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`p-6 border flex flex-col justify-between group transition-all ${
                  isAdmin 
                  ? 'bg-slate-900/50 border-slate-800 hover:border-emerald-500/30' 
                  : 'bg-white border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-200 rounded-2xl'
                }`}
              >
                <div>
                   <div className="flex items-center justify-between mb-6">
                     <span className={`font-mono text-[10px] px-2 py-0.5 rounded-md ${
                       isAdmin ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-50 text-blue-600'
                     }`}>AUTO_SYNC_ENGAGED</span>
                     <span className="font-mono text-[10px] opacity-20">ID_{match.skill_id}</span>
                   </div>
                   
                   <h3 className={`text-xl font-bold tracking-tighter uppercase mb-8 ${isAdmin ? 'text-white' : 'text-gray-900'}`}>{match.skill_name}</h3>
                   
                   <div className="flex items-center justify-between mb-10 relative">
                     <div className="text-center flex-1">
                        <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-3 ${isAdmin ? 'bg-slate-800' : 'bg-gray-50'}`}>
                           <User className="w-5 h-5 opacity-40" />
                        </div>
                       <p className="text-[10px] font-mono opacity-30 uppercase mb-0.5">Source</p>
                       <p className={`font-bold text-xs uppercase tracking-tight ${isAdmin ? 'text-slate-200' : 'text-gray-900'}`}>{match.teacher_name}</p>
                     </div>
                     <div className="absolute left-1/2 -translate-x-1/2 top-4">
                        <ArrowRight className="w-5 h-5 text-current opacity-10 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                     </div>
                     <div className="text-center flex-1">
                        <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-3 ${isAdmin ? 'bg-slate-800' : 'bg-gray-50'}`}>
                           <Cpu className="w-5 h-5 opacity-40" />
                        </div>
                       <p className="text-[10px] font-mono opacity-30 uppercase mb-0.5">Endpoint</p>
                       <p className={`font-bold text-xs uppercase tracking-tight ${isAdmin ? 'text-slate-200' : 'text-gray-900'}`}>{match.learner_name}</p>
                     </div>
                   </div>
                </div>

                <button 
                  onClick={() => { setSelectedMatch(match); setShowModal(true); }}
                  className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 group shadow-lg ${
                    isAdmin 
                    ? 'bg-slate-800 text-white hover:bg-emerald-500 shadow-slate-900/50' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20'
                  }`}
                >
                  <Send className="w-3 h-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  Request Sync
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
           <div className={`p-8 border h-fit ${
             isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-sm rounded-2xl'
           }`}>
            <h3 className={`font-bold uppercase tracking-tight text-lg mb-6 flex items-center gap-2 ${isAdmin ? 'text-white' : 'text-gray-900'}`}>
              <Plus className="w-5 h-5" /> {isAdmin ? 'Global Registry' : 'Contribute Skill'}
            </h3>
            <div className="space-y-5">
              <div>
                <label className="block font-mono text-[10px] opacity-40 uppercase mb-2 tracking-widest font-bold">Select Logic Node</label>
                <select 
                  className={`w-full p-3 rounded-xl border text-xs font-mono appearance-none transition-colors ${
                      isAdmin ? 'bg-slate-900 border-slate-800 text-white' : 'bg-gray-50 border-gray-100'
                  }`}
                  onChange={(e) => setNewSkill({...newSkill, skill_id: parseInt(e.target.value)})}
                >
                  {skills.map(s => <option key={s.skill_id} value={s.skill_id}>{s.skill_name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] opacity-40 uppercase mb-2 tracking-widest font-bold">Operation Mode</label>
                <div className={`flex rounded-xl p-1 ${isAdmin ? 'bg-slate-900 border border-slate-800' : 'bg-gray-100'}`}>
                  <button 
                    onClick={() => setNewSkill({...newSkill, type: 'Teach'})}
                    className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${
                        newSkill.type === 'Teach' 
                        ? (isAdmin ? 'bg-emerald-500 text-white' : 'bg-white text-blue-600 shadow-sm') 
                        : 'opacity-40'
                    }`}
                  >TEACH</button>
                  <button 
                    onClick={() => setNewSkill({...newSkill, type: 'Learn'})}
                    className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all ${
                        newSkill.type === 'Learn' 
                        ? (isAdmin ? 'bg-emerald-500 text-white' : 'bg-white text-blue-600 shadow-sm') 
                        : 'opacity-40'
                    }`}
                  >LEARN</button>
                </div>
              </div>
              <button 
                onClick={addMySkill}
                className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest mt-4 transition-all active:scale-95 shadow-xl ${
                    isAdmin ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-gray-900 text-white shadow-gray-900/10'
                }`}
              >Commit Changes</button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal - Propose Sync */}
      <AnimatePresence>
        {showModal && selectedMatch && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-black/40">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-lg overflow-hidden ${
                isAdmin ? 'bg-slate-900 border border-slate-800' : 'bg-white rounded-3xl shadow-2xl'
              }`}
            >
              <div className="p-8 border-b border-white/5 flex justify-between items-start">
                <div>
                    <h3 className={`text-2xl font-bold uppercase tracking-tight mb-1 ${isAdmin ? 'text-white' : 'text-gray-900'}`}>Sync Proposal</h3>
                    <p className="text-[10px] font-mono opacity-50 uppercase">Initiating peer-to-peer data swap</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/5 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-8 space-y-6">
                 <div className={`p-6 rounded-2xl flex items-center gap-6 ${isAdmin ? 'bg-slate-800' : 'bg-blue-50'}`}>
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
                       <BookOpen className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <p className={`text-xs font-bold uppercase ${isAdmin ? 'text-slate-200' : 'text-blue-900'}`}>Topic: {selectedMatch.skill_name}</p>
                        <p className="text-[10px] opacity-50 uppercase font-mono mt-1">Difficulty: Intermediate</p>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <p className="text-xs opacity-60 leading-relaxed font-medium">
                        Approving this request will alert <span className="font-bold text-current opacity-100">{selectedMatch.teacher_name}</span>. 
                        Once accepted, a session shell will be provisioned automatically for synchronization.
                    </p>
                    <div className="flex gap-4 pt-4">
                        <button 
                            onClick={() => sendRequest(selectedMatch.teacher_id, selectedMatch.learner_id, selectedMatch.skill_id)}
                            className={`flex-1 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                                isAdmin ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                        >Transmit Request</button>
                        <button 
                            onClick={() => setShowModal(false)}
                            className={`flex-1 py-4 rounded-xl font-bold text-xs uppercase tracking-widest border transition-colors ${
                                isAdmin ? 'border-slate-700 hover:bg-slate-800' : 'border-gray-200 hover:bg-gray-50'
                            }`}
                        >Cancel</button>
                    </div>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
