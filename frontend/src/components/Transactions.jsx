import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CreditCard, QrCode, Search, CheckCircle2, AlertCircle, Clock, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Transactions() {
  const [barcode, setBarcode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [billData, setBillData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('idle');
  const [activeVisitors, setActiveVisitors] = useState([]);

  const fetchActiveVisitors = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/payment/active-visitors');
      if(res.data.success) {
        setActiveVisitors(res.data.data || []);
      }
    } catch(err) {
      console.log(err);
    }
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
      if (res.data.success) {
        setBillData(res.data.data);
      }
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

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full max-w-6xl mx-auto">
      {/* Kiri: Cek Tagihan */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl p-8 shadow-sm h-max">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500">
            <CreditCard size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-800">Cek Tagihan Parkir</h2>
            <p className="text-sm font-medium text-gray-500">Masukkan Barcode Token dari struk Anda</p>
          </div>
        </div>

        <form onSubmit={searchBill} className="space-y-4">
          <div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value.toUpperCase())}
                className="block w-full pl-11 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl text-lg font-black text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white transition-all tracking-widest uppercase"
                placeholder="BARK1234..."
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || !barcode}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 rounded-2xl shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? 'Mencari...' : 'Cari Tagihan'}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-400 font-medium">
            <AlertCircle size={20} /> {error}
          </div>
        )}

        {/* List Kendaraan Masuk */}
        <div className="mt-8 pt-8 border-t border-white/10">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Car size={18} className="text-indigo-400" /> Kendaraan Masuk (Belum Keluar)
          </h3>
          
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
            {(!activeVisitors || activeVisitors.length === 0) ? (
              <p className="text-indigo-300/50 text-sm text-center py-4 bg-white/5 rounded-xl border border-dashed border-white/10">Tidak ada visitor di dalam parkiran.</p>
            ) : (
              activeVisitors.map((v, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setBarcode(v.barcode_token)}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-xl flex justify-between items-center cursor-pointer transition-colors group"
                >
                  <div>
                    <div className="font-bold text-white font-outfit tracking-wider">{v.barcode_token}</div>
                    <div className="text-xs text-indigo-300/70 mt-1">Masuk: {new Date(v.time_in).toLocaleTimeString()}</div>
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

      {/* Kanan: Mockup Gateway QRIS */}
      <AnimatePresence>
        {billData && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden"
          >
            {/* Dekorasi Background */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            
            {billData.status === 'completed' ? (
              <div className="text-center animate-fade-in z-10 flex flex-col items-center">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 size={48} className="text-emerald-500" />
                </div>
                <h3 className="text-2xl font-black text-gray-800 mb-2">Pembayaran Lunas!</h3>
                <p className="text-gray-500 font-medium">Terima kasih. Silakan menuju gerbang keluar (Gate Out) dan scan barcode Anda.</p>
              </div>
            ) : (
              <div className="w-full max-w-sm z-10">
                <div className="text-center mb-8">
                  <p className="text-gray-500 font-medium mb-1">Total Tagihan (Visitor)</p>
                  <h3 className="text-4xl font-black text-gray-900">{formatRupiah(billData.amount)}</h3>
                  <div className="flex items-center justify-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg py-1.5 px-3 w-max mx-auto mt-3 font-bold">
                    <Clock size={16} /> Menunggu Pembayaran
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center mb-8">
                  <QrCode size={160} strokeWidth={1} className="text-gray-800 mb-4" />
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Scan via QRIS / E-Wallet</p>
                </div>

                <button
                  onClick={processPayment}
                  disabled={paymentStatus === 'processing'}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-500/30 transition-all flex justify-center items-center gap-2"
                >
                  {paymentStatus === 'processing' ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Simulasi Bayar Otomatis'
                  )}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
