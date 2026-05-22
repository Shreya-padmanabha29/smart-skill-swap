import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  BookOpen, 
  Zap, 
  MessageSquare, 
  Calendar, 
  BarChart3, 
  Database,
  Bell,
  Settings,
  ShieldCheck,
  Clock,
  Search,
  BookMarked,
  User as UserIcon
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Matching from './components/Matching';
import Sessions from './components/Sessions';
import Requests from './components/Requests';
import Docs from './components/Docs';
import Admin from './components/Admin';
import Login from './components/Login';
import Profile from './components/Profile';
import Chat from './components/Chat';
import { Notification } from './types';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRole, setCurrentRole] = useState<'admin' | 'user'>('user');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const nRes = await fetch('/api/notifications');
        if (nRes.ok) setNotifications(await nRes.json());
      } catch (e) {
        console.error("Failed to fetch initial data", e);
      }
    }
    if (isAuthenticated) fetchData();
  }, [isAuthenticated]);

  const onLogin = (role: 'admin' | 'user') => {
    setCurrentRole(role);
    setIsAuthenticated(true);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveTab('dashboard');
  };

  if (!isAuthenticated) {
    return <Login onLogin={onLogin} />;
  }

  const userMenuItems = [
    { id: 'dashboard', label: 'Home View', icon: Zap },
    { id: 'matching', label: 'Explore Skills', icon: Search },
    { id: 'chat', label: 'Messaging', icon: MessageSquare },
    { id: 'requests', label: 'My Requests', icon: MessageSquare },
    { id: 'sessions', label: 'Learning Logs', icon: Clock },
    { id: 'profile', label: 'My Identity', icon: UserIcon },
  ];

  const adminMenuItems = [
    { id: 'dashboard', label: 'System Intel', icon: BarChart3 },
    { id: 'admin', label: 'Registry Mgmt', icon: ShieldCheck },
    { id: 'matching', label: 'Hub Monitor', icon: BookOpen },
    { id: 'chat', label: 'Network Chat', icon: MessageSquare },
    { id: 'sessions', label: 'Session Audits', icon: BookMarked },
    { id: 'docs', label: 'DBMS Docs', icon: Database },
  ];

  const menuItems = currentRole === 'admin' ? adminMenuItems : userMenuItems;
  const isDefaultTheme = currentRole === 'user';

  return (
    <div className={`min-h-screen font-sans selection:bg-[#141414] transition-colors duration-500 ${
      isDefaultTheme ? 'bg-[#F5F7FA] text-[#1D1D1F]' : 'bg-[#0F172A] text-[#F8FAFC]'
    }`}>
      {/* Sidebar Navigation */}
      <nav className={`fixed left-0 top-0 h-full w-20 md:w-64 border-r transition-colors duration-500 z-50 flex flex-col ${
        isDefaultTheme ? 'border-gray-200 bg-white' : 'border-slate-800 bg-[#0F172A]'
      }`}>
        <div className={`p-6 border-b transition-colors duration-500 ${
          isDefaultTheme ? 'border-gray-200' : 'border-slate-800'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-sm flex items-center justify-center transition-colors ${
              isDefaultTheme ? 'bg-blue-600' : 'bg-emerald-500'
            }`}>
              <BookOpen className="text-white w-5 h-5" />
            </div>
            <span className={`hidden md:block font-bold tracking-tighter text-lg uppercase ${
              isDefaultTheme ? 'text-gray-900' : 'text-white'
            }`}>SkillSwap</span>
          </div>
        </div>

        <div className="flex-1 py-6 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 transition-all duration-200 group relative ${
                activeTab === item.id 
                ? (isDefaultTheme ? 'text-blue-600 bg-blue-50' : 'text-emerald-400 bg-emerald-500/10') 
                : (isDefaultTheme ? 'text-gray-500 hover:bg-gray-50' : 'text-slate-400 hover:bg-slate-800/50')
              }`}
            >
              {activeTab === item.id && (
                <motion.div 
                  layoutId="activeNav"
                  className={`absolute left-0 w-1 h-8 rounded-r-full ${isDefaultTheme ? 'bg-blue-600' : 'bg-emerald-500'}`}
                />
              )}
              <item.icon className="w-5 h-5" />
              <span className="hidden md:block font-medium text-sm uppercase tracking-wider">{item.label}</span>
            </button>
          ))}
          
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-4 px-6 py-4 mt-auto transition-all duration-200 group relative ${
              isDefaultTheme ? 'text-red-500 hover:bg-red-50' : 'text-slate-500 hover:bg-red-500/10 hover:text-red-400'
            }`}
          >
            <Settings className="w-5 h-5 flex-shrink-0" />
            <span className="hidden md:block font-medium text-sm uppercase tracking-wider">Logout System</span>
          </button>
        </div>

        <div className={`p-6 border-t transition-colors duration-500 ${
          isDefaultTheme ? 'border-gray-200' : 'border-slate-800'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full border flex items-center justify-center overflow-hidden ${
              isDefaultTheme ? 'border-gray-200 bg-gray-50' : 'border-slate-700 bg-slate-800'
            }`}>
               <Users className={`w-6 h-6 ${isDefaultTheme ? 'text-blue-600' : 'text-emerald-500'}`} />
            </div>
            <div className="hidden md:block">
              <p className={`text-xs font-bold uppercase truncate ${isDefaultTheme ? 'text-gray-900' : 'text-white'}`}>
                {currentRole === 'admin' ? 'Root_Admin' : 'Alice_User'}
              </p>
              <p className="text-[10px] opacity-50 font-mono uppercase tracking-widest">
                VERIFIED_NODE
              </p>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pl-20 md:pl-64 min-h-screen">
        {/* Top Header */}
        <header className={`h-20 border-b px-8 flex items-center justify-between sticky top-0 backdrop-blur-md z-40 transition-colors duration-500 ${
          isDefaultTheme ? 'bg-[#F5F7FA]/80 border-gray-200' : 'bg-[#0F172A]/80 border-slate-800'
        }`}>
          <div>
            <h2 className="text-[10px] font-mono opacity-50 uppercase tracking-[0.2em] mb-0.5">Shell / {activeTab}</h2>
            <h1 className={`font-bold text-xl uppercase tracking-tighter ${isDefaultTheme ? 'text-gray-900' : 'text-white'}`}>
              {menuItems.find(i => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 transition-colors rounded-full ${
                  isDefaultTheme ? 'hover:bg-gray-100 text-gray-600' : 'hover:bg-slate-800 text-slate-400'
                }`}
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => n.status === 'Unread') && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className={`absolute right-0 mt-4 w-80 max-h-96 overflow-y-auto z-[100] border p-2 shadow-2xl rounded-2xl ${
                      isDefaultTheme ? 'bg-white border-gray-100' : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="p-4 border-b border-inherit mb-2">
                       <h4 className={`text-xs font-bold uppercase tracking-widest ${isDefaultTheme ? 'text-gray-900' : 'text-white'}`}>System Notifications</h4>
                    </div>
                    {notifications.map((n, i) => (
                      <div key={i} className={`p-4 rounded-xl mb-1 flex gap-3 items-start transition-colors ${
                        isDefaultTheme ? 'hover:bg-gray-50' : 'hover:bg-white/5'
                      }`}>
                         <div className={`mt-1 p-1.5 rounded-lg ${isDefaultTheme ? 'bg-blue-50 text-blue-600' : 'bg-emerald-500/10 text-emerald-400'}`}>
                            <Zap className="w-3 h-3" />
                         </div>
                         <div>
                            <p className={`text-[11px] leading-relaxed mb-1 font-medium ${isDefaultTheme ? 'text-gray-700' : 'text-slate-300'}`}>{n.message}</p>
                            <p className="text-[9px] font-mono opacity-40 uppercase">{n.timestamp.split('T')[0]}</p>
                         </div>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="py-12 text-center opacity-20 uppercase font-mono text-[10px] tracking-widest">Zero Alerts_</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${currentRole}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.23, ease: [0.23, 1, 0.32, 1] }}
            >
              {activeTab === 'dashboard' && <Dashboard role={currentRole} />}
              {activeTab === 'matching' && <Matching role={currentRole} />}
              {activeTab === 'requests' && <Requests role={currentRole} />}
              {activeTab === 'sessions' && <Sessions role={currentRole} />}
              {activeTab === 'admin' && <Admin />}
              {activeTab === 'profile' && <Profile />}
              {activeTab === 'chat' && <Chat role={currentRole} />}
              {activeTab === 'docs' && <Docs />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
