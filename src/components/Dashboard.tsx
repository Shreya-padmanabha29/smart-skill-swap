import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  BookOpen, 
  Zap, 
  Clock, 
  ArrowUpRight,
  PlusCircle,
  Activity,
  Award,
  TrendingUp,
  Star,
  ShieldAlert,
  ArrowRight,
  Target,
  Trophy,
  Sparkles
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface Stats {
  users: number;
  skills: number;
  requests: number;
  sessions: number;
  hours: number;
}

export default function Dashboard({ role }: { role: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const isAdmin = role === 'admin';
  const currentUserId = 1;

  useEffect(() => {
    async function fetchData() {
      try {
        const [sRes, lbRes, rRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/leaderboard'),
          fetch(`/api/recommendations/${currentUserId}`)
        ]);
        if (sRes.ok) setStats(await sRes.json());
        if (lbRes.ok) setLeaderboard(await lbRes.json());
        if (rRes.ok) setRecommendations(await rRes.json());
      } catch (e) {
        console.error("Dashboard fetch failed", e);
      }
    }
    fetchData();
  }, [role]);

  const chartData = [
    { name: 'Mon', hours: 4 },
    { name: 'Tue', hours: 7 },
    { name: 'Wed', hours: 2 },
    { name: 'Thu', hours: 6 },
    { name: 'Fri', hours: 8 },
    { name: 'Sat', hours: 12 },
    { name: 'Sun', hours: 10 },
  ];

  const adminCards = [
    { label: 'Total Users', value: stats?.users || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Platform Skills', value: stats?.skills || 0, icon: BookOpen, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Open Requests', value: stats?.requests || 0, icon: Zap, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Active Sessions', value: stats?.sessions || 0, icon: Clock, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  const userCards = [
    { label: 'My Skills', value: 4, icon: Award, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Matches Found', value: 12, icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Learning Hours', value: stats?.hours || 0, icon: Clock, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'New Requests', value: 2, icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const cards = isAdmin ? adminCards : userCards;

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className={`text-2xl font-bold tracking-tight uppercase ${isAdmin ? 'text-white' : 'text-gray-900'}`}>
            {isAdmin ? 'System Intelligence Overview' : 'Welcome back, User!'}
          </h2>
          <p className="text-xs font-mono opacity-50 uppercase mt-1 tracking-widest">
            {isAdmin ? 'Real-time platform metrics and node status' : 'You have 2 pending skill swap requests today'}
          </p>
        </div>
        {!isAdmin && (
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95">
            <PlusCircle className="w-4 h-4" />
            Add New Skill
          </button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div 
            key={i} 
            className={`p-6 border transition-all duration-300 group hover:shadow-xl ${
              isAdmin 
              ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700' 
              : 'bg-white border-gray-100 hover:border-blue-200 shadow-sm rounded-xl'
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${card.bg}`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <ArrowUpRight className={`w-5 h-5 opacity-0 group-hover:opacity-20 transition-opacity ${isAdmin ? 'text-white' : 'text-gray-900'}`} />
            </div>
            <div>
              <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest mb-1">{card.label}</p>
              <h3 className={`text-3xl font-bold tracking-tighter ${isAdmin ? 'text-white' : 'text-gray-900'}`}>
                {card.value.toLocaleString()}
              </h3>
            </div>
            <div className={`mt-4 pt-4 border-t border-dashed border-opacity-10 border-current`}>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">+12%</span>
                <span className="text-[10px] opacity-30 uppercase font-mono tracking-tighter">vs last month</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className={`lg:col-span-2 p-8 border ${
          isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-sm rounded-2xl'
        }`}>
           <div className="flex items-center justify-between mb-8">
            <h3 className={`font-bold uppercase tracking-tight text-lg flex items-center gap-2 ${isAdmin ? 'text-emerald-400' : 'text-gray-900'}`}>
              <TrendingUp className="w-5 h-5" /> {isAdmin ? 'Performance Index' : 'Recent Experience Swap'}
            </h3>
            <span className="font-mono text-[10px] opacity-50 uppercase">{isAdmin ? 'Live Cloud Metrics' : 'LOGGING SESSION_V4'}</span>
          </div>

          <div className="space-y-6">
            {isAdmin ? (
               <div className="grid grid-cols-2 gap-6">
                  <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                     <p className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest mb-2">Success Rate</p>
                     <h4 className="text-3xl font-bold text-white tracking-widest">98.4%</h4>
                     <div className="w-full h-1 bg-slate-800 rounded-full mt-4">
                        <div className="w-[98%] h-full bg-emerald-500 rounded-full" />
                     </div>
                  </div>
                  <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                     <p className="text-[10px] font-mono text-blue-400 uppercase tracking-widest mb-2">API Latency</p>
                     <h4 className="text-3xl font-bold text-white tracking-widest">14ms</h4>
                     <div className="w-full h-1 bg-slate-800 rounded-full mt-4">
                        <div className="w-[14%] h-full bg-blue-500 rounded-full" />
                     </div>
                  </div>
                  <div className="col-span-2 space-y-4 pt-4 border-t border-white/5">
                     <h5 className="text-[10px] font-bold uppercase opacity-40">Top Contributors</h5>
                     {leaderboard.slice(0, 3).map((user, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                           <span className="text-slate-400 uppercase font-bold">{user.name}</span>
                           <span className="text-emerald-400 font-mono">{user.avg_rating.toFixed(1)} ★</span>
                        </div>
                     ))}
                  </div>
               </div>
            ) : (
              <div className="space-y-8">
                {/* Learning Activity Chart */}
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Area type="monotone" dataKey="hours" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Recommendations */}
                <div>
                   <div className="flex items-center gap-2 mb-6">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <h4 className="font-bold uppercase text-sm tracking-tight">Smart Matches for You</h4>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recommendations.map((rec, i) => (
                        <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all group flex items-center justify-between">
                           <div>
                              <p className="text-[10px] font-mono opacity-40 uppercase mb-0.5">Top Choice for {rec.skill_name}</p>
                              <p className="text-sm font-bold text-gray-900 uppercase tracking-tight">{rec.teacher_name}</p>
                              <div className="flex items-center gap-1 mt-1">
                                 <Star className="w-3 h-3 text-amber-500 fill-current" />
                                 <span className="text-[10px] font-bold text-amber-600">{rec.avg_rating?.toFixed(1) || '5.0'} Rating</span>
                              </div>
                           </div>
                           <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-blue-600" />
                        </div>
                      ))}
                      {recommendations.length === 0 && (
                        <p className="text-xs opacity-40 italic">Add more learning interests to see recommendations...</p>
                      )}
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Info Panel */}
        <div className="space-y-8">
          <div className={`p-8 border ${
            isAdmin ? 'bg-slate-900/50 border-slate-800 font-mono' : 'bg-white border-gray-100 shadow-sm rounded-2xl'
          }`}>
            <h3 className={`font-bold uppercase tracking-tight text-lg mb-6 ${isAdmin ? 'text-white' : 'text-gray-900'}`}>
              {isAdmin ? 'System_Check' : 'Learning Path'}
            </h3>
            
            <div className="space-y-6">
              {isAdmin ? (
                <>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] opacity-50 uppercase">
                      <span>Mem_Buffer</span>
                      <span>42%</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: '42%' }} className="h-full bg-blue-500" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] opacity-50 uppercase">
                      <span>IO_Requests</span>
                      <span>89%</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: '89%' }} className="h-full bg-red-400" />
                    </div>
                  </div>
                  <div className="pt-4 flex items-center gap-3 text-red-400">
                    <ShieldAlert className="w-4 h-4 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase">Spike detected in node_7</span>
                  </div>
                </>
              ) : (
                <div className="space-y-6">
                   <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-4">
                      <Trophy className="w-8 h-8 text-blue-600" />
                      <div>
                         <p className="text-xs font-bold text-blue-900">Weekly Goal</p>
                         <p className="text-[10px] font-mono opacity-50">12 / 20 HOURS COMPLETE</p>
                         <div className="w-32 h-1.5 bg-blue-200 rounded-full mt-2 overflow-hidden">
                           <motion.div initial={{ width: 0 }} animate={{ width: '60%' }} className="h-full bg-blue-600" />
                         </div>
                      </div>
                   </div>
                   
                   <div className="space-y-3">
                      <p className="text-[10px] font-bold uppercase opacity-40">My Badges</p>
                      <div className="flex flex-wrap gap-2">
                         <div className="px-3 py-1 bg-amber-500/10 text-amber-600 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                            <Star className="w-3 h-3" /> Top Teacher
                         </div>
                         <div className="px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                            <Zap className="w-3 h-3" /> Rapid Sync
                         </div>
                         <div className="px-3 py-1 bg-blue-500/10 text-blue-600 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                            <Target className="w-3 h-3" /> Goal Setter
                         </div>
                      </div>
                   </div>
                </div>
              )}
            </div>
          </div>

          <div className={`p-8 border ${
            isAdmin ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-gray-100 shadow-sm rounded-2xl'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h4 className={`text-xs font-bold uppercase ${isAdmin ? 'text-slate-400' : 'text-gray-500'}`}>Notifications</h4>
              <Activity className="w-4 h-4 opacity-30" />
            </div>
            <div className="space-y-4">
               <p className={`text-[11px] leading-relaxed ${isAdmin ? 'text-slate-300' : 'text-gray-600'}`}>
                 {isAdmin 
                   ? 'Automated backup completed at 04:00 UTC.' 
                   : 'Sarah Jenkins wants to learn "React Native" from you.'}
               </p>
               <button className={`w-full py-2 rounded-lg font-bold text-[10px] uppercase tracking-widest transition-colors ${
                 isAdmin ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
               }`}>
                 {isAdmin ? 'Review Server Logs' : 'View All Requests'}
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
