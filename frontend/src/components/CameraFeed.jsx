import React, { useState, useEffect } from 'react';
import { Camera, Maximize, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CameraFeed() {
  const [isDetecting, setIsDetecting] = useState(true);
  const [plate, setPlate] = useState('L 1234 AB');

  // Simulate YOLO bounding box animation
  useEffect(() => {
    const interval = setInterval(() => {
      setIsDetecting((prev) => !prev);
      if (Math.random() > 0.5) {
        setPlate(Math.random() > 0.5 ? 'L 1234 AB' : 'W 5678 CD');
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Main Camera View */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Camera size={24} className="text-indigo-500" /> Gate 1 Camera (ALPR)
            </h2>
            <div className="flex items-center gap-2 text-xs font-bold bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              LIVE
            </div>
          </div>

          <div className="relative aspect-video bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-inner group">
            {/* Fake Camera Feed Background */}
            <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center mix-blend-luminosity" />
            
            {/* Scan Line Animation */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <div className="w-full h-full bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
            </div>

            {/* YOLO Bounding Box Overlay */}
            {isDetecting && (
              <motion.div 
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-24 border-2 border-emerald-400 bg-emerald-400/10 flex flex-col justify-end p-1"
              >
                <div className="bg-emerald-400 text-gray-900 text-[10px] font-black px-1 w-max">
                  vehicle: 98%
                </div>
              </motion.div>
            )}

            {isDetecting && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute top-[55%] left-1/2 transform -translate-x-1/2 w-24 h-8 border border-rose-500 bg-rose-500/20 flex flex-col justify-end"
              >
                <div className="bg-rose-500 text-white text-[10px] font-black px-1 w-max -mt-4">
                  plate: {plate}
                </div>
              </motion.div>
            )}

            <button className="absolute bottom-4 right-4 p-2 bg-black/50 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80">
              <Maximize size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Detection Results / ML Status */}
      <div className="flex flex-col gap-6">
        <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            Detection Log
          </h3>
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 flex flex-col gap-2">
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Latest Detection</div>
              <div className="text-3xl font-black text-indigo-700 font-mono tracking-widest">{plate}</div>
              <div className="flex items-center gap-2 text-sm text-indigo-600 mt-2">
                <AlertCircle size={16} /> Confidence: 94.2%
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl p-6 shadow-sm flex-1">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            Model Status
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Model</span>
              <span className="font-bold text-gray-800">YOLOv8-ALPR</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Inference Time</span>
              <span className="font-bold text-emerald-600">42ms</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Device</span>
              <span className="font-bold text-gray-800">Edge TPU</span>
            </div>
          </div>
          
          <button className="w-full mt-8 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
            <RefreshCw size={16} /> Restart Inference
          </button>
        </div>
      </div>
    </div>
  );
}
