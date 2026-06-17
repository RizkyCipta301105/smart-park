import { useState, useEffect, useRef } from 'react';
import { 
  Gauge, Cpu, Layers, Video, ShieldCheck, MapPin, Binary, 
  Workflow, Terminal, ArrowRight, Lock, Unlock, Wifi, WifiOff, 
  CheckCircle2, AlertTriangle, Info, XCircle, Settings, User, 
  Globe, Code2, Play, Square, Trash2, Download, RefreshCw, 
  PlayCircle, PauseCircle, Radio, Database, Activity, Menu, X, Eye, FileCode2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import VantaBackground from './VantaBackground';
import { INITIAL_SPOTS, MOCK_PLATES_PRESETS, INITIAL_LOGS, DEVICE_STATUSES, TECH_STACK } from '../data/parkingData';

export default function LandingPage({ onGoToLogin }) {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Simulation States
  const [spots, setSpots] = useState(INITIAL_SPOTS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [devices, setDevices] = useState(DEVICE_STATUSES);
  const [activeTech, setActiveTech] = useState(TECH_STACK[0]);
  const [techTab, setTechTab] = useState('desc');
  const [activeWorkStep, setActiveWorkStep] = useState(0);
  const [apiResponseMock, setApiResponseMock] = useState(null);
  const [isPlayingApiTest, setIsPlayingApiTest] = useState(false);

  // Autopilot Ticker State
  const [autoPilot, setAutoPilot] = useState(true);

  // ALPR Scanner Simulation States
  const [inputPlate, setInputPlate] = useState('B 1234 ABC');
  const [isScanning, setIsScanning] = useState(false);
  const [detectedPlateInfo, setDetectedPlateInfo] = useState(null);

  // Gate Status
  const [gateStatus, setGateStatus] = useState('CLOSED');

  // Scoreboard Telemetries (Fluctuating)
  const [totalEntries, setTotalEntries] = useState(2851);
  const [currApiLatency, setCurrApiLatency] = useState(32);
  const [currAlprConfidence, setCurrAlprConfidence] = useState(97.4);

  // Refs
  const terminalEndRef = useRef(null);
  const terminalBodyRef = useRef(null);

  // Auto-scroll simulated logger terminal
  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [logs]);

  // Dynamic Telemetry Fluctuations
  useEffect(() => {
    const latInterval = setInterval(() => {
      setCurrApiLatency(prev => {
        const offset = Math.floor(Math.random() * 9) - 4; // -4 to +4
        const next = prev + offset;
        return next < 15 ? 15 : next > 65 ? 65 : next;
      });
    }, 3800);

    return () => clearInterval(latInterval);
  }, []);

  // Autopilot Tick Event Simulator
  useEffect(() => {
    if (!autoPilot) return;

    const autopilotInterval = setInterval(() => {
      // Pick a random kind of event (1 to 4)
      const eventType = Math.floor(Math.random() * 4);

      const now = new Date();
      const timestamp = now.toTimeString().split(' ')[0];

      if (eventType === 0) {
        // Toggle a random parking spot (occupied status) to represent sensor trigger
        const randomIndex = Math.floor(Math.random() * spots.length);
        setSpots(prevSpots => {
          const updated = [...prevSpots];
          const spot = updated[randomIndex];
          const nextState = !spot.occupied;
          spot.occupied = nextState;
          spot.updatedAt = timestamp;
          
          if (nextState) {
            // Find a random vehicle plate if none exists
            const plateMock = MOCK_PLATES_PRESETS[Math.floor(Math.random() * MOCK_PLATES_PRESETS.length)].plate;
            spot.vehiclePlate = plateMock;
            
            addNewLog({
              id: 'log-' + Date.now(),
              timestamp,
              type: 'IOT',
              level: 'info',
              message: `[SENSOR] Slot ${spot.name} TERISI oleh kendaraan. Jarak ultrasonik: 34cm.`
            });
          } else {
            spot.vehiclePlate = undefined;
            addNewLog({
              id: 'log-' + Date.now(),
              timestamp,
              type: 'IOT',
              level: 'success',
              message: `[SENSOR] Slot ${spot.name} SEKARANG KOSONG (Kendaraan Checkout).`
            });
          }
          return updated;
        });

      } else if (eventType === 1) {
        // ESP32 Heartbeat/Ping pulse telemetry log
        const randomDeviceIdx = Math.floor(Math.random() * devices.length);
        const device = devices[randomDeviceIdx];
        const randomPing = Math.floor(Math.random() * 8) + 2;
        
        // Slightly fluctuate devices statuses
        setDevices(prev => prev.map((d, idx) => idx === randomDeviceIdx ? { ...d, ping: randomPing } : d));

        addNewLog({
          id: 'log-' + Date.now(),
          timestamp,
          type: 'IOT',
          level: 'success',
          message: `[HARDWARE] Pulse Heartbeat OK dari ${device.name}. IP: ${device.ip}, ping: ${randomPing}ms.`
        });

      } else if (eventType === 2) {
        // Automated License Plate Recognition (YOLOv8 Scan Simulation)
        const randomPreset = MOCK_PLATES_PRESETS[Math.floor(Math.random() * MOCK_PLATES_PRESETS.length)];
        const confidence = parseFloat((93.5 + Math.random() * 5.9).toFixed(1));
        
        setTotalEntries(prev => prev + 1);
        setCurrAlprConfidence(confidence);

        addNewLog({
          id: 'log-' + Date.now(),
          timestamp,
          type: 'ALPR',
          level: 'info',
          message: `[YOLOv8-ALPR] Scanning plat nomor terdeteksi kamera gerbang utama...`
        });

        setTimeout(() => {
          const authSuccess = Math.random() > 0.15; // 85% chance authorized
          
          if (authSuccess) {
            addNewLog({
              id: 'log-ocr-' + Date.now(),
              timestamp,
              type: 'ALPR',
              level: 'success',
              message: `[YOLOv8-ALPR] Sukses mengidentifikasi Plat: "${randomPreset.plate}" (${randomPreset.vehicle}). Confidence: ${confidence}%.`
            });
            addNewLog({
              id: 'log-gate-' + Date.now(),
              timestamp,
              type: 'RFID',
              level: 'success',
              message: `[RFID/DB] Otorisasi Berhasil. UID: ${randomPreset.rfid}. Pemilik: ${randomPreset.owner}. Gerbang Dibuka!`
            });

            // Trigger Gate opening visuals
            setGateStatus('OPENED');
            setTimeout(() => {
              setGateStatus('CLOSED');
            }, 3000);

            // Dynamically occupy a vacant slot in the dashboard
            setSpots(prevSpots => {
              const vacantIdx = prevSpots.findIndex(s => !s.occupied);
              if (vacantIdx !== -1) {
                const copy = [...prevSpots];
                copy[vacantIdx] = {
                  ...copy[vacantIdx],
                  occupied: true,
                  vehiclePlate: randomPreset.plate,
                  updatedAt: timestamp
                };
                return copy;
              }
              return prevSpots;
            });
          } else {
            const fakePlate = "B " + (Math.floor(Math.random() * 8999) + 1000) + " " + String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
            addNewLog({
              id: 'log-ocr-fail-' + Date.now(),
              timestamp,
              type: 'ALPR',
              level: 'warning',
              message: `[YOLOv8-ALPR] Plat tidak terdaftar dalam database: "${fakePlate}". Confidence: 84.1%.`
            });
            addNewLog({
              id: 'log-gate-fail-' + Date.now(),
              timestamp,
              type: 'SYSTEM',
              level: 'error',
              message: `[CEK-KEAMANAN] Gerbang tetap ditutup. Silakan lakukan otorisasi manual lewat Bypass.`
            });
          }
        }, 1000);

      } else {
        // Simple Go postgre sync pulse event
        addNewLog({
          id: 'log-' + Date.now(),
          timestamp,
          type: 'API',
          level: 'success',
          message: `[BACKEND-API] POST /api/v2/parking/sync - Sinkronisasi database berhasil. Latency Postgres: ${Math.floor(Math.random() * 10) + 8}ms.`
        });
      }

    }, 4500);

    return () => clearInterval(autopilotInterval);
  }, [autoPilot, spots, devices]);

  // Utility to add new logs efficiently
  const addNewLog = (newLog) => {
    setLogs(prev => {
      // Limit to 40 logs to prevent memory leak and slow UI
      const keep = prev.length > 35 ? prev.slice(prev.length - 35) : prev;
      return [...keep, newLog];
    });
  };

  // Manual Parking Spot Click Toggle
  const toggleSpotManual = (id) => {
    const now = new Date();
    const timestamp = now.toTimeString().split(' ')[0];

    setSpots(prevSpots => 
      prevSpots.map(spot => {
        if (spot.id === id) {
          const nextState = !spot.occupied;
          
          if (nextState) {
            // Occupy spot manually
            const fakePlate = "B " + (Math.floor(Math.random() * 8999) + 1000) + " OK";
            addNewLog({
              id: 'manual-' + Date.now(),
              timestamp,
              type: 'IOT',
              level: 'info',
              message: `[SENSOR MAC] Slot ${spot.name} ditandai MANUAL sebagai TERISI (${fakePlate}).`
            });
            return {
              ...spot,
              occupied: true,
              vehiclePlate: fakePlate,
              updatedAt: timestamp
            };
          } else {
            // Vacate spot manually
            addNewLog({
              id: 'manual-' + Date.now(),
              timestamp,
              type: 'IOT',
              level: 'success',
              message: `[SENSOR MAC] Slot ${spot.name} ditandai MANUAL sebagai KOSONG.`
            });
            return {
              ...spot,
              occupied: false,
              vehiclePlate: undefined,
              updatedAt: timestamp
            };
          }
        }
        return spot;
      })
    );
  };

  // ALPR YOLOv8 Inference Simulation Handler
  const triggerAlprInference = () => {
    if (isScanning) return;

    setIsScanning(true);
    setDetectedPlateInfo(null);
    setGateStatus('CLOSED');

    const now = new Date();
    const timestamp = now.toTimeString().split(' ')[0];

    addNewLog({
      id: 'alpr-run-' + Date.now(),
      timestamp,
      type: 'ALPR',
      level: 'info',
      message: `[USER-COMMAND] Memulai scan ALPR untuk kendaraan: "${inputPlate}"`
    });

    // Simulate Computer Vision Processing delay
    setTimeout(() => {
      setIsScanning(false);
      
      // Match from our available presets
      const matchedPreset = MOCK_PLATES_PRESETS.find(
        p => p.plate.replace(/\s+/g, '').toUpperCase() === inputPlate.replace(/\s+/g, '').toUpperCase()
      ) || {
        plate: inputPlate.toUpperCase(),
        owner: 'Tamu / Umum',
        vehicle: 'Kendaraan SUV Hitam',
        rfid: '0xUNKNOWN'
      };

      const isAuthorized = matchedPreset.rfid !== '0xUNKNOWN';
      const scanConfidence = isAuthorized 
        ? parseFloat((96.5 + Math.random() * 3.3).toFixed(1))
        : parseFloat((81.0 + Math.random() * 12.0).toFixed(1));

      // Update states
      setCurrAlprConfidence(scanConfidence);
      setTotalEntries(prev => prev + 1);
      
      setDetectedPlateInfo({
        plate: matchedPreset.plate,
        confidence: scanConfidence,
        owner: matchedPreset.owner,
        vehicle: matchedPreset.vehicle,
        status: isAuthorized ? 'AUTHORIZED' : 'UNKNOWN'
      });

      // Appends Logs
      addNewLog({
        id: 'alpr-res-' + Date.now(),
        timestamp,
        type: 'ALPR',
        level: isAuthorized ? 'success' : 'warning',
        message: `[YOLOv8-ALPR] OCR Terverifikasi: "${matchedPreset.plate}". Tingkat Kepercayaan: ${scanConfidence}%.`
      });

      if (isAuthorized) {
        addNewLog({
          id: 'alpr-gate-' + Date.now(),
          timestamp,
          type: 'RFID',
          level: 'success',
          message: `[SINKRON] Otoritas RFID \& ALPR MATCH. UID: ${matchedPreset.rfid}. Pemilik: ${matchedPreset.owner}. Membuka Gerbang!`
        });

        // Open core physical barrier gate
        setGateStatus('OPENING');
        setTimeout(() => {
          setGateStatus('OPENED');
          
          // Try to put into active spots
          setSpots(prev => {
            const vacantIdx = prev.findIndex(s => !s.occupied);
            if (vacantIdx !== -1) {
              const copy = [...prev];
              copy[vacantIdx] = {
                ...copy[vacantIdx],
                occupied: true,
                vehiclePlate: matchedPreset.plate,
                updatedAt: timestamp
              };
              return copy;
            }
            return prev;
          });
          
          // Auto close gate later
          setTimeout(() => {
            setGateStatus('CLOSING');
            setTimeout(() => {
              setGateStatus('CLOSED');
            }, 1000);
          }, 3500);

        }, 800);

      } else {
        addNewLog({
          id: 'alpr-gate-fail-' + Date.now(),
          timestamp,
          type: 'SYSTEM',
          level: 'error',
          message: `[CEK-KEAMANAN] Kendaraan "${matchedPreset.plate}" tidak memiliki izin parkir prabayar aktif. Gerbang luar tetap terkunci.`
        });
      }

    }, 1800);
  };

  // Run simulated API request in Tech Stack inspector
  const runApiTestMock = (techItem) => {
    setIsPlayingApiTest(true);
    setApiResponseMock("Mengirimkan enkripsi payload, menunggu handshake backend...");
    
    setTimeout(() => {
      setIsPlayingApiTest(false);
      if (techItem.category === 'FRONTEND') {
        setApiResponseMock(JSON.stringify({
          status: "connected",
          active_session: "token_session_user_pens_2025",
          websocket_handshake: "established",
          connected_clients: 4,
          vanta_status: "WebGL active",
          system_refresh_ms: "180ms"
        }, null, 2));
      } else if (techItem.category === 'BACKEND') {
        setApiResponseMock(JSON.stringify({
          status: "ok",
          code: 200,
          hardware_node_state: "cluster_synchronized",
          active_slots_free: spots.filter(s => !s.occupied).length,
          postgres_ping: "9.4ms",
          concurrent_active_conns: 124,
          uptime_secs: 864200
        }, null, 2));
      } else if (techItem.category === 'HARDWARE') {
        setApiResponseMock(JSON.stringify({
          sensor_mac: "8C:AA:B2:3F:41:14",
          wifi_rssi: "-64dBm",
          esp32_board_temp_c: 34.5,
          sensors_readout_cm: [42, 110, 224, 18, 304, 305],
          ultrasonic_pulse_state: "stable_array_listening",
          gate_servo_deg: 0
        }, null, 2));
      } else {
        setApiResponseMock(JSON.stringify({
          inference_engine: "YOLOv8-nano-alpr-engine",
          weights_file: "yolov8n-alpr.pt",
          device: "CUDA_GPU_0",
          classes_registered: ["license-plate", "car", "motorcycle"],
          detection_speed_ms: 18.2,
          last_processed: "B_1234_ABC_segment.jpg",
          ocr_accuracy_score: 97.4
        }, null, 2));
      }
    }, 1100);
  };

  // Set preset inputs helper
  const handlePresetClick = (pPlate) => {
    setInputPlate(pPlate);
    // Add micro feedback
    const now = new Date();
    const timestamp = now.toTimeString().split(' ')[0];
    addNewLog({
      id: 'p-click-' + Date.now(),
      timestamp,
      type: 'SYSTEM',
      level: 'info',
      message: `Preset plat nomor dipilih: "${pPlate}"`
    });
  };

  // Calculate free spot count
  const freeSpotsCount = spots.filter(s => !s.occupied).length;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-cyan-500 selection:text-[#0a0a0a] overflow-x-hidden relative">
      
      {/* 1. HEADER (Styled dynamically like a hardware-dashboard cockpit) */}
      <header className="sticky top-0 z-50 bg-[#0a0a0add]/90 backdrop-blur-md border-b border-zinc-800 py-3 px-4 md:px-8 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & LIVE Badge */}
          <div className="flex items-center gap-3">
            <div className="bg-zinc-900 border border-zinc-700 font-geist font-bold text-lg px-4 py-1.5 rounded-full flex items-center gap-2 overflow-hidden shadow-md">
              <span className="text-zinc-300">Smart</span>
              <span className="text-[#00E5FF] font-extrabold tracking-tight">Park</span>
              <span className="bg-[#00E5FF]/10 text-[#00E5FF] text-[8px] tracking-widest font-black uppercase px-1.5 py-0.5 rounded ml-1 border border-[#00E5FF]/20">v2.0</span>
            </div>
            
            {/* Live Indicator Dot */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-zinc-900/50 border border-zinc-800/80 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-widest">LIVE MESH CONNS</span>
            </div>
          </div>

          {/* Nav Tabs - Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-zinc-950/60 p-1 border border-zinc-800 rounded-full shadow-inner">
            <button
              onClick={() => setActiveTab('dashboard')}
              id="tab-dashboard"
              className={`px-5 py-1.5 rounded-full text-xs font-mono font-medium tracking-wider transition-all duration-300 ${
                activeTab === 'dashboard' 
                  ? 'bg-zinc-800 text-cyan-400 border border-zinc-700/80 shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              DASHBOARD
            </button>
            <button
              onClick={() => setActiveTab('cameras')}
              id="tab-cameras"
              className={`px-5 py-1.5 rounded-full text-xs font-mono font-medium tracking-wider transition-all duration-300 ${
                activeTab === 'cameras' 
                  ? 'bg-zinc-800 text-cyan-400 border border-zinc-700/80 shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              CAMERAS & ALPR
            </button>
            <button
              onClick={() => setActiveTab('devices')}
              id="tab-devices"
              className={`px-5 py-1.5 rounded-full text-xs font-mono font-medium tracking-wider transition-all duration-300 ${
                activeTab === 'devices' 
                  ? 'bg-zinc-800 text-cyan-400 border border-zinc-700/80 shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              DEVICE CONFIG
            </button>
          </nav>

          {/* Right actions: settings & connected badge */}
          <div className="flex items-center gap-2">
            
            {/* Quick Autopilot status badge */}
            <button 
              onClick={() => setAutoPilot(!autoPilot)}
              className={`hidden sm:flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-wider px-3 py-1.5 rounded-full border transition-all duration-300 ${
                autoPilot 
                  ? 'border-cyan-400/30 bg-cyan-950/20 text-cyan-400' 
                  : 'border-zinc-800 bg-zinc-900 text-zinc-500'
              }`}
              title="Toggle automatic park simulated actions"
            >
              <Radio className={`w-3.5 h-3.5 ${autoPilot ? 'animate-pulse text-cyan-400' : ''}`} />
              AUTOPILOT: {autoPilot ? 'ON' : 'OFF'}
            </button>

            {/* Simulated Server/Connection Indicator */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-950/10 text-cyan-400 text-xs font-mono font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              PENS_SYSGATE_ACTIVE
            </div>

            {/* Quick Settings Icon */}
            <div className="p-2 border border-zinc-800 bg-zinc-900/60 rounded-full text-zinc-400 hover:text-cyan-400 transition-colors cursor-pointer hidden sm:block">
              <Settings className="w-4 h-4" />
            </div>

            {/* Login Button */}
            <button
              onClick={onGoToLogin}
              className="hidden sm:flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF] text-xs font-mono font-bold hover:bg-[#00E5FF]/20 transition-colors"
            >
              LOGIN →
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <div className="md:hidden">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 border border-zinc-800 bg-zinc-900 rounded-md text-zinc-400 hover:text-zinc-100"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

        </div>

        {/* 2. MOBILE NAVIGATION DRAWER */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden bg-zinc-950 border-t border-zinc-800 mt-2 rounded-xl"
            >
              <div className="px-3 py-4 flex flex-col gap-2">
                <button
                  onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-mono tracking-wider transition-colors ${
                    activeTab === 'dashboard' ? 'bg-zinc-800 text-cyan-400 border border-zinc-700' : 'text-zinc-400'
                  }`}
                >
                  DASHBOARD
                </button>
                <button
                  onClick={() => { setActiveTab('cameras'); setMobileMenuOpen(false); }}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-mono tracking-wider transition-colors ${
                    activeTab === 'cameras' ? 'bg-zinc-800 text-cyan-400 border border-zinc-700' : 'text-zinc-400'
                  }`}
                >
                  CAMERAS & ALPR DETECTOR
                </button>
                <button
                  onClick={() => { setActiveTab('devices'); setMobileMenuOpen(false); }}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-mono tracking-wider transition-colors ${
                    activeTab === 'devices' ? 'bg-zinc-800 text-cyan-400 border border-zinc-700' : 'text-zinc-400'
                  }`}
                >
                  DEVICE HEALTH CONFIG
                </button>

                <div className="pt-2 mt-2 border-t border-zinc-800 flex items-center justify-between px-4">
                  <span className="text-xs font-mono text-zinc-500">AUTOPILOT TRAFFIC</span>
                  <button 
                    onClick={() => setAutoPilot(!autoPilot)}
                    className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition ${
                      autoPilot ? 'bg-cyan-950/20 border-cyan-400 text-cyan-400' : 'bg-zinc-900 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    {autoPilot ? 'ACTIVE' : 'MUTED'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 3. HERO AREA WITH COLLABORATIVE VANTA.JS BACKGROUND */}
      <VantaBackground>
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col items-center justify-center text-center">
          
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900/90 border border-zinc-700/80 rounded-full text-zinc-400 text-xs font-mono mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-ping" />
            <span className="font-semibold text-zinc-300">V2.0</span>
            <span className="text-zinc-600">â€¢</span>
            <span className="tracking-wide">IOT & ML SYSTEMS</span>
            <span className="text-zinc-600">â€¢</span>
            <span className="text-[#00E5FF] font-bold">PENS 2025</span>
          </div>

          {/* Heading with Cyber-Cyan Text Shadow Gradient */}
          <h1 className="font-geist text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-4 text-glow-cyan">
            Parkir Cerdas, Berbasis <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-[#00E5FF] to-emerald-400">
              IoT & Machine Learning.
            </span>
          </h1>

          <p className="max-w-3xl text-sm md:text-base text-zinc-400 leading-relaxed font-sans mb-10">
            Arsitektur modern berbasis React.js & Golang dengan integrasi YOLOv8 untuk
            manajemen parkir yang presisi, deteksi otomatis tanda nomor kendaraan bermotor, dan sinkronisasi real-time.
          </p>

          {/* 4. INTERACTIVE PARKING GRID CARD ("PARKIR LT. 1") INSIDE THE VANTA HERO */}
          <div className="w-full max-w-4xl bg-[#111111]/85 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-2xl relative">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-emerald-500/5 rounded-2xl pointer-events-none" />
            
            {/* Header section in dashboard */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-zinc-800/80 relative z-10">
              <div>
                <h3 className="font-mono text-xs tracking-widest text-[#00E5FF] font-black uppercase text-left">PROTOTYPE MONITORING</h3>
                <h2 className="font-geist text-xl font-bold text-[#e5e2e1] text-left">GRID AREA PARKIR LT. 1</h2>
              </div>
              
              {/* Dynamic Availability Indicator Badge */}
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">SISA KETERSEDIAAN</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-400 font-mono text-lg font-bold tracking-wider">{freeSpotsCount} KOSONG</span>
                    <span className="text-zinc-600">/</span>
                    <span className="text-zinc-400 font-mono text-xs">12 TOTAL</span>
                  </div>
                </div>

                <div className="px-4 py-2 border border-emerald-500/20 bg-emerald-950/25 text-emerald-400 glow-green rounded-lg font-mono text-xl font-black">
                  {freeSpotsCount} FREE
                </div>
              </div>
            </div>

            {/* The 12-Slot Physical Parking Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pb-6 relative z-10">
              {spots.map((spot) => (
                <div 
                  key={spot.id} 
                  onClick={() => toggleSpotManual(spot.id)}
                  className={`relative p-3 rounded-xl border transition-all duration-300 group cursor-pointer text-left select-none ${
                    spot.occupied
                      ? 'bg-zinc-950/80 border-zinc-800 hover:border-amber-500/40'
                      : 'bg-cyan-950/15 border-[#00E5FF]/20 hover:border-[#00E5FF]/80 glow-cyan animate-pulse'
                  }`}
                >
                  {/* Spot Name Header */}
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-bold tracking-wider text-zinc-400">
                      SLOT {spot.name}
                    </span>
                    <span className={`w-2 h-2 rounded-full ${spot.occupied ? 'bg-amber-500 animate-pulse' : 'bg-cyan-400'}`} />
                  </div>

                  {/* Spot status indicator */}
                  <div className="min-h-[48px] flex flex-col justify-end mt-2">
                    {spot.occupied ? (
                      <div>
                        <div className="bg-zinc-900 border border-zinc-800 text-zinc-400 rounded font-mono text-[10px] px-1.5 py-0.5 text-center truncate font-bold text-[10px]">
                          {spot.vehiclePlate || "TERISI"}
                        </div>
                        <p className="text-[8px] font-mono text-zinc-600 text-right mt-1 font-semibold">T: {spot.updatedAt}</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-2 bg-cyan-950/50 rounded border border-[#00E5FF]/10">
                        <span className="text-[10px] font-bold text-cyan-400 tracking-widest font-mono">VACANT</span>
                        <span className="text-[8px] text-cyan-500 font-mono tracking-tighter">Ready to Park</span>
                      </div>
                    )}
                  </div>

                  {/* Micro Hint to click */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#0a0a0a] text-zinc-400 text-[8px] px-1 rounded border border-zinc-700">
                    SENS
                  </div>
                </div>
              ))}
            </div>

            {/* Instruction Footer footer inside Grid Card */}
            <p className="text-xs font-mono text-zinc-500 border-t border-zinc-800 pt-3 text-center flex items-center justify-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-[#00E5FF]"></span>
              Klik slot di atas untuk mensimulasikan sensor loop ultrasonik fisik (Mengisi/Mengosongkan tempat parkiran secara instan).
            </p>

          </div>

        </div>
      </VantaBackground>

      {/* 5. METRICS / STATS DASHBOARD BAR ROW */}
      <section className="bg-zinc-950/60 border-y border-zinc-800">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y divide-x lg:divide-y-0 divide-zinc-800 leading-none">
          
          {/* Metric 1 */}
          <div className="p-6 md:p-8 flex flex-col justify-center text-center lg:text-left">
            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase mb-2">ALPR ACCURACY</span>
            <div className="flex items-baseline justify-center lg:justify-start gap-1">
              <span className="font-geist text-3xl md:text-4xl font-extrabold text-cyan-400 tracking-tight text-glow-cyan">
                {currAlprConfidence}%
              </span>
              <span className="text-emerald-400 text-xs font-mono uppercase font-bold tracking-tighter">
                â–² YOLOv8n
              </span>
            </div>
            <p className="text-[10px] font-mono text-zinc-500 mt-2">OCR segment accuracy based on last scan</p>
          </div>

          {/* Metric 2 */}
          <div className="p-6 md:p-8 flex flex-col justify-center text-center lg:text-left">
            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase mb-2">API LATENCY</span>
            <div className="flex items-baseline justify-center lg:justify-start gap-1">
              <span className="font-geist text-3xl md:text-4xl font-extrabold text-zinc-200 tracking-tight">
                &lt;{currApiLatency}ms
              </span>
              <span className="text-cyan-400 text-xs font-mono font-bold">
                (FAST)
              </span>
            </div>
            <p className="text-[10px] font-mono text-zinc-500 mt-2">Go Fiber & Postgres direct queries</p>
          </div>

          {/* Metric 3 */}
          <div className="p-6 md:p-8 flex flex-col justify-center text-center lg:text-left">
            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase mb-2">REAL-TIME SYNC</span>
            <div className="flex items-center justify-center lg:justify-start gap-2.5">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#00E5FF]"></span>
              </div>
              <span className="font-geist text-2xl md:text-3xl font-bold text-[#00E5FF] tracking-tight uppercase">
                ACTIVE
              </span>
            </div>
            <p className="text-[10px] font-mono text-zinc-500 mt-2">WebSocket state synchronizer channels</p>
          </div>

          {/* Metric 4 */}
          <div className="p-6 md:p-8 flex flex-col justify-center text-center lg:text-left">
            <span className="text-xs font-mono text-zinc-500 tracking-widest uppercase mb-2">UPTIME NODE</span>
            <div className="flex items-baseline justify-center lg:justify-start gap-1">
              <span className="font-geist text-3xl md:text-4xl font-extrabold text-zinc-200 tracking-tight">
                24/7
              </span>
              <span className="text-zinc-500 text-xs font-mono font-medium">
                (99.98%)
              </span>
            </div>
            <p className="text-[10px] font-mono text-zinc-500 mt-2">ESP32 edge nodes heartbeat active</p>
          </div>

        </div>
      </section>

      {/* MAIN LAYOUT WRAPPER FOR DYNAMIC INTERACTIVE MODULES */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">

        {/* 6. DYNAMIC TAB CONTAINER CONTENT DETECTOR */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-10"
            >
              
              {/* TWO COLUMN GRID: Live Console Logs Terminal + YOLOv8 ALPR Simulator */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* COLUMN 1: Real-time unix terminal and scoreboard (7 cols) */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Terminal Header Info bar */}
                  <div className="bg-[#111111] border border-zinc-800 rounded-xl p-6 relative overflow-hidden shadow-lg">
                    <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none rounded-full" />
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Terminal className="w-5 h-5 text-[#00E5FF]" />
                          <span className="font-mono text-xs uppercase tracking-widest text-[#00E5FF] font-black">Cluster live-stream logs</span>
                        </div>
                        <h2 className="font-geist text-lg font-bold text-white">Live Monitoring v2.0</h2>
                        <p className="text-xs text-zinc-500 font-mono mt-1">Mengawasi alur API Golang & YOLOv8 Inference dalam waktu nyata.</p>
                      </div>

                      {/* Autopilot and Action Buttons */}
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setLogs(INITIAL_LOGS)}
                          className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors"
                          title="Refresh and reset cluster logs list"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          RESET LOGS
                        </button>
                        
                        <button
                          onClick={() => {
                            const now = new Date();
                            const timestamp = now.toTimeString().split(' ')[0];
                            addNewLog({
                              id: 'log-sys-' + Date.now(),
                              timestamp,
                              type: 'SYSTEM',
                              level: 'warning',
                              message: '[MANUAL-TRIG] Operator memicu manual flush / reset log register.'
                            });
                          }}
                          className="px-3 py-1.5 bg-cyan-950/20 border border-cyan-400/30 text-cyan-400 hover:bg-cyan-950/40 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          TEST PING
                        </button>
                      </div>
                    </div>

                    {/* Integrated Live Ticker Logging Terminal Window */}
                    <div className="mt-6 border border-zinc-800 bg-black rounded-lg overflow-hidden flex flex-col">
                      {/* Window title bar */}
                      <div className="bg-[#111111] px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
                          <span className="text-[10px] font-mono text-zinc-400 ml-2 font-bold select-none tracking-wider">
                            go-fiber-logger @ cluster_smartpark_v2.0
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          {autoPilot && (
                            <span className="flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                              <span className="text-[8px] font-mono text-cyan-400 font-black uppercase tracking-wider">STREAMING ACTIVE</span>
                            </span>
                          )}
                          <span className="text-[10px] bg-zinc-800 text-zinc-500 font-mono px-2 py-0.5 rounded uppercase">UTC+7</span>
                        </div>
                      </div>

                      {/* Log Screen list */}
                      <div 
                        ref={terminalBodyRef}
                        className="p-4 min-h-[340px] max-h-[380px] overflow-y-auto font-mono text-[11px] md:text-xs text-[#E8E8E8] leading-relaxed space-y-2 select-text"
                        style={{ scrollBehavior: 'smooth' }}
                      >
                        {logs.map((log) => {
                          // Styled logs depending on level
                          const badgeColors = {
                            API: 'text-cyan-400 border-cyan-500/20 bg-cyan-950/30',
                            ALPR: 'text-amber-400 border-amber-500/20 bg-amber-950/30',
                            RFID: 'text-emerald-400 border-emerald-500/20 bg-emerald-950/30',
                            IOT: 'text-[#10B981] border-[#10B981]/20 bg-emerald-950/20',
                            SYSTEM: 'text-rose-400 border-rose-500/20 bg-rose-950/30'
                          };

                          const txtColor = {
                            success: 'text-emerald-400',
                            info: 'text-zinc-300',
                            warning: 'text-amber-300',
                            error: 'text-rose-400 font-semibold'
                          }[log.level];

                          return (
                            <div key={log.id} className="flex items-start gap-2 hover:bg-zinc-900/40 p-1 rounded transition-colors">
                              <span className="text-zinc-500 select-none">[{log.timestamp}]</span>
                              
                              <span className={`px-1.5 py-0.5 border text-[9px] rounded font-bold tracking-wider select-none ${badgeColors[log.type]}`}>
                                {log.type}
                              </span>

                              <span className={`${txtColor} break-all flex-1`}>
                                {log.message}
                              </span>
                            </div>
                          );
                        })}
                        <div ref={terminalEndRef} />
                      </div>

                      {/* Logs footer info */}
                      <div className="bg-[#0e0e0e] px-4 py-2 border-t border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Database className="w-3.5 h-3.5" />
                          State Buffer: {logs.length} entries registered
                        </span>
                        <span>Terminal v2.0-secure-handshake</span>
                      </div>
                    </div>

                  </div>

                </div>

                {/* COLUMN 2: YOLOv8 ALPR Simulator Panel (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                  
                  <div className="bg-[#111111] border border-zinc-800 rounded-xl p-6 relative overflow-hidden shadow-lg flex flex-col h-full justify-between">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none rounded-full" />
                    
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Video className="w-5 h-5 text-amber-500" />
                        <span className="font-mono text-xs uppercase tracking-widest text-[#00E5FF] font-black">YOLOv8 ML SCANNER</span>
                      </div>
                      <h2 className="font-geist text-lg font-bold text-white">Inference Simulator</h2>
                      <p className="text-xs text-zinc-500 font-mono mt-1">Uji identifikasi otomatis tanda plat nomor menggunakan vision model.</p>
                      
                      {/* Interactive Gate Status Graphic Indicator */}
                      <div className="mt-4 p-4 rounded-xl border border-zinc-800 bg-[#0e0e0e] flex items-center justify-between">
                        <div>
                          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-black">PHYSICAL GERBANG PORT</span>
                          <h4 className="font-geist text-xs font-bold text-zinc-300">Entrance Gate (Servo_01)</h4>
                        </div>

                        {/* Gate animated badge */}
                        <div className={`px-3 py-1.5 rounded-lg border font-mono text-xs tracking-wider transition-all duration-300 flex items-center gap-1.5 ${
                          gateStatus === 'CLOSED'
                            ? 'bg-red-950/20 border-red-500/30 text-red-500 font-bold'
                            : gateStatus === 'OPENED'
                            ? 'bg-emerald-950/30 border-emerald-400 text-emerald-400 font-black glow-green'
                            : 'bg-amber-950/20 border-amber-500/30 text-amber-400 animate-pulse'
                        }`}>
                          {gateStatus === 'CLOSED' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5 animate-bounce" />}
                          GATE: {gateStatus}
                        </div>
                      </div>

                      {/* Simulator Camera feed mockup */}
                      <div className="mt-4 relative h-36 rounded-lg border border-zinc-800 bg-black overflow-hidden flex flex-col justify-center items-center">
                        {/* Static scan lines */}
                        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_bottom,rgba(0,229,255,0.15)_50%,transparent_50%)] bg-[size:100%_4px] pointer-events-none" />
                        
                        {/* Interactive scanning animation overlays */}
                        {isScanning ? (
                          <div className="absolute inset-0 z-10 bg-cyan-950/40 flex flex-col items-center justify-center">
                            <div className="absolute top-0 bottom-0 w-1 bg-cyan-400 left-1/2 -translate-x-1/2 animate-ping" />
                            <div className="w-20 h-20 border-2 border-dashed border-cyan-400/60 rounded-lg animate-spin" />
                            <span className="text-[10px] font-mono text-cyan-400 font-bold tracking-widest uppercase mt-3 animate-pulse">Scanning OCR...</span>
                          </div>
                        ) : detectedPlateInfo ? (
                          <div className="absolute inset-0 bg-[#0e0e0e] p-3 flex flex-col justify-between text-left">
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-mono text-zinc-500 tracking-wider">DETECTED FRAME #885A</span>
                              <span className={`text-[8px] font-mono px-1.5 rounded whitespace-nowrap font-bold uppercase ${
                                detectedPlateInfo.status === 'AUTHORIZED' ? 'bg-emerald-950 border border-emerald-500/20 text-emerald-400' : 'bg-red-950 border border-red-500/20 text-red-400'
                              }`}>
                                {detectedPlateInfo.status}
                              </span>
                            </div>
                            
                            <div className="my-auto self-center bg-zinc-900 border-2 border-zinc-700 text-zinc-200 px-4 py-2 font-mono text-lg font-black tracking-widest text-[#00E5FF] rounded-md shadow flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                              {detectedPlateInfo.plate}
                            </div>

                            <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
                              <span>Conf: {detectedPlateInfo.confidence}%</span>
                              <span>Owner: {detectedPlateInfo.owner}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center p-3">
                            <Eye className="w-8 h-8 text-zinc-600 mx-auto mb-1" />
                            <p className="text-[10px] font-mono text-zinc-500">Camera Feed: IDLE waiting trigger</p>
                            <span className="text-[8px] text-zinc-600 font-mono">Click scan to test YOLOv8</span>
                          </div>
                        )}
                      </div>

                      {/* Form Inputs and Interactive Trigger */}
                      <div className="mt-5 space-y-3">
                        <div>
                          <label className="block text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest mb-1.5">MUTASI INPUT DETEKSI (PLAT NOMOR)</label>
                          <input 
                            type="text"
                            value={inputPlate}
                            onChange={(e) => setInputPlate(e.target.value.toUpperCase())}
                            placeholder="Contoh: B 2216 PEN"
                            className="w-full bg-[#0a0a0a] border border-zinc-800 focus:border-[#00E5FF] rounded-lg px-3 py-2 font-mono text-xs text-white uppercase outline-none transition-all tracking-wider font-semibold placeholder:text-zinc-600"
                          />
                        </div>

                        {/* Presets List */}
                        <div>
                          <span className="block text-[9px] font-mono text-zinc-500 tracking-wider mb-1.5 font-bold uppercase">PRESET TERDAFTAR DI DATABASE (RFID OK)</span>
                          <div className="flex flex-wrap gap-1.5">
                            {MOCK_PLATES_PRESETS.map((p, i) => (
                              <button
                                key={i}
                                onClick={() => handlePresetClick(p.plate)}
                                className={`px-2 py-1 bg-zinc-900/50 hover:bg-zinc-800 border text-[9px] font-mono font-semibold rounded-md uppercase tracking-wider transition-colors ${
                                  inputPlate.replace(/\s+/g, '').toUpperCase() === p.plate.replace(/\s+/g, '').toUpperCase()
                                    ? 'border-cyan-400 text-[#00E5FF] bg-cyan-950/15'
                                    : 'border-zinc-800 text-zinc-500'
                                }`}
                              >
                                {p.plate}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-zinc-800/80">
                      <button
                        onClick={triggerAlprInference}
                        disabled={isScanning || !inputPlate.trim()}
                        className="w-full bg-gradient-to-r from-cyan-500 to-[#00E5FF] hover:from-cyan-400 hover:to-[#00ffd2] disabled:opacity-50 text-black font-geist text-xs font-black py-2.5 rounded-lg transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        {isScanning ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            PROCESSING ML INFERENCE...
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-black" />
                            SIMULASIKAN INFRASTRUKTUR DETEKSI
                          </>
                        )}
                      </button>
                    </div>

                  </div>

                </div>

              </div>

              {/* SECTION: Fitur SmartPark 2.0 (Hover-to-read detail overlay cards) */}
              <div className="bg-[#111111] border border-zinc-800 rounded-xl p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none rounded-full" />
                
                <div className="mb-6">
                  <h3 className="font-mono text-xs tracking-widest text-[#00E5FF] font-black uppercase text-left">KEUNGGULAN CORE</h3>
                  <h2 className="font-geist text-xl font-bold text-[#e5e2e1]">Fitur SmartPark 2.0</h2>
                  <p className="text-xs text-zinc-500 font-mono mt-1">Teknologi terdepan untuk ekosistem parkir masa depan yang terintegrasi.</p>
                </div>

                {/* 6 Grid layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  
                  {/* Card 1 */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 hover:border-[#00E5FF]/40 rounded-xl transition-all duration-300 group flex gap-4">
                    <div className="p-3 bg-cyan-950/30 border border-cyan-500/20 text-[#00E5FF] rounded-lg h-fit group-hover:bg-cyan-950/60 duration-300 transition-colors">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-geist text-sm font-semibold text-zinc-100 group-hover:text-cyan-400 duration-300 transition-colors">Premium UI/UX UI Cockpit</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Antarmuka modern berbasis React 19 dengan dukungan visualisasi data, canvas telemetry, dan responsive HUD layout.</p>
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 rounded-xl transition-all duration-300 group flex gap-4">
                    <div className="p-3 bg-amber-950/30 border border-amber-500/20 text-amber-500 rounded-lg h-fit group-hover:bg-amber-950/60 duration-300 transition-colors">
                      <Video className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-geist text-sm font-semibold text-zinc-100 group-hover:text-amber-400 duration-300 transition-colors">YOLOv8 ALPR Engine</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Deteksi otomatis plat nomor kendaraan di bawah 20ms dengan optical character recognition (OCR) terintegrasi.</p>
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 rounded-xl transition-all duration-300 group flex gap-4">
                    <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 rounded-lg h-fit group-hover:bg-emerald-950/60 duration-300 transition-colors">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-geist text-sm font-semibold text-zinc-100 group-hover:text-emerald-400 duration-300 transition-colors">Dual-Gate Security</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Verifikasi berlapis mencocokkan plat nomor ALPR dengan Reader tag RFID fisik guna menjamin keamanan anti-kloning.</p>
                    </div>
                  </div>

                  {/* Card 4 */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 hover:border-cyan-500/40 rounded-xl transition-all duration-300 group flex gap-4">
                    <div className="p-3 bg-cyan-950/30 border border-cyan-500/20 text-cyan-400 rounded-lg h-fit group-hover:bg-cyan-950/60 duration-300 transition-colors">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-geist text-sm font-semibold text-zinc-100 group-hover:text-cyan-400 duration-300 transition-colors">Live Parking Slot Map</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Sinkronisasi status sensor parkir (Occupied / Vacant State) instan dengan sistem database PostgreSQL relasional.</p>
                    </div>
                  </div>

                  {/* Card 5 */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 hover:border-[#00E5FF]/40 rounded-xl transition-all duration-300 group flex gap-4">
                    <div className="p-3 bg-cyan-950/30 border border-[#00E5FF]/20 text-[#00E5FF] rounded-lg h-fit group-hover:bg-cyan-950/60 duration-300 transition-colors">
                      <Binary className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-geist text-sm font-semibold text-zinc-100 group-hover:text-cyan-400 duration-300 transition-colors">React + Go Fast API</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Infrastruktur backend ultra-ringan menggunakan REST & WebSocket Go Fiber menghasilkan handling konkurensi tak tertandingi.</p>
                    </div>
                  </div>

                  {/* Card 6 */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 rounded-xl transition-all duration-300 group flex gap-4">
                    <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 rounded-lg h-fit group-hover:bg-emerald-950/60 duration-300 transition-colors">
                      <Workflow className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-geist text-sm font-semibold text-zinc-100 group-hover:text-emerald-400 duration-300 transition-colors">ESP32 IoT Integration</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Kontrol hardware nirkabel ESP32 edge menggunakan sirkuit array ultrasonik dan protokol pengiriman wifi payload ringan.</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* SECTION: Alur Kerja Sistem 2.0 Timeline (With clickable step simulator) */}
              <div className="bg-[#111111] border border-zinc-800 rounded-xl p-6 md:p-8">
                <div className="mb-8">
                  <h3 className="font-mono text-xs tracking-widest text-[#00E5FF] font-black uppercase text-left">SINKRONISASI LOGIKA Data</h3>
                  <h2 className="font-geist text-xl font-bold text-[#e5e2e1]">Alur Kerja Sistem 2.0</h2>
                  <p className="text-xs text-zinc-500 font-mono mt-1">Siklus pengiriman dari sensor fisik kendaraan terdeteksi hingga UI ter-refresh.</p>
                </div>

                {/* Vertical timeline refactor to horizontal flow */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                  
                  {/* Step 1 */}
                  <div 
                    onClick={() => setActiveWorkStep(0)}
                    className={`p-5 rounded-xl border transition-all duration-300 cursor-pointer ${
                      activeWorkStep === 0 
                        ? 'border-cyan-400 bg-cyan-950/10 shadow-md scale-[1.02]' 
                        : 'border-zinc-850 bg-zinc-950 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-geist text-2xl font-black text-[#00E5FF]">01</span>
                      <Radio className={`w-5 h-5 ${activeWorkStep === 0 ? 'text-[#00E5FF] animate-pulse' : 'text-zinc-650'}`} />
                    </div>
                    <h4 className="font-geist text-sm font-semibold text-white">Sensor & RFID</h4>
                    <p className="text-xs text-zinc-500 mt-2 leading-relaxed">Deteksi fisik logam dan pemindaian indentitas pengguna lewat kartu rfid di gerbang.</p>
                  </div>

                  {/* Step 2 */}
                  <div 
                    onClick={() => setActiveWorkStep(1)}
                    className={`p-5 rounded-xl border transition-all duration-300 cursor-pointer ${
                      activeWorkStep === 1 
                        ? 'border-cyan-400 bg-cyan-950/10 scale-[1.02]' 
                        : 'border-zinc-850 bg-zinc-950 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-geist text-2xl font-black text-cyan-400">02</span>
                      <Cpu className={`w-5 h-5 ${activeWorkStep === 1 ? 'text-cyan-400 animate-spin' : 'text-zinc-650'}`} />
                    </div>
                    <h4 className="font-geist text-sm font-semibold text-white">ESP32 Node</h4>
                    <p className="text-xs text-zinc-500 mt-2 leading-relaxed">Pemrosesan level mikrokontroler hardware nirkabel dan pengiriman data via Wi-Fi.</p>
                  </div>

                  {/* Step 3 */}
                  <div 
                    onClick={() => setActiveWorkStep(2)}
                    className={`p-5 rounded-xl border transition-all duration-300 cursor-pointer ${
                      activeWorkStep === 2 
                        ? 'border-cyan-400 bg-cyan-950/10 scale-[1.02]' 
                        : 'border-zinc-850 bg-zinc-950 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-geist text-2xl font-black text-[#00E5FF]">03</span>
                      <Binary className={`w-5 h-5 ${activeWorkStep === 2 ? 'text-cyan-400 animate-bounce' : 'text-zinc-650'}`} />
                    </div>
                    <h4 className="font-geist text-sm font-semibold text-white">Go Fiber API</h4>
                    <p className="text-xs text-zinc-500 mt-2 leading-relaxed">Validasi data, logging database relasional Postgresql, dan integrasi YOLOv8 OCR ALPR.</p>
                  </div>

                  {/* Step 4 */}
                  <div 
                    onClick={() => setActiveWorkStep(3)}
                    className={`p-5 rounded-xl border transition-all duration-300 cursor-pointer ${
                      activeWorkStep === 3 
                        ? 'border-[#00E5FF] bg-cyan-950/10 scale-[1.02]' 
                        : 'border-zinc-850 bg-zinc-950 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-geist text-2xl font-black text-emerald-400">04</span>
                      <RefreshCw className={`w-5 h-5 ${activeWorkStep === 3 ? 'text-emerald-400 animate-pulse' : 'text-zinc-650'}`} />
                    </div>
                    <h4 className="font-geist text-sm font-semibold text-white">React Update</h4>
                    <p className="text-xs text-zinc-500 mt-2 leading-relaxed">Visualisasi status terbaru ter-render ke layar dashboard administrator dalam waktu nyata.</p>
                  </div>

                </div>

                {/* Explanatory box of active timeline steps */}
                <div className="mt-6 p-4 rounded-xl border border-zinc-700/60 bg-zinc-950/70 text-zinc-300 text-xs font-mono leading-relaxed flex items-center gap-3">
                  <div className="p-2.5 bg-[#00E5FF]/10 text-[#00E5FF] rounded-lg">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[#00E5FF] font-bold">INFO OPERASIONAL SINKRON:</span>{' '}
                    {{
                      0: "Array loop elektromagnetik mendeteksi adanya kendaraan mendekat, modul RC522 bersiap membaca payload RFID.",
                      1: "ADC mikrokontroler mengkonversi tegangan input, membungkus frame JSON nirkabel menuju router lokal via TCP/IP.",
                      2: "Port routing fiber 3000 mengekstraksi query, memicu tensor YOLOv8 GPU untuk mendeteksi kontur plat nomor.",
                      3: "State React diaktualisasikan tanpa me-refresh halaman berkat protokol WebSocket dua arah yang stabil."
                    }[activeWorkStep]}
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {activeTab === 'cameras' && (
            <motion.div
              key="cameras"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              
              {/* CCTV layout view combined with live OCR character segment mapping */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* 1. SECURE CAMERA CONTAINER (8 cols) */}
                <div className="lg:col-span-8 bg-[#111111] border border-zinc-800 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-mono text-xs text-[#00E5FF] font-black tracking-widest uppercase">HARDWARE STREAM</h3>
                      <h2 className="font-geist text-lg font-bold text-white">CAM-01 Yolov8 Gate Camera</h2>
                    </div>
                    <div className="px-3 py-1 bg-rose-950/30 border border-rose-500/20 rounded text-rose-400 font-mono text-xs flex items-center gap-1.5 font-bold">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                      LIVE FEED
                    </div>
                  </div>

                  {/* Master Viewfinder simulator */}
                  <div className="relative aspect-video rounded-lg bg-black overflow-hidden border border-zinc-800 flex flex-col justify-between p-4">
                    {/* Visual grids & overlay */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.85)_110%)] pointer-events-none" />
                    
                    {/* Scan line active */}
                    <div className="absolute inset-0 opacity-15 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,229,255,0.2)_50%)] bg-[size:100%_8px] pointer-events-none" />

                    {/* Camera Corner Borders */}
                    <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400"></div>
                    <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-400"></div>
                    <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-400"></div>
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400"></div>

                    {/* Meta info header */}
                    <div className="relative z-15 flex items-center justify-between font-mono text-[10px] text-zinc-400 bg-black/60 px-2 py-1 rounded">
                      <div className="flex items-center gap-2">
                        <span className="text-cyan-400">FPS: 24.2 Hz</span>
                        <span>SHUTTER: 1/250</span>
                        <span>ISO: 100</span>
                      </div>
                      <span>RECU: v2.0-GATE-CAM-MAIN</span>
                    </div>

                    {/* The Visual Car Frame Layout Overlay */}
                    <div className="relative z-10 my-auto text-center flex flex-col items-center justify-center pointer-events-none">
                      <div className="w-56 h-32 md:w-80 md:h-44 border-2 border-dashed border-[#00E5FF]/40 rounded-xl relative flex justify-center items-center">
                        {/* Scanning YOLO laser tracking box on plate location */}
                        <div className="absolute bottom-4 w-32 h-10 border border-emerald-400 bg-emerald-500/10 rounded flex flex-col justify-center items-center animate-pulse">
                          <div className="w-full h-0.5 bg-emerald-400 absolute top-1/2 -translate-y-1/2 animate-ping" />
                          <span className="text-[8px] font-mono text-emerald-400 font-extrabold tracking-wider">PLATE SCAN TARGET</span>
                        </div>
                        
                        {/* Center targeting cursor */}
                        <div className="w-4 h-4 border-2 border-amber-400 rounded-full" />
                      </div>
                      <p className="text-[10px] font-mono text-zinc-500 mt-2 bg-black/80 px-2 py-0.5 rounded">AUTO FOCUS FOCUS-LOCK: YOLOv8 RETINA INFERENCE</p>
                    </div>

                    {/* Footer camera overlay */}
                    <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-zinc-400 bg-black/60 px-2 py-1 rounded">
                      <span>TIME: {new Date().toLocaleTimeString()}</span>
                      <span className="text-emerald-400 font-bold">1920 x 1080 @ H.264 SECURE</span>
                    </div>

                  </div>

                </div>

                {/* 2. INFERENCE PREDICTIONS LOG (4 cols) */}
                <div className="lg:col-span-4 bg-[#111111] border border-zinc-800 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-mono text-xs text-[#00E5FF] font-black tracking-widest uppercase mb-1">OCR ANALYTICS</h3>
                    <h2 className="font-geist text-lg font-bold text-white mb-4">ALPR Database Presets</h2>
                    <p className="text-xs text-zinc-500 font-mono leading-relaxed mb-4">Berikut daftar kendaraan prioritas yang lolos validasi sensor magnetik dan whitelist RFID RFID-PENS.</p>
                    
                    <div className="space-y-3">
                      {MOCK_PLATES_PRESETS.map((preset, index) => (
                        <div 
                          key={index}
                          onClick={() => setInputPlate(preset.plate)}
                          className="p-3 border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 rounded-lg flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <div>
                            <span className="text-xs font-mono font-bold text-emerald-400">{preset.plate}</span>
                            <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
                              {preset.owner} â€¢ {preset.vehicle}
                            </div>
                          </div>
                          
                          <div className="text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                            {preset.rfid}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-800 bg-zinc-950 p-4 rounded-lg">
                    <span className="text-[9px] font-mono text-zinc-500 tracking-wider block mb-1">DETEKSI MANUAL CEPAT</span>
                    <p className="text-[11px] text-zinc-400 font-mono">Klik salah satu presisi plat nomor di atas, lalu tekan Simulasikan Kamera di Dashboard untuk menguji sensor otomatis.</p>
                  </div>

                </div>

              </div>

            </motion.div>
          )}

          {activeTab === 'devices' && (
            <motion.div
              key="devices"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              
              {/* Hardware micro-controller system maps & details */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* COLUMN 1 & 2: Connected Devices IP layout and monitoring (2/3 size) */}
                <div className="lg:col-span-2 bg-[#111111] border border-zinc-800 rounded-xl p-6">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="font-mono text-xs text-[#00E5FF] font-black tracking-widest uppercase">HARDWARE REGISTRY</h3>
                      <h2 className="font-geist text-lg font-bold text-white">Edge Node Device Health</h2>
                      <p className="text-xs text-zinc-500 font-mono mt-1">Daftar sirkuit nirkabel ESP32 & server vision yang terhubung.</p>
                    </div>

                    <button 
                      onClick={() => {
                        setDevices(prev => prev.map(d => ({ ...d, ping: Math.floor(Math.random() * 10) + 3 })));
                        const now = new Date();
                        addNewLog({
                          id: 'ping-all-' + Date.now(),
                          timestamp: now.toTimeString().split(' ')[0],
                          type: 'IOT',
                          level: 'success',
                          message: '[MANUAL-TRIG] Operator memicu broadcast ping ke seluruh board node.'
                        });
                      }}
                      className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors self-start"
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      BROADCAST RE-PING
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full font-mono text-xs text-left text-zinc-400 border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-500 font-bold uppercase text-[10px] tracking-wider">
                          <th className="py-3 px-4">NODE DEVICE NAME</th>
                          <th className="py-3 px-4">STATUS</th>
                          <th className="py-3 px-4">IP LOCAL ADDR</th>
                          <th className="py-3 px-4 text-right">LATENCY</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-900">
                        {devices.map((device) => (
                          <tr key={device.id} className="hover:bg-zinc-900/40 transition-colors">
                            <td className="py-3 px-4 font-bold text-zinc-300 flex items-center gap-2">
                              <Cpu className="w-4 h-4 text-[#00E5FF]" />
                              {device.name}
                            </td>
                            <td className="py-3 px-4">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-950/40 border border-emerald-500/20 text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                {device.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-zinc-500">{device.ip}</td>
                            <td className="py-3 px-4 text-right font-bold text-cyan-400">{device.ping} ms</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </div>

                {/* COLUMN 3: Manual hardware gate bypass overrides (1/3 size) */}
                <div className="bg-[#111111] border border-zinc-800 rounded-xl p-6 space-y-6">
                  
                  <div>
                    <h3 className="font-mono text-xs text-[#00E5FF] font-black tracking-widest uppercase mb-1">MANUAL BYPASS SYSTEM</h3>
                    <h2 className="font-geist text-lg font-bold text-white">Remote Control</h2>
                    <p className="text-xs text-zinc-500 font-mono leading-relaxed mt-1">Gunakan panel ini untuk mengemudikan gerbang keluar/masuk secara nirkabel apabila terjadi kegagalan hardware.</p>
                  </div>

                  {/* Manual trigger controls */}
                  <div className="space-y-4 pt-2">
                    
                    {/* Remote button trigger */}
                    <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 flex flex-col gap-3">
                      <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider block">PINTU BARRIER ENTRANCE (MFRC522)</span>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setGateStatus('OPENED');
                            const now = new Date();
                            addNewLog({
                              id: 'over-' + Date.now(),
                              timestamp: now.toTimeString().split(' ')[0],
                              type: 'SYSTEM',
                              level: 'warning',
                              message: '[BYPASS-MAN] Operator membuka Gerbang secara bypass!'
                            });
                          }}
                          disabled={gateStatus === 'OPENED' || gateStatus === 'OPENING'}
                          className="flex-1 bg-emerald-950/30 hover:bg-emerald-900/30 border border-emerald-500/30 font-mono text-xs font-bold text-emerald-400 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          BYPASS OPEN
                        </button>

                        <button
                          onClick={() => {
                            setGateStatus('CLOSED');
                            const now = new Date();
                            addNewLog({
                              id: 'over-' + Date.now(),
                              timestamp: now.toTimeString().split(' ')[0],
                              type: 'SYSTEM',
                              level: 'warning',
                              message: '[BYPASS-MAN] Operator mengunci paksa Gerbang!'
                            });
                          }}
                          disabled={gateStatus === 'CLOSED' || gateStatus === 'CLOSING'}
                          className="flex-1 bg-red-950/20 hover:bg-red-900/20 border border-red-500/20 font-mono text-xs font-bold text-red-400 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          FORCE CLOSE
                        </button>
                      </div>
                    </div>

                    {/* Alarm bypass */}
                    <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 flex flex-col gap-2">
                      <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider block">SIRENE KEMACETAN / EMERGENCY DETECTOR</span>
                      <button
                        onClick={() => {
                          const now = new Date();
                          addNewLog({
                            id: 'alarm-' + Date.now(),
                            timestamp: now.toTimeString().split(' ')[0],
                            type: 'SYSTEM',
                            level: 'error',
                            message: '[WARNING-ALARM] Peringatan evakuasi / test sirene dinyalakan dari dashboard!'
                          });
                        }}
                        className="w-full bg-amber-950/20 hover:bg-amber-900/20 border border-amber-500/30 font-mono text-xs font-bold text-amber-500 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                        TEST GATES SIRENE ALARM
                      </button>
                    </div>

                  </div>

                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

        {/* 7. DETAILED TECH STACK CODING TERMINAL INSPECTOR (New interactive section!) */}
        <section className="mt-14 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-mono text-xs tracking-widest text-[#00E5FF] font-black uppercase text-left">INSPEKTOR SUMBER DAYA</h3>
              <h2 className="font-geist text-2xl font-bold text-white">Infrastruktur Teknologi 2.0</h2>
              <p className="text-xs text-zinc-500 font-mono mt-1">Jelajahi endpoint API, rute pesan, dan contoh baris kode asli dari arsitektur SmartPark.</p>
            </div>
          </div>

          {/* Grid architecture column deck mapping exactly the image layout */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {TECH_STACK.map((tech) => (
              <div
                key={tech.name}
                onClick={() => {
                  setActiveTech(tech);
                  setTechTab('desc');
                  setApiResponseMock(null);
                }}
                className={`p-5 rounded-xl border transition-all duration-350 cursor-pointer text-left relative ${
                  activeTech.name === tech.name
                    ? 'border-[#00E5FF] bg-zinc-900/80 shadow-md scale-[1.01] glow-cyan'
                    : 'border-zinc-800 bg-[#111111]/70 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono bg-zinc-805 text-zinc-400 font-semibold px-2 py-0.5 rounded border border-zinc-800">
                    {tech.category}
                  </span>
                  <span className={`w-2 h-2 rounded-full ${activeTech.name === tech.name ? 'bg-[#00E5FF]' : 'bg-transparent'}`} />
                </div>
                <h4 className="font-geist text-base font-bold text-zinc-100">{tech.name}</h4>
                <p className="text-xs text-zinc-500 mt-2 truncate-2-lines line-clamp-2 leading-relaxed">
                  {tech.description}
                </p>
                <div className="mt-4 flex items-center justify-end text-[10px] font-mono text-[#00E5FF] font-bold group">
                  <span>INSPECT COMPONENT</span>
                  <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Inspector Terminal container with code tabs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#111111] border border-zinc-850 rounded-xl p-6 md:p-8">
            
            {/* Nav and Description Left (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              
              <div className="space-y-4 text-left">
                <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#00E5FF] font-black uppercase">
                  <FileCode2 className="w-5 h-5" />
                  <span>Interactive Component Inspector</span>
                </div>
                <h3 className="font-geist text-2xl font-black text-white">{activeTech.name} Module</h3>
                <p className="text-sm text-zinc-450 leading-relaxed font-sans">{activeTech.description}</p>
                
                <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl space-y-1.5 leading-normal">
                  <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider block">Spesifikasi Operasi</span>
                  <p className="text-xs text-zinc-400 font-mono">{activeTech.details}</p>
                </div>
              </div>

              {/* Inspector action controls */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setTechTab('desc')}
                    className={`flex-1 py-1.5 rounded font-mono text-xs font-bold transition-all ${
                      techTab === 'desc' ? 'bg-[#00E5FF] text-black shadow' : 'bg-zinc-950 text-zinc-400 border border-zinc-800'
                    }`}
                  >
                    OVERVIEW
                  </button>
                  <button
                    onClick={() => setTechTab('endpoints')}
                    className={`flex-1 py-1.5 rounded font-mono text-xs font-bold transition-all ${
                      techTab === 'endpoints' ? 'bg-[#00E5FF] text-black shadow' : 'bg-zinc-950 text-zinc-400 border border-zinc-800'
                    }`}
                  >
                    ENDPOINTS / TOPICS
                  </button>
                  <button
                    onClick={() => setTechTab('code')}
                    className={`flex-1 py-1.5 rounded font-mono text-xs font-bold transition-all ${
                      techTab === 'code' ? 'bg-[#00E5FF] text-black shadow' : 'bg-zinc-950 text-zinc-400 border border-zinc-800'
                    }`}
                  >
                    SOURCE CODE
                  </button>
                </div>

                <button
                  onClick={() => runApiTestMock(activeTech)}
                  disabled={isPlayingApiTest}
                  className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-[#00E5FF]/40 text-zinc-350 duration-200 py-2 rounded font-mono text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Activity className={`w-3.5 h-3.5 text-cyan-400 ${isPlayingApiTest ? 'animate-spin' : ''}`} />
                  {isPlayingApiTest ? 'PROBING MODULE...' : 'KIRIM INQUIRY TEST REQUEST'}
                </button>
              </div>

            </div>

            {/* Code view panel output Right (7 cols) */}
            <div className="lg:col-span-7 flex flex-col bg-black rounded-lg border border-zinc-850 overflow-hidden min-h-[300px]">
              
              <div className="bg-[#111111] px-4 py-2 border-b border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-500 select-none">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]" />
                  {{
                    'desc': 'module_overview.json',
                    'endpoints': 'network_routes_mqtt.api',
                    'code': 'main_snippet_handler.go'
                  }[techTab]}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider">OUTPUT COMPILER</span>
              </div>

              {/* Dynamic screen panels based on inspector tab state */}
              <div className="p-5 flex-1 overflow-x-auto font-mono text-xs text-[#d4d4d4] select-text">
                
                {techTab === 'desc' && (
                  <div className="space-y-4">
                    <div className="text-zinc-500 font-bold border-b border-zinc-900 pb-2 mb-2 select-none">JSON FIELD TELEMETRIES</div>
                    <div className="space-y-2">
                       <p className="text-zinc-400"><strong className="text-cyan-400">Class Name:</strong> SmartPark.{activeTech.category}ServiceConstructor</p>
                       <p className="text-zinc-400"><strong className="text-cyan-400">Scope Type:</strong> Standalone Edge System Mesh Integration</p>
                       <p className="text-zinc-400"><strong className="text-cyan-400">Memory Footprint:</strong> ~12.5 MB statically heap allocated</p>
                       <p className="text-zinc-400"><strong className="text-cyan-400">Inter-connected Links:</strong> MQTT Brokers, WebSocket Hub, Rest API Engine</p>
                    </div>

                    {/* API response simulator result */}
                    {apiResponseMock && (
                      <div className="mt-4 p-4 border border-zinc-850 bg-zinc-950 rounded-lg">
                        <span className="text-emerald-400 font-bold block mb-2 text-[10px]">INQUIRY TEST RESPONSE OUTPUT:</span>
                        <pre className="text-zinc-400 leading-normal text-[11px] font-mono text-left max-h-36 overflow-y-auto">{apiResponseMock}</pre>
                      </div>
                    )}
                  </div>
                )}

                {techTab === 'endpoints' && (
                  <div className="space-y-4">
                    <div className="text-zinc-500 font-bold border-b border-zinc-900 pb-2 mb-2 select-none">ACTIVE REST ENDPOINTS & PORT LISTENERS</div>
                    
                    <div className="space-y-2">
                      {activeTech.endpoints?.map((ep, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded bg-[#111111] border border-zinc-900">
                          <span className="text-[#00E5FF] font-semibold">{ep}</span>
                          <span className="text-zinc-650 text-[10px]">RESOLVING OK</span>
                        </div>
                      ))}
                    </div>

                    {/* API response simulator result */}
                    {apiResponseMock && (
                      <div className="mt-4 p-4 border border-zinc-850 bg-zinc-950 rounded bg-[#0a0a0d]">
                        <span className="text-[#00E5FF] font-extrabold block mb-2 text-[10px]">NETWORK HANDSHAKE OK (200 SUCCESS):</span>
                        <pre className="text-zinc-400 leading-normal text-[11px] font-mono text-left max-h-32 overflow-y-auto">{apiResponseMock}</pre>
                      </div>
                    )}
                  </div>
                )}

                {techTab === 'code' && (
                  <div className="relative">
                    <pre className="text-[11px] text-[#A7C8FF] leading-relaxed max-h-[300px] overflow-y-auto text-left whitespace-pre">
                      {activeTech.codeSnippet}
                    </pre>
                  </div>
                )}

              </div>

            </div>

          </div>

        </section>

      </main>

      {/* 8. FOOTER WITH FULL INDONESIAN INTUITIVE METRICS PANEL */}
      <footer className="border-t border-zinc-800 bg-[#0e0e0e] py-14 px-4 md:px-8 mt-20 text-zinc-500 relative overflow-hidden text-left font-mono text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 font-geist font-bold text-base px-4 py-1.5 rounded-xl flex items-center gap-2 overflow-hidden w-fit shadow">
              <span className="text-zinc-350">Smart</span>
              <span className="text-[#00E5FF]">Park</span>
              <span className="bg-[#00E5FF]/10 text-[#00E5FF] text-[8px] tracking-widest font-black uppercase px-1 py-0.5 rounded ml-1">V2.0</span>
            </div>
            
            <p className="text-zinc-500 leading-relaxed font-sans max-w-sm text-xs">
              Meringkas arsitektur monitoring parkiran cerdas terdistribusi berbasis sirkuit IoT dan vision ML cerdas untuk kampus maupun perkotaan modern.
            </p>
          </div>

          {/* Quick links columns */}
          <div>
            <h4 className="font-bold text-zinc-300 text-xs tracking-wider uppercase mb-4">DOKUMENTASI</h4>
            <ul className="space-y-2.5 text-zinc-500 text-xs">
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">API References List v2.0</li>
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">YOLOv8 Weights Setup</li>
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">MQTT Queue Broker Broker</li>
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">Go Fiber Engine Schema</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-zinc-300 text-xs tracking-wider uppercase mb-4">REKAYASA IOT</h4>
            <ul className="space-y-2.5 text-zinc-500 text-xs">
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">ESP32 Pinout Connections</li>
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">RC522 Mifare Readers</li>
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">Bypass Servo Configuration</li>
              <li className="hover:text-cyan-400 cursor-pointer transition-colors">Pulse Heartbeat Monitoring</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-zinc-300 text-xs tracking-wider uppercase mb-4">AUTOR KARYA</h4>
            <p className="text-xs text-zinc-500 leading-relaxed font-sans">
              Proyek ini didesain dan diimplementasikan untuk simulasi operasional terpadu sistem IoT berbasis robotika & deep learning terdistribusi.
            </p>
            
            <div className="mt-4 flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded text-[10px] text-zinc-350 font-bold uppercase select-none">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                PENS 2025
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950/20 border border-emerald-500/10 rounded text-[10px] text-emerald-400 font-extrabold select-none">
                WEBGL_OK
              </div>
            </div>
          </div>

        </div>

        {/* Legal copyright footer bar */}
        <div className="max-w-7xl mx-auto border-t border-zinc-900 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-650 gap-4">
          <span>&copy; {new Date().getFullYear()} SmartPark 2.0. Hak Cipta Dilindungi Undang-Undang. Terintegrasi penuh PENS IoT Lab.</span>
          <div className="flex gap-4">
            <span className="hover:text-zinc-400 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-zinc-400 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-zinc-400 cursor-pointer transition-colors">Security Disclosure</span>
          </div>
        </div>

      </footer>

    </div>
  );
}



