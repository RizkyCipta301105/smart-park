import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Car, Activity, DollarSign, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function Dashboard() {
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
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.log('Error fetching dashboard stats', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // auto-refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  const formatTimeAgo = (dateStr) => {
    const diff = new Date() - new Date(dateStr);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} mins ago`;
    const hours = Math.floor(mins / 60);
    return `${hours} hours ago`;
  };

  const stats = [
    { title: 'Total Capacity', value: data.total_capacity.toString(), icon: <Car size={24} />, color: 'from-blue-500 to-cyan-400', shadow: 'shadow-cyan-500/30' },
    { title: 'Currently Occupied', value: data.occupied.toString(), icon: <Activity size={24} />, color: 'from-purple-500 to-pink-500', shadow: 'shadow-pink-500/30' },
    { title: 'Available Slots', value: data.available.toString(), icon: <Clock size={24} />, color: 'from-emerald-400 to-teal-500', shadow: 'shadow-teal-500/30' },
    { title: 'Today Revenue', value: formatRupiah(data.today_revenue), icon: <DollarSign size={24} />, color: 'from-amber-400 to-orange-500', shadow: 'shadow-orange-500/30' },
  ];

  return (
    <div className="space-y-8">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-panel rounded-3xl p-6 relative overflow-hidden group">
            {/* Background decoration */}
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${stat.color} rounded-full opacity-20 group-hover:scale-150 group-hover:opacity-30 transition-all duration-500 blur-xl`} />
            
            <div className="flex items-start justify-between relative z-10">
              <div>
                <p className="text-sm font-semibold text-indigo-200/60 mb-1">{stat.title}</p>
                <h3 className="text-4xl font-black text-white tracking-tight font-outfit">{stat.value}</h3>
              </div>
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-lg ${stat.shadow} transform -rotate-6 group-hover:rotate-0 transition-transform`}>
                {stat.icon}
              </div>
            </div>
            
            <div className="mt-4 flex items-center gap-2 text-sm font-medium relative z-10">
              {idx === 1 ? (
                 <span className="text-rose-400 flex items-center"><ArrowUpRight size={16} /> 12%</span>
              ) : idx === 3 ? (
                 <span className="text-emerald-400 flex items-center"><ArrowUpRight size={16} /> 8%</span>
              ) : (
                 <span className="text-indigo-300/50 flex items-center">Real-time</span>
              )}
              <span className="text-indigo-300/30 text-xs">vs last hour</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts/Tables Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Chart Placeholder */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white font-outfit">Activity Overview</h2>
            <select className="bg-white/5 border border-white/10 text-sm font-medium text-indigo-200/70 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500/50 appearance-none">
              <option className="bg-slate-900">Today</option>
              <option className="bg-slate-900">This Week</option>
            </select>
          </div>
          
          {/* Beautiful Skeleton Chart */}
          <div className="h-64 flex items-end justify-between gap-2">
            {[40, 70, 45, 90, 65, 30, 85, 55, 100, 75, 40, 60].map((h, i) => (
              <div key={i} className="w-full bg-white/5 rounded-t-lg relative group overflow-hidden">
                <div 
                  className="absolute bottom-0 w-full bg-gradient-to-t from-indigo-600 to-blue-400 rounded-t-lg transition-all duration-1000 group-hover:from-indigo-400 group-hover:to-blue-300"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Quick Recent Activity */}
        <div className="glass-panel rounded-3xl p-8">
          <h2 className="text-xl font-bold text-white mb-6 font-outfit">Recent Events</h2>
          <div className="space-y-6">
            {data.recent_logs.length === 0 ? (
              <p className="text-sm text-indigo-300/50 italic">No recent activity.</p>
            ) : (
              data.recent_logs.map((log, i) => {
                const color = log.type === 'ENTRY' ? 'bg-emerald-500' : 'bg-rose-500';
                const action = log.type === 'ENTRY' ? 'Entered' : 'Exited';
                const residentType = log.resident_type === 'local' ? '(Member)' : '(Visitor)';
                
                return (
                  <div key={log.id} className="flex gap-4 group">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${color} ring-4 ring-[#0B1120] shadow-[0_0_10px_currentColor] mt-1.5`} />
                      {i !== data.recent_logs.length - 1 && <div className="w-0.5 h-full bg-white/5 mt-2 group-hover:bg-white/10 transition-colors" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-200">{`${log.identifier} ${action} ${residentType}`}</p>
                      <p className="text-xs font-medium text-indigo-300/40 mt-0.5">{formatTimeAgo(log.time)}</p>
                    </div>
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
