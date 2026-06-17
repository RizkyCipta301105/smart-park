import React, { useState, useEffect } from 'react';
import { Camera, Maximize, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CameraFeed({ dark }) {
  const [isDetecting, setIsDetecting] = useState(true);
  const [plate, setPlate] = useState('L 1234 AB');

  useEffect(() => {
    const interval = setInterval(() => {
      setIsDetecting(prev => !prev);
      if (Math.random() > 0.5) setPlate(Math.random() > 0.5 ? 'L 1234 AB' : 'W 5678 CD');
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const card    = dark ? 'bg-[#0F172A]/70 backdrop-blur-xl border border-white/8' : 'bg-white border border-gray-100 shadow-sm';
  const heading = dark ? 'text-white'        : 'text-gray-800';
  const sub     = dark ? 'text-indigo-300/50': 'text-gray-500';
  const rowItem = dark ? 'text-indigo-200'   : 'text-gray-700';
  const rowVal  = dark ? 'text-white font-bold' : 'text-gray-900 font-bold';
  const btnCls  = dark
    ? 'bg-white/5 border border-white/10 text-indigo-300 hover:bg-white/10'
    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Camera */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className={`rounded-3xl p-6 transition-colors duration-300 ${card}`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className={`text-lg font-bold flex items-center gap-2 ${heading}`}>
              <Camera size={22} className={dark ? 'text-indigo-400' : 'text-indigo-500'} />
              Gate 1 Camera (ALPR)
            </h2>
            <div className="flex items-center gap-2 text-xs font-bold bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </div>
          </div>

          <div className="relative aspect-video bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-inner group">
            <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center mix-blend-luminosity" />
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <div className="w-full h-full bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
            </div>

            {isDetecting && (
              <motion.div
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-24 border-2 border-emerald-400 bg-emerald-400/10 flex flex-col justify-end p-1"
              >
                <div className="bg-emerald-400 text-gray-900 text-[10px] font-black px-1 w-max">vehicle: 98%</div>
              </motion.div>
            )}
            {isDetecting && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute top-[55%] left-1/2 transform -translate-x-1/2 w-24 h-8 border border-rose-500 bg-rose-500/20 flex flex-col justify-end"
              >
                <div className="bg-rose-500 text-white text-[10px] font-black px-1 w-max -mt-4">plate: {plate}</div>
              </motion.div>
            )}

            <button className="absolute bottom-4 right-4 p-2 bg-black/50 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80">
              <Maximize size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Detection + Model Status */}
      <div className="flex flex-col gap-6">
        <div className={`rounded-3xl p-6 transition-colors duration-300 ${card}`}>
          <h3 className={`text-base font-bold mb-4 ${heading}`}>Detection Log</h3>
          <div className={`p-4 rounded-2xl flex flex-col gap-2 ${dark ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-indigo-50 border border-indigo-100'}`}>
            <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Latest Detection</div>
            <div className={`text-3xl font-black font-mono tracking-widest ${dark ? 'text-indigo-300' : 'text-indigo-700'}`}>{plate}</div>
            <div className={`flex items-center gap-2 text-sm mt-2 ${dark ? 'text-indigo-400' : 'text-indigo-600'}`}>
              <AlertCircle size={16} /> Confidence: 94.2%
            </div>
          </div>
        </div>

        <div className={`rounded-3xl p-6 flex-1 transition-colors duration-300 ${card}`}>
          <h3 className={`text-base font-bold mb-4 ${heading}`}>Model Status</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className={sub}>Model</span>
              <span className={rowVal}>YOLOv8-ALPR</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className={sub}>Inference Time</span>
              <span className="font-bold text-emerald-500">42ms</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className={sub}>Device</span>
              <span className={rowVal}>Edge TPU</span>
            </div>
          </div>
          <button className={`w-full mt-8 py-3 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 ${btnCls}`}>
            <RefreshCw size={16} /> Restart Inference
          </button>
        </div>
      </div>
    </div>
  );
}
