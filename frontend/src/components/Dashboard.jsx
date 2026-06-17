import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Car, Activity, DollarSign, Clock, TrendingUp } from 'lucide-react';

export default function Dashboard({ dark }) {
  const [data, setData] = useState({
    total_capacity: 6,
    occupied: 0,
    available: 0,
    today_revenue: 0,
    recent_logs: []
  });

  const fetchData = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/dashboard/stats');
      if (res.data.success) setData(res.data.data);
    } catch (err) {
      console.log('Error fetching dashboard stats', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatRupiah = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

  const formatTimeAgo = (dateStr) => {
    const diff = new Date() - new Date(dateStr);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Baru saja';
    if (mins < 60) return `${mins} menit lalu`;
    return `${Math.floor(mins / 60)} jam lalu`;
  };

  const occupancyPct = data.total_capacity > 0
    ? Math.round((data.occupied / data.total_capacity) * 100) : 0;

  // ── Themed tokens ──────────────────────────────
  const card      = dark
    ? 'bg-[#0F172A]/60 backdrop-blur-md border border-white/8 shadow-[0_4px_30px_rgba(0,0,0,0.2)]'
    : 'bg-white border border-gray-100 shadow-sm';
  const cardText  = dark ? 'text-white'        : 'text-gray-900';
  const cardSub   = dark ? 'text-indigo-300/50': 'text-gray-400';
  const cardSub2  = dark ? 'text-indigo-300/30': 'text-gray-300';
  const barTrack  = dark ? 'bg-white/5'        : 'bg-gray-100';
  const barHover  = dark ? 'hover:bg-indigo-500/70' : 'hover:bg-gray-900';
  const barFill   = dark ? 'bg-gradient-to-t from-indigo-600 to-blue-400' : 'bg-gray-200';
  const tickText  = dark ? 'text-indigo-300/30': 'text-gray-300';
  const selectCls = dark
    ? 'bg-white/5 border border-white/10 text-indigo-200/70 outline-none rounded-lg px-3 py-1.5'
    : 'bg-gray-50 border border-gray-200 text-gray-500 outline-none rounded-lg px-3 py-1.5';
  const divider   = dark ? 'border-white/5'   : 'border-gray-100';

  const stats = [
    {
      title: 'Total Kapasitas', value: data.total_capacity.toString(), sub: 'Slot parkir',
      icon: <Car size={20} />,
      iconBg: dark ? 'bg-blue-500/10 text-blue-400'   : 'bg-blue-50 text-blue-600',
      trend: null,
    },
    {
      title: 'Terisi', value: data.occupied.toString(), sub: `${occupancyPct}% kapasitas`,
      icon: <Activity size={20} />,
      iconBg: dark ? 'bg-orange-500/10 text-orange-400' : 'bg-orange-50 text-orange-500',
      trend: null,
    },
    {
      title: 'Tersedia', value: data.available.toString(), sub: 'Slot kosong',
      icon: <Clock size={20} />,
      iconBg: dark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-green-50 text-green-600',
      trend: null,
    },
    {
      title: 'Pendapatan Hari Ini', value: formatRupiah(data.today_revenue), sub: 'Total transaksi',
      icon: <DollarSign size={20} />,
      iconBg: dark ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-50 text-purple-600',
      trend: '+8%',
    },
  ];

  const barHeights = [40, 70, 45, 90, 65, 30, 85, 55, 100, 75, 40, 60];

  return (
    <div className="space-y-6">

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className={`rounded-2xl p-5 transition-colors duration-300 ${card}`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
                {stat.icon}
              </div>
              {stat.trend && (
                <span className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${dark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-green-50 text-green-600'}`}>
                  <TrendingUp size={11} /> {stat.trend}
                </span>
              )}
            </div>
            <p className={`text-2xl font-black font-outfit tracking-tight ${cardText}`}>{stat.value}</p>
            <p className={`text-xs font-semibold mt-1 ${cardSub}`}>{stat.title}</p>
            <p className={`text-xs mt-0.5 ${cardSub2}`}>{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Occupancy Bar */}
      <div className={`rounded-2xl p-5 transition-colors duration-300 ${card}`}>
        <div className="flex justify-between items-center mb-3">
          <p className={`text-sm font-bold ${cardText}`}>Tingkat Hunian</p>
          <span className={`text-sm font-black ${cardText}`}>{occupancyPct}%</span>
        </div>
        <div className={`w-full h-2.5 rounded-full overflow-hidden ${barTrack}`}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${occupancyPct}%`,
              background: occupancyPct > 80 ? '#EF4444' : occupancyPct > 50 ? '#F59E0B' : '#22C55E'
            }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className={`text-xs ${cardSub}`}>{data.occupied} terisi</span>
          <span className={`text-xs ${cardSub}`}>{data.available} tersedia</span>
        </div>
      </div>

      {/* Chart + Recent Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Bar Chart */}
        <div className={`lg:col-span-2 rounded-2xl p-6 transition-colors duration-300 ${card}`}>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className={`text-base font-bold font-outfit ${cardText}`}>Aktivitas Parkir</h2>
              <p className={`text-xs mt-0.5 ${cardSub}`}>Kendaraan masuk &amp; keluar</p>
            </div>
            <select className={`text-xs font-semibold ${selectCls}`}>
              <option className={dark ? 'bg-slate-900' : ''}>Hari Ini</option>
              <option className={dark ? 'bg-slate-900' : ''}>Minggu Ini</option>
            </select>
          </div>
          <div className="h-48 flex items-end justify-between gap-1.5">
            {barHeights.map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-md cursor-pointer transition-colors duration-200 ${barFill} ${barHover}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-3">
            {['00','02','04','06','08','10','12','14','16','18','20','22'].map(t => (
              <span key={t} className={`text-[10px] flex-1 text-center ${tickText}`}>{t}</span>
            ))}
          </div>
        </div>

        {/* Recent Events */}
        <div className={`rounded-2xl p-6 transition-colors duration-300 ${card}`}>
          <h2 className={`text-base font-bold font-outfit mb-5 ${cardText}`}>Aktivitas Terbaru</h2>
          <div className="space-y-4">
            {data.recent_logs.length === 0 ? (
              <div className="text-center py-8">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 ${dark ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <Activity size={18} className={dark ? 'text-white/20' : 'text-gray-300'} />
                </div>
                <p className={`text-sm ${cardSub}`}>Belum ada aktivitas</p>
              </div>
            ) : (
              data.recent_logs.map((log) => {
                const isEntry = log.type === 'ENTRY';
                return (
                  <div key={log.id} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${isEntry ? 'bg-green-500' : 'bg-red-400'} ${dark && isEntry ? 'shadow-[0_0_8px_rgba(34,197,94,0.6)]' : ''}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${cardText}`}>{log.identifier}</p>
                      <p className={`text-xs ${cardSub}`}>
                        {isEntry ? 'Masuk' : 'Keluar'} · {log.resident_type === 'local' ? 'Member' : 'Pengunjung'}
                      </p>
                    </div>
                    <span className={`text-xs flex-shrink-0 ${cardSub2}`}>{formatTimeAgo(log.time)}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
