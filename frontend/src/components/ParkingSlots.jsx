import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, CarFront, UserCheck, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ParkingSlots({ dark }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8080/api/slots');
      if (res.data.success) setSlots(res.data.data);
    } catch {
      setSlots([
        { id: 1, slot_number: 'A1', status: true, type: 'local' },
        { id: 2, slot_number: 'A2', status: false },
        { id: 3, slot_number: 'A3', status: true, type: 'visitor' },
        { id: 4, slot_number: 'A4', status: false },
        { id: 5, slot_number: 'A5', status: false },
        { id: 6, slot_number: 'B1', status: false },
      ]);
    }
    setTimeout(() => setLoading(false), 400);
  };

  useEffect(() => {
    fetchSlots();
    const interval = setInterval(fetchSlots, 5000);
    return () => clearInterval(interval);
  }, []);

  const wrap      = dark ? 'bg-[#0F172A]/70 backdrop-blur-xl border border-white/8' : 'bg-white border border-gray-100 shadow-sm';
  const heading   = dark ? 'text-white'           : 'text-gray-900';
  const sub       = dark ? 'text-indigo-300/50'   : 'text-gray-400';
  const gridBg    = dark ? 'bg-white/5 border-white/10'   : 'bg-gray-50 border-gray-200';
  const syncBtn   = dark
    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'
    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50';
  const legendSub = dark ? 'text-indigo-200/70' : 'text-gray-500';

  return (
    <div className={`rounded-3xl p-8 h-full flex flex-col transition-colors duration-300 ${wrap}`}>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className={`text-2xl font-black tracking-tight font-outfit ${heading}`}>Live Map</h2>
          <p className={`text-sm font-medium mt-1 ${sub}`}>Real-time occupancy status</p>
        </div>
        <button
          onClick={fetchSlots}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-colors disabled:opacity-50 ${syncBtn}`}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      <div className={`flex-1 flex items-center justify-center rounded-2xl border border-dashed p-8 ${gridBg}`}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-10 w-full max-w-4xl">
          {slots.map((slot, index) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.08 }}
              key={slot.id || slot.slot_number}
              className={`relative h-48 rounded-3xl flex flex-col items-center justify-center transition-all duration-500 shadow-sm ${
                slot.status
                  ? dark
                    ? 'bg-gradient-to-br from-indigo-900/40 to-blue-900/40 border-2 border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                    : 'bg-blue-50 border-2 border-blue-200'
                  : dark
                    ? 'bg-white/5 border-2 border-dashed border-emerald-500/50 hover:border-emerald-400 hover:bg-emerald-500/10'
                    : 'bg-white border-2 border-dashed border-emerald-400 hover:bg-emerald-50'
              }`}
            >
              <div className="absolute top-4 left-4">
                <span className={`font-black text-lg font-outfit ${
                  slot.status
                    ? dark ? 'text-indigo-300/50' : 'text-blue-400'
                    : dark ? 'text-emerald-400' : 'text-emerald-500'
                }`}>
                  {slot.slot_number}
                </span>
              </div>

              {slot.status ? (
                <div className="flex flex-col items-center mt-2">
                  <CarFront size={64} strokeWidth={1.5} className={`mb-3 ${dark ? 'text-white' : 'text-blue-500'}`} />
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    slot.type === 'local'
                      ? dark ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-blue-100 text-blue-600 border border-blue-200'
                      : dark ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-purple-100 text-purple-600 border border-purple-200'
                  }`}>
                    {slot.type === 'local' ? <UserCheck size={12} /> : <User size={12} />}
                    {slot.type === 'local' ? 'MEMBER' : 'VISITOR'}
                  </div>
                </div>
              ) : (
                <div className={`flex flex-col items-center gap-2 ${dark ? 'text-emerald-400' : 'text-emerald-500'}`}>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${dark ? 'bg-emerald-500/10' : 'bg-emerald-50'}`}>
                    <CarFront size={24} className="opacity-50" />
                  </div>
                  <span className="font-bold tracking-widest text-sm opacity-90">AVAILABLE</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-8">
        <div className="flex items-center gap-2">
          <div className={`w-4 h-4 rounded border-2 border-dashed ${dark ? 'border-emerald-500/50 bg-white/5' : 'border-emerald-400 bg-white'}`} />
          <span className={`text-sm font-bold ${legendSub}`}>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-4 h-4 rounded border-2 ${dark ? 'border-indigo-500/30 bg-indigo-900/40' : 'border-blue-200 bg-blue-50'}`} />
          <span className={`text-sm font-bold ${legendSub}`}>Occupied</span>
        </div>
      </div>
    </div>
  );
}
