import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function LandingPage({ onGoToLogin }) {
  return (
    <div className="min-h-screen bg-[#c8cdd4] font-sans text-gray-900 overflow-x-hidden">

      <div className="max-w-[1100px] mx-auto px-5 pt-5 pb-10">

        {/* White card: nav + hero */}
        <div className="bg-white rounded-[2rem] overflow-hidden mb-5">

          {/* Navigation */}
          <nav className="px-8 py-5 flex justify-between items-center">
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black tracking-tighter">Park<span className="font-light">Pro</span></span>
              <span className="text-[8px] text-gray-400 tracking-widest uppercase font-light mt-0.5">Parkkontrolle &amp; Management</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium">
              <a href="#" className="border-b-2 border-green-500 pb-0.5 text-gray-900">Beranda</a>
              <a href="#" className="text-gray-500 hover:text-black transition-colors">Layanan</a>
              <a href="#" className="text-gray-500 hover:text-black transition-colors">Klaim Penggantian Biaya?</a>
            </div>
            <button
              onClick={onGoToLogin}
              className="px-5 py-2.5 rounded-full border-2 border-green-500 text-green-600 font-bold text-sm hover:bg-green-50 transition-colors"
            >
              Minta Penawaran
            </button>
          </nav>

          {/* Hero */}
          <div className="relative w-full overflow-hidden" style={{ height: '460px' }}>

            {/* Background image — full cover */}
            <img
              src="/hero_parking.png"
              alt="Parkir"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />

            {/* WHITE STAIRCASE OVERLAY — top-left corner */}
            <div className="absolute top-0 left-0 z-10 flex flex-col items-start">

              {/* Step 1: Heading block — wider */}
              <div
                className="bg-white pl-10 pt-10 pr-16 pb-3"
                style={{ borderBottomRightRadius: '3rem' }}
              >
                <h1 className="text-[3.8rem] md:text-[5rem] font-semibold tracking-tight leading-[1.05] text-gray-900 whitespace-nowrap">
                  Bisnis Lancar.<br />
                  Parkir Terjamin.
                </h1>
              </div>

              {/* Step 2: Description + buttons block — narrower */}
              <div
                className="bg-white pl-10 pt-5 pr-10 pb-10 relative"
                style={{ borderBottomRightRadius: '3rem', width: '430px' }}
              >
                <p className="text-gray-400 text-[13px] leading-relaxed mb-7">
                  Solusi profesional untuk parkir liar dan jangka panjang,
                  memastikan pelanggan Anda selalu tiba dengan nyaman.
                  Dengan teknologi canggih dan tim berdedikasi, kami
                  menghilangkan masalah parkir Anda.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={onGoToLogin}
                    className="bg-[#22C55E] text-white px-7 py-3 rounded-full font-bold text-sm hover:bg-green-600 transition-colors"
                  >
                    Penawaran
                  </button>
                  <button className="border-2 border-[#22C55E] text-[#22C55E] px-7 py-3 rounded-full font-bold text-sm hover:bg-green-50 transition-colors bg-white">
                    Info Lanjut
                  </button>
                </div>

                {/* Concave corner: right side of step 2 */}
                <svg
                  className="absolute top-0 right-0 translate-x-full text-white"
                  style={{ width: '52px', height: '52px' }}
                  viewBox="0 0 52 52" fill="currentColor"
                >
                  <path d="M0,0 L52,0 A52,52 0 0,0 0,52 Z" />
                </svg>
              </div>

            </div>
          </div>
        </div>

        {/* Cards — overlap hero slightly */}
        <div className="grid grid-cols-3 gap-5 -mt-16 relative z-20">

          {/* Card 1 */}
          <div className="bg-white rounded-[1.5rem] p-3 flex flex-col group cursor-pointer shadow-md hover:shadow-lg transition-all">
            <div className="w-full h-[195px] rounded-[1rem] overflow-hidden mb-3">
              <img src="/card_privat.png" alt="Pribadi" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            </div>
            <div className="px-3 pb-2 flex justify-between items-center">
              <span className="font-medium text-lg text-gray-900">Pribadi</span>
              <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                <ArrowRight size={16} className="text-gray-600" />
              </div>
            </div>
          </div>

          {/* Card 2 — green, elevated */}
          <div
            className="bg-[#22C55E] rounded-[1.5rem] p-3 flex flex-col group cursor-pointer shadow-2xl"
            style={{ transform: 'translateY(-20px)' }}
          >
            <div className="w-full h-[195px] rounded-[1rem] overflow-hidden mb-3">
              <img src="/card_verwaltung.png" alt="Pengelolaan" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            </div>
            <div className="px-3 pb-2 flex justify-between items-center text-white">
              <span className="font-medium text-lg">Pengelolaan</span>
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <ArrowRight size={16} className="text-white" />
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-[1.5rem] p-3 flex flex-col group cursor-pointer shadow-md hover:shadow-lg transition-all">
            <div className="w-full h-[195px] rounded-[1rem] overflow-hidden mb-3">
              <img src="/card_genossenschaft.png" alt="Koperasi" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            </div>
            <div className="px-3 pb-2 flex justify-between items-center">
              <span className="font-medium text-lg text-gray-900">Koperasi</span>
              <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                <ArrowRight size={16} className="text-gray-600" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
