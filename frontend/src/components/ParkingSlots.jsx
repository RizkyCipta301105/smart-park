import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, CarFront, UserCheck, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ParkingSlots() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      // Coba fetch dari backend asli
      const res = await axios.get('http://localhost:8080/api/slots');
      if (res.data.success) {
        setSlots(res.data.data);
      }
    } catch (error) {
      console.log("Backend offline, using fallback data...");
      // Fallback data jika backend mati
      setSlots([
        { id: 1, slot_number: 'A1', status: true, type: 'local' },
        { id: 2, slot_number: 'A2', status: false },
        { id: 3, slot_number: 'A3', status: true, type: 'visitor' },
        { id: 4, slot_number: 'A4', status: false },
        { id: 5, slot_number: 'A5', status: false },
        { id: 6, slot_number: 'B1', status: false },
      ]);
    }
    setTimeout(() => setLoading(false), 600); // add slight delay for smooth UI
  };

  useEffect(() => {
    fetchSlots();
    // Auto refresh setiap 5 detik
    const interval = setInterval(fetchSlots, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl shadow-sm p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Live Map</h2>
          <p className="text-sm font-medium text-gray-500 mt-1">Real-time occupancy status</p>
        </div>
        
        <button 
          onClick={fetchSlots} 
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>
      
      <div className="flex-1 flex items-center justify-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 p-8">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-10 w-full max-w-4xl">
          {slots.map((slot, index) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              key={slot.id || slot.slot_number}
              className={`relative h-48 rounded-3xl flex flex-col items-center justify-center transition-all duration-500 shadow-sm ${
                slot.status 
                  ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-gray-700 shadow-gray-900/20' 
                  : 'bg-white border-2 border-dashed border-emerald-300 hover:border-emerald-400 hover:bg-emerald-50/50'
              }`}
            >
              {/* Slot Identifier Label */}
              <div className="absolute top-4 left-4">
                <span className={`font-black text-lg ${slot.status ? 'text-gray-400' : 'text-emerald-500'}`}>
                  {slot.slot_number}
                </span>
              </div>
              
              {slot.status ? (
                <div className="flex flex-col items-center mt-2 animate-fade-in">
                  <CarFront size={64} strokeWidth={1.5} className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] mb-3" />
                  
                  {/* Badge Resident / Visitor */}
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-inner ${
                    slot.type === 'local' 
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' 
                      : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  }`}>
                    {slot.type === 'local' ? <UserCheck size={12} /> : <User size={12} />}
                    {slot.type === 'local' ? 'MEMBER' : 'VISITOR'}
                  </div>
                </div>
              ) : (
                <div className="text-emerald-500 flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                    <CarFront size={24} className="opacity-50" />
                  </div>
                  <span className="font-bold tracking-widest text-sm opacity-80">AVAILABLE</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-8 flex items-center justify-center gap-8">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-dashed border-emerald-300 bg-white"></div>
          <span className="text-sm font-bold text-gray-600">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-gray-700 bg-gray-900"></div>
          <span className="text-sm font-bold text-gray-600">Occupied</span>
        </div>
      </div>
    </div>
  );
}
