import { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ParkingSlots from './components/ParkingSlots';
import GateActivity from './components/GateActivity';
import CameraFeed from './components/CameraFeed';
import Transactions from './components/Transactions';
import Login from './components/Login';
import LandingPage from './components/LandingPage';
import SettingsComponent from './components/Settings';
import { Bell, Search, Settings, LogOut, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [showLanding, setShowLanding] = useState(() => {
    return localStorage.getItem('isAuthenticated') !== 'true';
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('darkMode') !== 'false';
  });

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "System Boot Sequence Completed", time: "1h ago", unread: false },
    { id: 2, text: "Unrecognized Plate Detected at Gate 1", time: "5m ago", unread: true },
  ]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const toggleDark = () => {
    setDark(d => {
      localStorage.setItem('darkMode', String(!d));
      return !d;
    });
  };

  useEffect(() => {
    if (isAuthenticated) {
      document.body.classList.add('dashboard-active');
    } else {
      document.body.classList.remove('dashboard-active');
    }
  }, [isAuthenticated]);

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
    setShowLanding(false);
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setActiveTab('dashboard');
    setShowLanding(true);
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard dark={dark} />;
      case 'slots': return <ParkingSlots dark={dark} />;
      case 'gate': return <GateActivity dark={dark} />;
      case 'camera': return <CameraFeed dark={dark} />;
      case 'payment': return <Transactions dark={dark} />;
      case 'settings': return <SettingsComponent user={user} dark={dark} />;
      default: return <Dashboard dark={dark} />;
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
    if (showLanding) {
      return <LandingPage onGoToLogin={() => setShowLanding(false)} />;
    }
    return <Login onLogin={handleLogin} onBack={() => setShowLanding(true)} />;
  }

  // ── Themed tokens ──────────────────────────────────────────────
  const bg        = dark ? 'bg-[#0B1120]'            : 'bg-[#F5F6FA]';
  const sidebar   = dark ? 'bg-[#0F172A] border-white/5' : 'bg-white border-gray-100';
  const headerBg  = dark ? 'bg-[#0F172A] border-white/5' : 'bg-white border-gray-100';
  const text      = dark ? 'text-gray-100'            : 'text-gray-900';
  const subtext   = dark ? 'text-indigo-300/60'       : 'text-gray-400';
  const inputBg   = dark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-700 placeholder-gray-400';
  const btnIcon   = dark ? 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white' : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-900';
  const dropBg    = dark ? 'bg-[#0F172A] border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.5)]' : 'bg-white border-gray-100 shadow-lg';
  const dropItem  = dark ? 'hover:bg-white/5'         : 'hover:bg-gray-50';
  const dropBorder= dark ? 'border-white/10'          : 'border-gray-100';
  const scroll    = dark ? 'dark-scroll'               : 'light-scroll';

  return (
    <div className={`flex h-screen w-screen ${bg} ${text} font-sans overflow-hidden transition-colors duration-300`}>

      {/* Dark mode ambient glows */}
      {dark && <>
        <div className="fixed top-[-15%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/40 blur-[150px] rounded-full pointer-events-none" />
        <div className="fixed bottom-[-10%] right-[-5%] w-[40%] h-[50%] bg-blue-900/30 blur-[150px] rounded-full pointer-events-none" />
        <div className="fixed top-[40%] left-[60%] w-[30%] h-[30%] bg-emerald-900/20 blur-[120px] rounded-full pointer-events-none" />
      </>}

      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} dark={dark} />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10 min-w-0">

        {/* Header */}
        <header className={`${headerBg} border-b px-8 py-4 flex justify-between items-center flex-shrink-0 transition-colors duration-300`}>
          <div>
            <h1 className={`text-xl font-black tracking-tight font-outfit ${text}`}>{getPageTitle()}</h1>
            <p className={`text-xs font-medium mt-0.5 flex items-center gap-1.5 ${subtext}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
              Data real-time aktif
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative hidden md:block">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${dark ? 'text-gray-500' : 'text-gray-400'}`} size={15} />
              <input
                type="text"
                placeholder="Cari plat nomor..."
                className={`pl-9 pr-4 py-2 border rounded-xl text-sm focus:outline-none w-56 transition-colors ${inputBg}`}
              />
            </div>

            {/* Dark/Light Toggle */}
            <button
              onClick={toggleDark}
              className={`p-2 border rounded-xl transition-colors ${btnIcon}`}
              title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 border rounded-xl transition-colors ${btnIcon}`}
              >
                <Bell size={18} />
                {notifications.some(n => n.unread) && (
                  <span className={`absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 ${dark ? 'border-[#0F172A]' : 'border-white'}`} />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className={`absolute right-0 mt-2 w-72 border rounded-2xl overflow-hidden z-50 ${dropBg}`}
                  >
                    <div className={`px-4 py-3 border-b flex justify-between items-center ${dropBorder} ${dark ? 'bg-white/5' : ''}`}>
                      <h3 className={`text-sm font-bold ${text}`}>Notifikasi</h3>
                      <button onClick={markAllRead} className={`text-xs font-semibold ${dark ? 'text-indigo-400 hover:text-indigo-300' : 'text-gray-400 hover:text-gray-700'}`}>
                        Tandai dibaca
                      </button>
                    </div>
                    <div className={`max-h-72 overflow-y-auto p-1.5 ${scroll}`}>
                      {notifications.map(n => (
                        <div key={n.id} className={`p-3 rounded-xl flex gap-3 transition-colors cursor-pointer ${dropItem} ${n.unread ? (dark ? 'bg-indigo-500/10' : 'bg-blue-50/50') : ''}`}>
                          <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${n.unread ? (dark ? 'bg-indigo-400' : 'bg-blue-500') : (dark ? 'bg-white/20' : 'bg-gray-200')}`} />
                          <div>
                            <p className={`text-xs ${n.unread ? (dark ? 'font-bold text-gray-100' : 'font-semibold text-gray-900') : (dark ? 'text-gray-400' : 'text-gray-500')}`}>{n.text}</p>
                            <p className={`text-[11px] mt-0.5 ${dark ? 'text-indigo-300/40' : 'text-gray-400'}`}>{n.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <div
                onClick={() => setShowProfile(!showProfile)}
                className={`flex items-center gap-2.5 p-1.5 pr-3 border rounded-xl cursor-pointer transition-colors ${dark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs text-white ${dark ? 'bg-gradient-to-br from-indigo-500 to-blue-600' : 'bg-gray-900'}`}>
                  {user?.name?.charAt(0) || 'A'}
                </div>
                <span className={`text-sm font-semibold ${dark ? 'text-gray-200' : 'text-gray-700'}`}>{user?.name || 'Admin'}</span>
              </div>

              <AnimatePresence>
                {showProfile && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className={`absolute right-0 mt-2 w-48 border rounded-2xl overflow-hidden z-50 p-1.5 ${dropBg}`}
                  >
                    <div className={`px-3 py-2.5 border-b mb-1 ${dropBorder}`}>
                      <p className={`text-sm font-bold ${text}`}>{user?.name || 'Admin'}</p>
                      <p className={`text-xs truncate ${dark ? 'text-gray-400' : 'text-gray-400'}`}>{user?.email}</p>
                    </div>
                    <button
                      onClick={() => { setActiveTab('settings'); setShowProfile(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${dark ? 'text-gray-300 hover:bg-white/10 hover:text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
                    >
                      <Settings size={15} /> Pengaturan
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className={`flex-1 overflow-x-hidden overflow-y-auto p-6 min-w-0 ${scroll}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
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
