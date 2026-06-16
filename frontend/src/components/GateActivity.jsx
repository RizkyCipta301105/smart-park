import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowDownLeft, ArrowUpRight, Filter, Download, MoreHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

export default function GateActivity() {
  const [logs, setLogs] = useState([]);
  
  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/logs');
      if(res.data.success) {
        // Format data to match UI
        const formatted = res.data.data.map(log => {
          const date = new Date(log.time);
          return {
            id: log.id,
            type: log.type,
            plate: log.identifier,
            resident: log.resident_type === 'local' ? 'Member' : 'Visitor',
            time: date.toLocaleTimeString(),
            dateStr: date.toLocaleDateString(),
            status: log.type === 'ENTRY' ? 'Success' : 'Paid',
            method: 'RFID'
          };
        });
        setLogs(formatted);
      }
    } catch(err) {
      console.log("Error fetching logs");
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-panel rounded-3xl shadow-sm overflow-hidden flex flex-col h-full">
      <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-white/5">
        <div>
          <h2 className="text-xl font-black text-white font-outfit">Gate Access Logs</h2>
          <p className="text-sm font-medium text-indigo-300/50 mt-1">Real-time monitoring of entry and exit points</p>
        </div>
        
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-sm font-bold text-indigo-300 hover:bg-white/10 transition-colors">
            <Filter size={16} /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-500/20 rounded-xl text-sm font-bold text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors">
            <Download size={16} /> Export
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-x-auto p-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="px-6 py-4 text-xs font-black text-indigo-300/50 uppercase tracking-widest border-b border-white/5">Direction</th>
              <th className="px-6 py-4 text-xs font-black text-indigo-300/50 uppercase tracking-widest border-b border-white/5">Vehicle Info</th>
              <th className="px-6 py-4 text-xs font-black text-indigo-300/50 uppercase tracking-widest border-b border-white/5">Timestamp</th>
              <th className="px-6 py-4 text-xs font-black text-indigo-300/50 uppercase tracking-widest border-b border-white/5">Method</th>
              <th className="px-6 py-4 text-xs font-black text-indigo-300/50 uppercase tracking-widest border-b border-white/5">Status</th>
              <th className="px-6 py-4 border-b border-white/5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {logs.map((log, i) => (
              <motion.tr 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={log.id} 
                className="hover:bg-white/5 transition-colors group"
              >
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className={`flex items-center gap-2 px-3 py-1.5 w-max rounded-full text-xs font-black tracking-wide ${
                    log.type === 'ENTRY' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}>
                    {log.type === 'ENTRY' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                    {log.type}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="text-sm font-black text-white">{log.plate}</div>
                  <div className="text-xs font-bold text-indigo-300/50 mt-0.5">{log.resident}</div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="text-sm font-bold text-indigo-200">{log.time}</div>
                  <div className="text-xs font-medium text-indigo-300/50">{log.dateStr}</div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <span className="px-3 py-1 bg-white/5 text-indigo-300 text-xs font-bold rounded-lg border border-white/10">
                    {log.method}
                  </span>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-indigo-300">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      log.status.includes('Success') || log.status.includes('Paid') ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                    }`} />
                    {log.status}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-right">
                  <button className="text-indigo-300/50 hover:text-indigo-300 transition-colors opacity-0 group-hover:opacity-100">
                    <MoreHorizontal size={20} />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Placeholder */}
      <div className="px-8 py-4 border-t border-white/5 bg-white/5 flex justify-between items-center text-sm font-bold text-indigo-300/50">
        <span>Showing Live Entries</span>
        <div className="flex gap-2">
          <button className="px-3 py-1 rounded-lg hover:bg-white/10 transition-colors">Prev</button>
          <button className="px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-400">1</button>
          <button className="px-3 py-1 rounded-lg hover:bg-white/10 transition-colors">Next</button>
        </div>
      </div>
    </div>
  );
}
