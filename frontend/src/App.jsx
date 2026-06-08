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
    <div className="flex h-screen bg-[#F4F6FB] font-sans overflow-hidden selection:bg-purple-200">
      <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-300/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[30%] h-[40%] bg-purple-300/30 blur-[100px] rounded-full pointer-events-none" />

      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      
      <div className="flex-1 flex flex-col relative z-10 h-full">
        <header className="px-10 py-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
              {getPageTitle()}
            </h1>
            <p className="text-gray-500 mt-1 font-medium text-sm">Real-time data synchronization is active</p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative group hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search plate number..." 
                className="pl-10 pr-4 py-2.5 bg-white/60 backdrop-blur-md border border-white/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm w-64 transition-all focus:bg-white"
              />
            </div>
            
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 bg-white/60 backdrop-blur-md border border-white/40 rounded-xl text-gray-500 hover:text-indigo-600 shadow-sm transition-colors"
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
                    className="absolute right-0 mt-3 w-80 bg-white/80 backdrop-blur-2xl border border-white rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] overflow-hidden z-50"
                  >
                    <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white/50">
                      <h3 className="font-bold text-gray-800">Notifications</h3>
                      <button onClick={markAllRead} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">Mark all read</button>
                    </div>
                    <div className="max-h-80 overflow-y-auto p-2">
                      {notifications.map(n => (
                        <div key={n.id} className={`p-3 mb-1 rounded-xl flex gap-3 hover:bg-gray-50 transition-colors ${n.unread ? 'bg-indigo-50/50' : ''}`}>
                          <div className={`w-2 h-2 mt-1.5 rounded-full ${n.unread ? 'bg-indigo-500' : 'bg-transparent'}`} />
                          <div>
                            <p className={`text-sm ${n.unread ? 'font-bold text-gray-800' : 'font-medium text-gray-600'}`}>{n.text}</p>
                            <p className="text-xs font-medium text-gray-400 mt-1">{n.time}</p>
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
                className="flex items-center gap-3 p-1.5 pr-4 bg-white/60 backdrop-blur-md border border-white/40 rounded-full shadow-sm cursor-pointer hover:bg-white transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-inner text-white font-bold text-sm">
                  {user?.name?.charAt(0) || 'A'}
                </div>
                <span className="text-sm font-bold text-gray-700">{user?.name || 'Admin'}</span>
              </div>

              <AnimatePresence>
                {showProfile && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-56 bg-white/80 backdrop-blur-2xl border border-white rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] overflow-hidden z-50 p-2"
                  >
                    <div className="px-4 py-3 border-b border-gray-100 mb-1">
                      <p className="text-sm font-black text-gray-800">{user?.name || 'Admin'}</p>
                      <p className="text-xs font-medium text-gray-500">{user?.email || 'admin@smartpark.com'}</p>
                    </div>
                    <button 
                      onClick={() => { setActiveTab('settings'); setShowProfile(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50 hover:text-indigo-600 rounded-xl transition-colors"
                    >
                      <Settings size={16} /> Account Settings
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-rose-500 hover:bg-rose-50 rounded-xl transition-colors mt-1"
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
