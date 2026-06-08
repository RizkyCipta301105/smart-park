import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Filter, Download, MoreHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

export default function GateActivity() {
  const [logs] = useState([
    { id: 1, type: 'ENTRY', plate: 'L 1234 AB', resident: 'Local Resident', time: '10:23:45 AM', status: 'Success', method: 'RFID' },
    { id: 2, type: 'EXIT', plate: 'W 5678 CD', resident: 'Visitor', time: '09:45:12 AM', status: 'Paid Rp 5.000', method: 'Barcode' },
    { id: 3, type: 'ENTRY', plate: 'B 9999 XX', resident: 'Visitor', time: '09:15:00 AM', status: 'Pending Payment', method: 'Manual' },
    { id: 4, type: 'EXIT', plate: 'L 1234 AB', resident: 'Local Resident', time: '08:30:20 AM', status: 'Success', method: 'RFID' },
  ]);

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl shadow-sm overflow-hidden flex flex-col h-full">
      <div className="px-8 py-6 border-b border-gray-100/50 flex justify-between items-center bg-white/30">
        <div>
          <h2 className="text-xl font-black text-gray-800">Gate Access Logs</h2>
          <p className="text-sm font-medium text-gray-500 mt-1">Real-time monitoring of entry and exit points</p>
        </div>
        
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 shadow-sm transition-colors">
            <Filter size={16} /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 rounded-xl text-sm font-bold text-white hover:bg-gray-800 shadow-sm transition-colors">
            <Download size={16} /> Export
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-x-auto p-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Direction</th>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Vehicle Info</th>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Timestamp</th>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Method</th>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Status</th>
              <th className="px-6 py-4 border-b border-gray-100"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {logs.map((log, i) => (
              <motion.tr 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={log.id} 
                className="hover:bg-white/50 transition-colors group"
              >
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className={`flex items-center gap-2 px-3 py-1.5 w-max rounded-full text-xs font-black tracking-wide ${
                    log.type === 'ENTRY' 
                      ? 'bg-emerald-100/50 text-emerald-600' 
                      : 'bg-rose-100/50 text-rose-600'
                  }`}>
                    {log.type === 'ENTRY' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                    {log.type}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="text-sm font-black text-gray-800">{log.plate}</div>
                  <div className="text-xs font-bold text-gray-400 mt-0.5">{log.resident}</div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="text-sm font-bold text-gray-600">{log.time}</div>
                  <div className="text-xs font-medium text-gray-400">Today</div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-lg">
                    {log.method}
                  </span>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-gray-500">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      log.status.includes('Success') || log.status.includes('Paid') ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} />
                    {log.status}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-right">
                  <button className="text-gray-400 hover:text-gray-900 transition-colors opacity-0 group-hover:opacity-100">
                    <MoreHorizontal size={20} />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Placeholder */}
      <div className="px-8 py-4 border-t border-gray-100/50 bg-white/30 flex justify-between items-center text-sm font-bold text-gray-500">
        <span>Showing 1 to 4 of 128 entries</span>
        <div className="flex gap-2">
          <button className="px-3 py-1 rounded-lg hover:bg-white transition-colors">Prev</button>
          <button className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-600">1</button>
          <button className="px-3 py-1 rounded-lg hover:bg-white transition-colors">2</button>
          <button className="px-3 py-1 rounded-lg hover:bg-white transition-colors">3</button>
          <button className="px-3 py-1 rounded-lg hover:bg-white transition-colors">Next</button>
        </div>
      </div>
    </div>
  );
}
