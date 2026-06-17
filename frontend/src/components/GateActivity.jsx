import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowDownLeft, ArrowUpRight, Filter, Download, MoreHorizontal, Car, Bike } from 'lucide-react';
import { motion } from 'framer-motion';

function VehicleBadge({ type, dark }) {
  const isMoto = type === 'motorcycle';
  const base = isMoto
    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    : 'bg-sky-500/10 text-sky-400 border-sky-500/20';
  const baseDark = isMoto
    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    : 'bg-sky-500/10 text-sky-400 border-sky-500/20';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${dark ? baseDark : base}`}>
      {isMoto ? <Bike size={12} /> : <Car size={12} />}
      {isMoto ? 'Motor' : 'Mobil'}
    </span>
  );
}

export default function GateActivity({ dark }) {
  const [logs, setLogs] = useState([]);

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/logs');
      if (res.data.success) {
        setLogs(res.data.data.map(log => {
          const date = new Date(log.time);
          return {
            id:          log.id,
            type:        log.type,
            plate:       log.identifier,
            resident:    log.resident_type === 'local' ? 'Member' : 'Visitor',
            vehicleType: log.vehicle_type || 'car',
            time:        date.toLocaleTimeString(),
            dateStr:     date.toLocaleDateString(),
            status:      log.type === 'ENTRY' ? 'Success' : 'Paid',
            method:      'RFID',
          };
        }));
      }
    } catch (err) {}
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  const wrap       = dark ? 'bg-[#0F172A]/70 backdrop-blur-xl border border-white/8' : 'bg-white border border-gray-100 shadow-sm';
  const heading    = dark ? 'text-white'           : 'text-gray-900';
  const sub        = dark ? 'text-indigo-300/50'   : 'text-gray-400';
  const thCls      = dark ? 'text-indigo-300/40 border-white/5' : 'text-gray-400 border-gray-100';
  const trHover    = dark ? 'hover:bg-white/5'     : 'hover:bg-gray-50';
  const divRow     = dark ? 'divide-white/5'       : 'divide-gray-50';
  const plateText  = dark ? 'text-white'           : 'text-gray-900';
  const timeText   = dark ? 'text-indigo-200'      : 'text-gray-700';
  const methodBadge= dark ? 'bg-white/5 text-indigo-300 border-white/10' : 'bg-gray-100 text-gray-600 border-gray-200';
  const footerBg   = dark ? 'bg-white/5 border-white/5 text-indigo-300/50' : 'bg-gray-50 border-gray-100 text-gray-400';
  const filterBtn  = dark ? 'bg-white/5 border-white/10 text-indigo-300 hover:bg-white/10' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50';
  const exportBtn  = dark ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/30' : 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100';
  const pageBtn    = dark ? 'hover:bg-white/10'   : 'hover:bg-gray-100';
  const pageActive = dark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-gray-900 text-white';

  return (
    <div className={`rounded-3xl overflow-hidden flex flex-col h-full transition-colors duration-300 ${wrap}`}>
      {/* Header */}
      <div className={`px-8 py-6 border-b flex justify-between items-center ${dark ? 'border-white/5 bg-white/5' : 'border-gray-100'}`}>
        <div>
          <h2 className={`text-xl font-black font-outfit ${heading}`}>Gate Access Logs</h2>
          <p className={`text-sm font-medium mt-1 ${sub}`}>Real-time monitoring of entry and exit points</p>
        </div>
        <div className="flex gap-3">
          <button className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-colors ${filterBtn}`}>
            <Filter size={16} /> Filter
          </button>
          <button className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-colors ${exportBtn}`}>
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-x-auto p-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              {['Direction', 'Vehicle Info', 'Jenis', 'Timestamp', 'Method', 'Status', ''].map((h, i) => (
                <th key={i} className={`px-6 py-4 text-xs font-black uppercase tracking-widest border-b ${thCls}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className={`divide-y ${divRow}`}>
            {logs.map((log, i) => (
              <motion.tr
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                key={log.id}
                className={`transition-colors group ${trHover}`}
              >
                {/* Direction */}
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

                {/* Vehicle Info */}
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className={`text-sm font-black ${plateText}`}>{log.plate}</div>
                  <div className={`text-xs font-bold mt-0.5 ${sub}`}>{log.resident}</div>
                </td>

                {/* Jenis Kendaraan */}
                <td className="px-6 py-5 whitespace-nowrap">
                  <VehicleBadge type={log.vehicleType} dark={dark} />
                </td>

                {/* Timestamp */}
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className={`text-sm font-bold ${timeText}`}>{log.time}</div>
                  <div className={`text-xs mt-0.5 ${sub}`}>{log.dateStr}</div>
                </td>

                {/* Method */}
                <td className="px-6 py-5 whitespace-nowrap">
                  <span className={`px-3 py-1 text-xs font-bold rounded-lg border ${methodBadge}`}>{log.method}</span>
                </td>

                {/* Status */}
                <td className="px-6 py-5 whitespace-nowrap text-sm font-bold">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      log.status.includes('Success') || log.status.includes('Paid')
                        ? 'bg-emerald-400' : 'bg-amber-400'
                    }`} />
                    <span className={dark ? 'text-indigo-300' : 'text-gray-600'}>{log.status}</span>
                  </div>
                </td>

                {/* More */}
                <td className="px-6 py-5 whitespace-nowrap text-right">
                  <button className={`opacity-0 group-hover:opacity-100 transition-opacity ${dark ? 'text-indigo-300/50 hover:text-indigo-300' : 'text-gray-400 hover:text-gray-700'}`}>
                    <MoreHorizontal size={20} />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className={`px-8 py-4 border-t flex justify-between items-center text-sm font-bold ${footerBg}`}>
        <span>Showing Live Entries</span>
        <div className="flex gap-2">
          <button className={`px-3 py-1 rounded-lg transition-colors ${pageBtn}`}>Prev</button>
          <button className={`px-3 py-1 rounded-lg ${pageActive}`}>1</button>
          <button className={`px-3 py-1 rounded-lg transition-colors ${pageBtn}`}>Next</button>
        </div>
      </div>
    </div>
  );
}
