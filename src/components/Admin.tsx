import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Trash2, 
  Search, 
  UserPlus, 
  PlusCircle,
  MoreVertical, 
  CheckCircle2, 
  AlertCircle,
  Database,
  Cpu,
  Globe,
  Settings,
  ShieldCheck,
  Zap,
  Star
} from 'lucide-react';
import { User, Skill } from '../types';

export default function Admin() {
  const [users, setUsers] = useState<User[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeView, setActiveView] = useState<'users' | 'skills' | 'reports'>('users');
  const [feedback, setFeedback] = useState<any[]>([]);

  const fetchData = async () => {
    const [uRes, sRes, fRes] = await Promise.all([
      fetch('/api/users'),
      fetch('/api/skills'),
      fetch('/api/feedback')
    ]);
    if (uRes.ok) setUsers(await uRes.json());
    if (sRes.ok) setSkills(await sRes.json());
    if (fRes.ok) setFeedback(await fRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const deleteUser = async (id: number) => {
    if (!confirm("Are you sure? This will delete all user skills and records.")) return;
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (res.ok) fetchData();
  };

  const deleteSkill = async (id: number) => {
    if (!confirm("Remove this skill globally?")) return;
    const res = await fetch(`/api/skills/${id}`, { method: 'DELETE' });
    if (res.ok) fetchData();
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 bg-[#0F172A] text-slate-300 min-h-[80vh] p-8 border border-white/5 rounded-2xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-2xl font-bold uppercase tracking-tight text-white">System Command</h2>
          </div>
          <p className="text-[10px] font-mono opacity-50 uppercase tracking-[0.2em]">Full registry access / root_privileges</p>
        </div>
        
        <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-1">
          {['users', 'skills', 'reports'].map((view) => (
            <button
              key={view}
              onClick={() => setActiveView(view as any)}
              className={`px-4 py-2 text-[10px] font-bold uppercase transition-all rounded-md ${
                activeView === view 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                : 'hover:text-white'
              }`}
            >
              {view}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4">
        {activeView !== 'reports' && (
          <div className="flex bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex-1 max-w-md">
            <div className="px-4 flex items-center bg-slate-800 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input 
              type="text" 
              placeholder={`Filter ${activeView}...`} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 text-xs font-mono w-full focus:outline-none bg-transparent"
            />
          </div>
        )}
      </div>

      {activeView === 'users' && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase tracking-widest">
                <th className="px-6 py-4 border-b border-white/5">Identity</th>
                <th className="px-6 py-4 border-b border-white/5">Permissions</th>
                <th className="px-6 py-4 border-b border-white/5">Location_ID</th>
                <th className="px-6 py-4 border-b border-white/5">Status</th>
                <th className="px-6 py-4 text-right border-b border-white/5">Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((user) => (
                <tr key={user.user_id} className="hover:bg-white/[0.03] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-emerald-400 font-bold text-xs ring-1 ring-white/5">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-white tracking-tight text-sm uppercase">{user.name}</p>
                        <p className="text-[10px] font-mono opacity-40">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] px-2 py-0.5 font-bold uppercase rounded-md ${
                      user.role === 'admin' ? 'bg-purple-500/10 text-purple-400 ring-1 ring-purple-500/20' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[10px] font-mono opacity-60">
                    <div className="flex items-center gap-2">
                       <Globe className="w-3 h-3" />
                       {user.location || 'NULL_SET'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        ACTIVE
                     </div>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button 
                      onClick={() => deleteUser(user.user_id)}
                      className="p-2 text-slate-500 hover:text-red-400 transition-colors bg-slate-800/50 hover:bg-slate-800 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeView === 'skills' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map(skill => (
            <div key={skill.skill_id} className="p-6 bg-slate-900 border border-slate-800 rounded-xl hover:border-emerald-500/50 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Zap className="w-5 h-5 text-emerald-400" />
                </div>
                <button 
                  onClick={() => deleteSkill(skill.skill_id)}
                  className="p-2 text-slate-600 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h4 className="font-bold text-white uppercase tracking-tight mb-1">{skill.skill_name}</h4>
              <p className="text-xs opacity-50 mb-4 line-clamp-2">{skill.category || 'Platform Skill'}</p>
              <div className="flex items-center justify-between text-[10px] font-mono opacity-40 uppercase">
                 <span>ID: {skill.skill_id}</span>
                 <span>Global</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeView === 'reports' && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
           <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase tracking-widest">
                <th className="px-6 py-4 border-b border-white/5">Session_ID</th>
                <th className="px-6 py-4 border-b border-white/5">Rater</th>
                <th className="px-6 py-4 border-b border-white/5">Score</th>
                <th className="px-6 py-4 border-b border-white/5">Commentary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {feedback.map((f, idx) => (
                <tr key={idx} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-4 font-mono text-xs opacity-40">#S{f.session_id}</td>
                  <td className="px-6 py-4 text-xs font-bold uppercase text-slate-200">ID_{f.rater_id}</td>
                  <td className="px-6 py-4">
                     <span className="text-emerald-400 font-bold flex items-center gap-1">
                        {f.overall_rating} <Star className="w-3 h-3 fill-current" />
                     </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs opacity-60 max-w-md line-clamp-1 italic">"{f.comments}"</p>
                  </td>
                </tr>
              ))}
            </tbody>
           </table>
        </div>
      )}
    </div>
  );
}
