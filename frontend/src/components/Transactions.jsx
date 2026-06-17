import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CreditCard, QrCode, Search, CheckCircle2, AlertCircle, Clock, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Transactions({ dark }) {
  const [barcode, setBarcode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [billData, setBillData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('idle');
  const [activeVisitors, setActiveVisitors] = useState([]);

  const fetchActiveVisitors = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/payment/active-visitors');
      if (res.data.success) setActiveVisitors(res.data.data || []);
    } catch (err) {}
  };

  useEffect(() => {
    fetchActiveVisitors();
    const interval = setInterval(fetchActiveVisitors, 5000);
    return () => clearInterval(interval);
  }, []);

  const searchBill = async (e) => {
    e.preventDefault();
    if (!barcode) return;
    setLoading(true);
    setError('');
    setBillData(null);
    setPaymentStatus('idle');
    try {
      const res = await axios.post('http://localhost:8080/api/payment/verify', { barcode_token: barcode });
      if (res.data.success) setBillData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Token tidak ditemukan atau Server mati.');
    }
    setLoading(false);
  };

  const processPayment = async () => {
    setPaymentStatus('processing');
    try {
      const res = await axios.post('http://localhost:8080/api/payment/confirm', { barcode_token: barcode });
      if (res.data.success) {
        setPaymentStatus('success');
        setBillData({ ...billData, status: 'completed' });
      }
    } catch (err) {
      setError('Gagal memproses pembayaran.');
      setPaymentStatus('idle');
    }
  };

  const formatRupiah = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

  // tokens
  const card     = dark ? 'bg-[#0F172A]/70 backdrop-blur-xl border border-white/8' : 'bg-white border border-gray-100 shadow-sm';
  const heading  = dark ? 'text-white' : 'text-gray-800';
  const sub      = dark ? 'text-indigo-300/50' : 'text-gray-500';
  const inputCls = dark
    ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:ring-indigo-500/50 focus:bg-white/10'
    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-indigo-500/50 focus:bg-white';
  const divider  = dark ? 'border-white/10' : 'border-gray-100';
  const listItem = dark
    ? 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
    : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-800';
  const emptyTxt = dark ? 'text-indigo-300/50 border-white/10 bg-white/5' : 'text-gray-400 border-gray-200 bg-gray-50';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full max-w-6xl mx-auto">
      {/* Kiri: Cek Tagihan */}
      <div className={`rounded-3xl p-8 h-max transition-colors duration-300 ${card}`}>
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${dark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-500'}`}>
            <CreditCard size={24} />
          </div>
          <div>
            <h2 className={`text-xl font-black ${heading}`}>Cek Tagihan Parkir</h2>
            <p className={`text-sm font-medium ${sub}`}>Masukkan Barcode Token dari struk Anda</p>
          </div>
        </div>

        <form onSubmit={searchBill} className="space-y-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className={`h-5 w-5 ${dark ? 'text-gray-500' : 'text-gray-400'}`} />
            </div>
            <input
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value.toUpperCase())}
              className={`block w-full pl-11 pr-4 py-4 border rounded-2xl text-lg font-black focus:outline-none focus:ring-2 transition-all tracking-widest uppercase ${inputCls}`}
              placeholder="BARK1234..."
            />
          </div>
          <button
            type="submit"
            disabled={loading || !barcode}
            className={`w-full font-bold py-4 rounded-2xl shadow-lg transition-all disabled:opacity-50 ${dark ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-gray-900 hover:bg-gray-800 text-white'}`}
          >
            {loading ? 'Mencari...' : 'Cari Tagihan'}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-400 font-medium">
            <AlertCircle size={20} /> {error}
          </div>
        )}

        <div className={`mt-8 pt-8 border-t ${divider}`}>
          <h3 className={`text-base font-bold mb-4 flex items-center gap-2 ${heading}`}>
            <Car size={18} className={dark ? 'text-indigo-400' : 'text-gray-500'} />
            Kendaraan Masuk (Belum Keluar)
          </h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {(!activeVisitors || activeVisitors.length === 0) ? (
              <p className={`text-sm text-center py-4 rounded-xl border border-dashed ${emptyTxt}`}>
                Tidak ada visitor di dalam parkiran.
              </p>
            ) : (
              activeVisitors.map((v, idx) => (
                <div
                  key={idx}
                  onClick={() => setBarcode(v.barcode_token)}
                  className={`border p-4 rounded-xl flex justify-between items-center cursor-pointer transition-colors ${listItem}`}
                >
                  <div>
                    <div className={`font-bold font-outfit tracking-wider ${heading}`}>{v.barcode_token}</div>
                    <div className={`text-xs mt-1 ${sub}`}>Masuk: {new Date(v.time_in).toLocaleTimeString()}</div>
                  </div>
                  <div className="text-emerald-400 font-bold text-sm bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                    Pilih
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Kanan: QRIS */}
      <AnimatePresence>
        {billData && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-300 ${card}`}
          >
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

            {billData.status === 'completed' ? (
              <div className="text-center z-10 flex flex-col items-center">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 size={48} className="text-emerald-500" />
                </div>
                <h3 className={`text-2xl font-black mb-2 ${heading}`}>Pembayaran Lunas!</h3>
                <p className={sub}>Terima kasih. Silakan menuju gerbang keluar dan scan barcode Anda.</p>
              </div>
            ) : (
              <div className="w-full max-w-sm z-10">
                <div className="text-center mb-8">
                  <p className={`font-medium mb-1 ${sub}`}>Total Tagihan (Visitor)</p>
                  <h3 className={`text-4xl font-black ${heading}`}>{formatRupiah(billData.amount)}</h3>
                  <div className="flex items-center justify-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg py-1.5 px-3 w-max mx-auto mt-3 font-bold">
                    <Clock size={16} /> Menunggu Pembayaran
                  </div>
                </div>

                <div className={`p-6 rounded-3xl border flex flex-col items-center mb-8 ${dark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100 shadow-sm'}`}>
                  <QrCode size={160} strokeWidth={1} className={dark ? 'text-white mb-4' : 'text-gray-800 mb-4'} />
                  <p className={`text-xs font-bold uppercase tracking-widest text-center ${sub}`}>Scan via QRIS / E-Wallet</p>
                </div>

                <button
                  onClick={processPayment}
                  disabled={paymentStatus === 'processing'}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex justify-center items-center gap-2"
                >
                  {paymentStatus === 'processing' ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Simulasi Bayar Otomatis'}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
