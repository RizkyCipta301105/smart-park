import React, { useEffect, useRef, useState } from 'react';

export default function VantaBackground({ children }) {
  const vantaRef = useRef(null);
  const [vantaEffect, setVantaEffect] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorScript, setErrorScript] = useState(false);

  useEffect(() => {
    let scriptThree = null;
    let scriptVanta = null;

    const initVanta = () => {
      if (!vantaRef.current) return;

      try {
        if (window.VANTA && window.VANTA.NET && window.THREE) {
          if (vantaEffect) vantaEffect.destroy();

          const effect = window.VANTA.NET({
            el: vantaRef.current,
            THREE: window.THREE,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.0,
            minWidth: 200.0,
            scale: 1.0,
            scaleMobile: 1.0,
            color: 0x00E5FF,
            backgroundColor: 0x0a0a0a,
            points: 12.0,
            maxDistance: 19.0,
            spacing: 16.0,
            showDots: true,
          });

          setVantaEffect(effect);
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Vanta initialization failed: ', err);
        setErrorScript(true);
        setIsLoading(false);
      }
    };

    const loadScripts = async () => {
      try {
        if (!window.THREE) {
          scriptThree = document.createElement('script');
          scriptThree.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r121/three.min.js';
          scriptThree.async = true;
          document.head.appendChild(scriptThree);
          await new Promise((resolve) => { scriptThree.onload = resolve; });
        }

        if (!window.VANTA || !window.VANTA.NET) {
          scriptVanta = document.createElement('script');
          scriptVanta.src = 'https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.net.min.js';
          scriptVanta.async = true;
          document.head.appendChild(scriptVanta);
          await new Promise((resolve) => { scriptVanta.onload = resolve; });
        }

        initVanta();
      } catch (err) {
        console.error('Failed to load Vanta/Three script resources', err);
        setErrorScript(true);
        setIsLoading(false);
      }
    };

    loadScripts();

    return () => {
      if (vantaEffect) {
        try { vantaEffect.destroy(); } catch (e) { /* ignore */ }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (vantaEffect && typeof vantaEffect.resize === 'function') {
        vantaEffect.resize();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [vantaEffect]);

  return (
    <div
      ref={vantaRef}
      className="relative w-full overflow-hidden transition-all duration-700 min-h-[580px] md:min-h-[640px] flex items-center justify-center border-b border-zinc-800"
      id="vanta-container"
    >
      {/* Dark overlay bleed */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle at center, transparent 30%, #0a0a0add 90%)' }}
      />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[#0a0a0a] to-transparent pointer-events-none" />

      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 z-20">
          <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-zinc-500 font-mono text-xs tracking-wider">CONNECTING TO NEURAL MESH BACKGROUND...</p>
        </div>
      )}

      {errorScript && (
        <div className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-center p-4 text-center z-10">
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'linear-gradient(to right, #80808012 1px, transparent 1px), linear-gradient(to bottom, #80808012 1px, transparent 1px)', backgroundSize: '24px 24px' }}
          />
          <p className="text-amber-500 font-mono text-sm mb-1">⚠️ WEBGL / VANTA BACKGROUND SAFE-FALLBACK ACTIVE</p>
          <p className="text-zinc-500 font-mono text-xs">Aplikasi berjalan lancar tanpa kendala visual.</p>
        </div>
      )}

      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}
