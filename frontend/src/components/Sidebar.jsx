import React from 'react';
import { LayoutDashboard, Car, BoomBox, CreditCard, LogOut, ShieldCheck, Camera } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const tabs = [
    { id: 'dashboard', name: 'Overview', icon: <LayoutDashboard size={20} /> },
    { id: 'slots', name: 'Live Map', icon: <Car size={20} /> },
    { id: 'gate', name: 'Gate Logs', icon: <BoomBox size={20} /> },
    { id: 'payment', name: 'Transactions', icon: <CreditCard size={20} /> },
    { id: 'camera', name: 'ALPR Camera', icon: <Camera size={20} /> },
  ];

  return (
    <div className="w-72 bg-white/70 backdrop-blur-xl border-r border-white/20 shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-20 relative">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <ShieldCheck className="text-white" size={24} />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-gray-800">
            Smart<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">Park</span>
          </h2>
        </div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-13">Admin Portal</p>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full relative flex items-center gap-4 px-5 py-3.5 rounded-2xl text-left transition-all duration-300 group overflow-hidden ${
              activeTab === tab.id
                ? 'text-white font-semibold shadow-md shadow-indigo-500/20'
                : 'text-gray-500 hover:text-gray-800 hover:bg-white/60'
            }`}
          >
            {activeTab === tab.id && (
              <motion.div
                layoutId="active-tab"
                className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600"
                initial={false}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
            <span className="relative z-10 transition-transform group-hover:scale-110">
              {tab.icon}
            </span>
            <span className="relative z-10">{tab.name}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 mt-auto">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-colors font-bold"
        >
          <LogOut size={20} />
          <span>Secure Logout</span>
        </button>
      </div>
    </div>
  );
}
