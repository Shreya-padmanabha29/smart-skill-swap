import { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, User, LogIn, Lock, BookOpen } from 'lucide-react';

export default function Login({ onLogin }: { onLogin: (role: 'admin' | 'user') => void }) {
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      onLogin(role);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6 selection:bg-emerald-500 selection:text-white">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-emerald-500/10 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl relative z-10"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-xl shadow-blue-600/20">
            <BookOpen className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tighter uppercase mb-2">SkillSwap System</h1>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.3em]">Authorized Access Only</p>
        </div>

        <div className="space-y-6">
          <div className="flex p-1 bg-slate-800 rounded-xl mb-8">
            <button 
              onClick={() => setRole('user')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${
                role === 'user' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-4 h-4" /> User
            </button>
            <button 
              onClick={() => setRole('admin')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${
                role === 'admin' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Admin
            </button>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <LogIn className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                defaultValue={role === 'admin' ? 'admin_root' : 'alice_dev'}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Identification Name"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="password" 
                defaultValue="••••••••"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Security Key"
              />
            </div>
          </div>

          <button 
            onClick={handleLogin}
            disabled={loading}
            className={`w-full py-5 rounded-xl font-bold uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 ${
              role === 'admin' 
              ? 'bg-emerald-500 text-white hover:bg-emerald-400 shadow-emerald-500/20 shadow-lg' 
              : 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-600/20 shadow-lg'
            } active:scale-[0.98] disabled:opacity-50`}
          >
            {loading ? (
               <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>Initiate Connection</>
            )}
          </button>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono opacity-30 text-slate-400 uppercase">
          <span>System_Ver: 4.2.0</span>
          <span>Node_id: AIS_CL1</span>
        </div>
      </motion.div>
    </div>
  );
}
