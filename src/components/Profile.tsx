import { 
  Mail, 
  MapPin, 
  Award, 
  Github, 
  Twitter, 
  Link as LinkIcon, 
  Edit3, 
  ShieldCheck, 
  BookOpen, 
  Star 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const stats = [
    { label: 'Sessions Completed', value: '24', icon: BookOpen, color: 'text-blue-600' },
    { label: 'Avg Rating', value: '4.9', icon: Star, color: 'text-amber-500' },
    { label: 'Skill Points', value: '1,280', icon: Award, color: 'text-emerald-600' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Hero Profile Card */}
      <div className="bg-white border border-gray-100 rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -translate-y-1/2 translate-x-1/2 -z-0" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center md:items-end">
          <div className="relative">
            <div className="w-40 h-40 rounded-[2rem] bg-gradient-to-tr from-blue-600 to-indigo-400 p-1">
              <div className="w-full h-full rounded-[1.8rem] bg-white flex items-center justify-center">
                 <span className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-tr from-blue-600 to-indigo-400">A</span>
              </div>
            </div>
            <button className="absolute -bottom-2 -right-2 bg-white border border-gray-100 p-3 rounded-2xl shadow-xl hover:bg-gray-50 transition-colors">
              <Edit3 className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <h1 className="text-4xl font-bold tracking-tighter text-gray-900 uppercase">Alice Jenkins</h1>
                <ShieldCheck className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-gray-500 font-medium mb-6">Full Stack Developer & Technical Mentor</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
               <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full text-xs font-bold text-gray-500">
                  <Mail className="w-3.5 h-3.5" /> alice@dev.node
               </div>
               <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full text-xs font-bold text-gray-500">
                  <MapPin className="w-3.5 h-3.5" /> San Francisco, CA
               </div>
            </div>
          </div>

          <div className="flex gap-3">
             <button className="p-4 bg-gray-900 text-white rounded-2xl shadow-xl shadow-gray-900/10 hover:bg-black transition-all active:scale-95">
                <Github className="w-5 h-5" />
             </button>
             <button className="p-4 bg-blue-50 text-blue-600 border border-blue-100 rounded-2xl transition-all hover:bg-blue-100 active:scale-95">
                <Twitter className="w-5 h-5" />
             </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white border border-gray-100 p-8 rounded-3xl shadow-sm text-center group hover:border-blue-200 transition-colors">
            <div className={`w-12 h-12 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-3xl font-bold text-gray-900 tracking-tighter">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Skills Management */}
        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold tracking-tight uppercase text-gray-900">Expertise Stack</h3>
                <button className="text-xs font-bold text-blue-600 uppercase tracking-widest hover:underline">Manage All</button>
            </div>
            <div className="space-y-4">
                {['React.js', 'PostgreSQL', 'System Arch', 'UX Research'].map((skill, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-blue-600" />
                            <span className="text-sm font-bold text-gray-700 uppercase tracking-tight">{skill}</span>
                        </div>
                        <span className="text-[10px] font-mono opacity-40 uppercase">LVL 08</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Account Settings */}
        <div className="bg-white border border-gray-100 p-10 rounded-[2.5rem] shadow-sm">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold tracking-tight uppercase text-gray-900">Node Configuration</h3>
            </div>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-gray-800">Email Notifications</p>
                        <p className="text-[10px] opacity-40 uppercase font-mono">Sync alerts and messages</p>
                    </div>
                    <div className="w-12 h-6 bg-blue-600 rounded-full relative p-1 cursor-pointer">
                        <div className="w-4 h-4 bg-white rounded-full translate-x-6" />
                    </div>
                </div>
                <div className="flex items-center justify-between opacity-50">
                    <div>
                        <p className="text-sm font-bold text-gray-800">API Access</p>
                        <p className="text-[10px] opacity-40 uppercase font-mono">Developer token generation</p>
                    </div>
                    <div className="w-12 h-6 bg-gray-200 rounded-full relative p-1">
                        <div className="w-4 h-4 bg-white rounded-full" />
                    </div>
                </div>
                <div className="pt-6 border-t border-gray-50">
                    <button className="flex items-center gap-2 text-xs font-bold text-red-500 uppercase tracking-widest hover:text-red-600">
                       <ShieldCheck className="w-4 h-4" /> Reset Security Access
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
