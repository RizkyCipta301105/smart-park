import React, { useState } from 'react';
import { User, Shield, Save, Upload } from 'lucide-react';

export default function Settings({ user, dark }) {
  const [formData, setFormData] = useState({
    name: user?.name || 'Admin Utama',
    email: user?.email || 'admin@smartpark.com',
    currentPassword: '',
    newPassword: '',
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const card     = dark ? 'bg-[#0F172A]/70 backdrop-blur-xl border border-white/8' : 'bg-white border border-gray-100 shadow-sm';
  const heading  = dark ? 'text-white'         : 'text-gray-800';
  const sub      = dark ? 'text-indigo-300/50'  : 'text-gray-500';
  const label    = dark ? 'text-indigo-300/50'  : 'text-gray-500';
  const inputCls = dark
    ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:ring-indigo-500/50 focus:bg-white/10'
    : 'bg-gray-50 border-gray-200 text-gray-900 focus:ring-indigo-500/50 focus:bg-white';
  const divider  = dark ? 'border-white/10'    : 'border-gray-100';

  return (
    <div className="max-w-3xl mx-auto space-y-8 w-full">
      <div className={`rounded-3xl overflow-hidden transition-colors duration-300 ${card}`}>
        <div className="p-8 md:p-10">
          <div className="flex flex-col md:flex-row gap-10">

            {/* Avatar */}
            <div className="flex flex-col items-center gap-4">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-4xl font-black shadow-xl relative group cursor-pointer">
                {formData.name.charAt(0)}
                <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Upload size={24} className="text-white" />
                </div>
              </div>
              <div className="text-center">
                <h3 className={`font-bold ${heading}`}>{formData.name}</h3>
                <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mt-1">{user?.role || 'Admin'}</p>
              </div>
            </div>

            {/* Form */}
            <div className="flex-1 space-y-8">
              <section>
                <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${heading}`}>
                  <User size={20} className={dark ? 'text-indigo-400' : 'text-indigo-500'} />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: 'Full Name', name: 'name', type: 'text' },
                    { label: 'Email Address', name: 'email', type: 'email' },
                  ].map(f => (
                    <div key={f.name}>
                      <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ml-1 ${label}`}>{f.label}</label>
                      <input
                        type={f.type}
                        name={f.name}
                        value={formData[f.name]}
                        onChange={handleChange}
                        className={`block w-full px-4 py-3 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 transition-all ${inputCls}`}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <hr className={divider} />

              <section>
                <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${heading}`}>
                  <Shield size={20} className={dark ? 'text-purple-400' : 'text-purple-500'} />
                  Security
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: 'Current Password', name: 'currentPassword' },
                    { label: 'New Password', name: 'newPassword' },
                  ].map(f => (
                    <div key={f.name}>
                      <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ml-1 ${label}`}>{f.label}</label>
                      <input
                        type="password"
                        name={f.name}
                        value={formData[f.name]}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className={`block w-full px-4 py-3 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 transition-all ${inputCls}`}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <div className="flex justify-end pt-4">
                <button className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-lg transition-all ${dark ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-gray-900 hover:bg-gray-800 text-white'}`}>
                  <Save size={18} /> Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
