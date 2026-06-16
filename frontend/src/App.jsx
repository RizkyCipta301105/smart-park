import { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ParkingSlots from './components/ParkingSlots';
import GateActivity from './components/GateActivity';
import CameraFeed from './components/CameraFeed';
import Transactions from './components/Transactions';
import Login from './components/Login';
import SettingsComponent from './components/Settings';
import { Bell, Search, UserCircle2, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "System Boot Sequence Completed", time: "1h ago", unread: false },
    { id: 2, text: "Unrecognized Plate Detected at Gate 1", time: "5m ago", unread: true },
  ]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setShowProfile(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setActiveTab('dashboard');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'slots': return <ParkingSlots />;
      case 'gate': return <GateActivity />;
      case 'camera': return <CameraFeed />;
      case 'payment': return <Transactions />;
      case 'settings': return <SettingsComponent user={user} />;
      default: return <Dashboard />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'System Overview';
      case 'slots': return 'Live Parking Map';
      case 'gate': return 'Gate Activity Logs';
      case 'payment': return 'Revenue & Transactions';
      case 'camera': return 'ALPR Camera Feed';
      case 'settings': return 'Account Settings';
      default: return 'Overview';
    }
  };

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-[#0B1120] text-gray-100 font-sans overflow-hidden selection:bg-indigo-500/30">
      {/* Deep Cyber Ambient Glows */}
      <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/40 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[50%] bg-blue-900/30 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-emerald-900/20 blur-[120px] rounded-full pointer-events-none" />

      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      
      <div className="flex-1 flex flex-col relative z-10 h-full">
        <header className="px-10 py-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight font-outfit">
              {getPageTitle()}
            </h1>
            <p className="text-indigo-300/70 mt-1 font-medium text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Real-time data synchronization is active
            </p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative group hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search plate number..." 
                className="pl-10 pr-4 py-2.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm w-64 transition-all focus:bg-white/10 text-white placeholder-gray-400"
              />
            </div>
            
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 shadow-sm transition-colors"
              >
                <Bell size={20} />
                {notifications.some(n => n.unread) && (
                  <>
                    <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                    <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full"></span>
                  </>
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 glass-panel rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] overflow-hidden z-50"
                  >
                    <div className="px-5 py-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                      <h3 className="font-bold text-white font-outfit">Notifications</h3>
                      <button onClick={markAllRead} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors">Mark all read</button>
                    </div>
                    <div className="max-h-80 overflow-y-auto p-2">
                      {notifications.map(n => (
                        <div key={n.id} className={`p-3 mb-1 rounded-xl flex gap-3 hover:bg-white/5 transition-colors ${n.unread ? 'bg-indigo-500/10 border border-indigo-500/20' : 'border border-transparent'}`}>
                          <div className={`w-2 h-2 mt-1.5 rounded-full ${n.unread ? 'bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]' : 'bg-transparent'}`} />
                          <div>
                            <p className={`text-sm ${n.unread ? 'font-bold text-gray-100' : 'font-medium text-gray-400'}`}>{n.text}</p>
                            <p className="text-xs font-medium text-indigo-300/50 mt-1">{n.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="relative" ref={profileRef}>
              <div 
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-3 p-1.5 pr-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-full shadow-sm cursor-pointer hover:bg-white/10 transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)] text-white font-bold text-sm">
                  {user?.name?.charAt(0) || 'A'}
                </div>
                <span className="text-sm font-bold text-gray-200">{user?.name || 'Admin'}</span>
              </div>

              <AnimatePresence>
                {showProfile && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-56 glass-panel rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] overflow-hidden z-50 p-2"
                  >
                    <div className="px-4 py-3 border-b border-white/10 mb-1">
                      <p className="text-sm font-black text-white font-outfit">{user?.name || 'Admin'}</p>
                      <p className="text-xs font-medium text-gray-400">{user?.email || 'admin@smartpark.com'}</p>
                    </div>
                    <button 
                      onClick={() => { setActiveTab('settings'); setShowProfile(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-300 hover:bg-white/10 hover:text-white rounded-xl transition-colors"
                    >
                      <Settings size={16} /> Account Settings
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors mt-1"
                    >
                      <LogOut size={16} /> Secure Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto px-10 pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default App;
