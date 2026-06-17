import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login({ onLogin, onBack }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate API call for login
    setTimeout(() => {
      // Validate credentials
      if (email === 'admin@smartpark.com' && password === 'admin123') {
        onLogin({ email, name: 'Admin Utama', role: 'admin' });
      } else if (email === 'petugas@smartpark.com' && password === 'petugas123') {
        onLogin({ email, name: 'Petugas Parkir 1', role: 'petugas' });
      } else {
        setError('Invalid email or password! Please check again.');
        setIsLoading(false);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B1120] relative overflow-hidden selection:bg-indigo-500/30">
      {/* Overlay Gradient for better readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1120]/30 via-transparent to-[#0B1120]/80 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        <div className="glass-panel rounded-[2rem] p-10 relative z-10">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-indigo-300/60 hover:text-indigo-300 text-xs font-semibold mb-6 transition-colors"
            >
              <ArrowLeft size={14} /> Kembali ke Beranda
            </button>
          )}
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)] mb-6">
              <ShieldCheck className="text-white" size={36} />
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white font-outfit">
              Welcome to Smart<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-500">Park</span>
            </h1>
            <p className="text-sm font-medium text-indigo-200/60 mt-2">Sign in to access the control panel</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-rose-500/10 text-rose-400 text-sm font-bold p-3 rounded-xl border border-rose-500/20 text-center animate-fade-in">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-indigo-300/70 uppercase tracking-wider mb-2 ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-indigo-300/40 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder-indigo-200/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white/10 transition-all"
                  placeholder="admin@smartpark.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-indigo-300/70 uppercase tracking-wider mb-2 ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-indigo-300/40 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-sm font-medium text-white placeholder-indigo-200/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white/10 transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between mt-2 mb-6">
              <div className="flex items-center">
                <input id="remember-me" type="checkbox" className="h-4 w-4 bg-white/5 border-white/10 text-indigo-500 focus:ring-indigo-500/50 rounded" />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-indigo-200/70 font-medium">
                  Remember me
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.3)] text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-[#0B1120] transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <p className="text-xs font-semibold text-indigo-300/50 mb-3">
              <span>Demo Accounts</span>
            </p>
            <div className="flex justify-center gap-4 text-xs">
              <div className="text-left bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/20 w-1/2">
                <p className="font-bold text-indigo-400 mb-1">Admin</p>
                <p className="text-indigo-200/70"><span className="font-mono">admin@smartpark.com</span></p>
                <p className="text-indigo-200/70">Pass: <span className="font-mono text-white">admin123</span></p>
              </div>
              <div className="text-left bg-blue-500/10 p-3 rounded-xl border border-blue-500/20 w-1/2">
                <p className="font-bold text-blue-400 mb-1">Petugas</p>
                <p className="text-indigo-200/70"><span className="font-mono">petugas@smartpark.com</span></p>
                <p className="text-indigo-200/70">Pass: <span className="font-mono text-white">petugas123</span></p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
