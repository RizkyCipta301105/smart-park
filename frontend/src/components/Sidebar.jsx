import React from 'react';
import { LayoutDashboard, Car, BoomBox, CreditCard, LogOut, ParkingCircle, Camera, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Sidebar({ activeTab, setActiveTab, onLogout, dark }) {
  const tabs = [
    { id: 'dashboard', name: 'Overview',     icon: <LayoutDashboard size={18} /> },
    { id: 'slots',     name: 'Live Map',      icon: <Car size={18} /> },
    { id: 'gate',      name: 'Gate Logs',     icon: <BoomBox size={18} /> },
    { id: 'payment',   name: 'Transactions',  icon: <CreditCard size={18} /> },
    { id: 'camera',    name: 'ALPR Camera',   icon: <Camera size={18} /> },
    { id: 'settings',  name: 'Settings',      icon: <Settings size={18} /> },
  ];

  const bg         = dark ? 'bg-[#0F172A] border-white/5'  : 'bg-white border-gray-100';
  const logo       = dark ? 'text-white'                   : 'text-gray-900';
  const sub        = dark ? 'text-indigo-300/40'           : 'text-gray-400';
  const label      = dark ? 'text-indigo-300/40'           : 'text-gray-400';
  const activeBtn  = dark ? 'bg-gradient-to-r from-indigo-500/80 to-blue-600/80 text-white border border-white/10' : 'bg-gray-900 text-white';
  const inactiveBtn= dark ? 'text-indigo-200/60 hover:text-white hover:bg-white/5' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50';
  const divider    = dark ? 'border-white/5'               : 'border-gray-100';
  const logoutBtn  = dark ? 'text-indigo-200/50 hover:text-rose-400 hover:bg-rose-500/10' : 'text-gray-500 hover:text-red-500 hover:bg-red-50';

  return (
    <div className={`w-56 flex-shrink-0 ${bg} border-r flex flex-col z-20 relative h-full transition-colors duration-300`}>
      {/* Logo */}
      <div className={`px-6 py-6 border-b ${divider}`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${dark ? 'bg-gradient-to-br from-indigo-500 to-blue-600 shadow-[0_0_14px_rgba(99,102,241,0.5)]' : 'bg-gray-900'}`}>
            <ParkingCircle className="text-white" size={18} />
          </div>
          <span className={`text-lg font-black tracking-tight font-outfit ${logo}`}>
            Smart<span className="text-green-500">Park</span>
          </span>
        </div>
        <p className={`text-[11px] font-medium mt-1 ml-[2.6rem] ${sub}`}>Admin Portal</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className={`text-[10px] font-bold uppercase tracking-widest px-3 mb-3 ${label}`}>Menu</p>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 text-sm font-medium overflow-hidden ${
              activeTab === tab.id ? activeBtn : inactiveBtn
            }`}
          >
            {activeTab === tab.id && dark && (
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/80 to-blue-600/80 border border-white/10" />
            )}
            <span className="relative z-10">{tab.icon}</span>
            <span className="relative z-10">{tab.name}</span>
            {activeTab === tab.id && (
              <span className="ml-auto relative z-10 w-1.5 h-1.5 rounded-full bg-green-400" />
            )}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className={`px-3 py-4 border-t ${divider}`}>
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${logoutBtn}`}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
