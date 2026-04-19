import React, { useState } from 'react';
import { useNavigationStore } from '@/store/useNavigationStore';
import { LocateFixed, Locate, ShieldAlert, Save, CheckCircle2, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
export function HomePage() {
  const latitude = useNavigationStore((s) => s.currentLocation?.latitude);
  const longitude = useNavigationStore((s) => s.currentLocation?.longitude);
  const accuracy = useNavigationStore((s) => s.currentLocation?.accuracy);
  const hasFix = useNavigationStore((s) => s.currentLocation !== null);
  const isPolicyBlocked = useNavigationStore((s) => s.isPolicyBlocked);
  const addDestination = useNavigationStore((s) => s.addDestination);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const handleSaveLocation = () => {
    if (!hasFix || latitude === undefined || longitude === undefined) {
      toast.error("GPS Link Failure");
      return;
    }
    const now = new Date();
    const name = `SPOT-${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}`;
    addDestination({ name, latitude, longitude, timestamp: Date.now() });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
    toast.success("Coordinates Stored");
  };
  if (isPolicyBlocked) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black">
        <ShieldAlert className="w-16 h-16 text-[#FF8C00] mb-6 drop-shadow-glow" />
        <h2 className="text-2xl font-black mb-4 uppercase text-white italic tracking-tighter">Access Denied</h2>
        <p className="text-white/40 text-sm leading-relaxed mb-8 max-w-xs uppercase font-mono tracking-tighter">
          Security Policy: Geolocation restricted in sandbox environment.
        </p>
        <Button
          className="bg-transparent border-2 border-[#FF8C00] text-[#FF8C00] hover:bg-[#FF8C00]/10 font-black h-14 w-full max-w-[200px]"
          onClick={() => window.location.reload()}
        >
          RETRY LINK
        </Button>
      </div>
    );
  }
  return (
    <div className="h-full w-full overflow-y-auto bg-black scrollbar-hide">
      <div className="flex flex-col items-center justify-center px-6 py-10 min-h-full">
        <div className="w-full max-w-sm flex flex-col items-center gap-10">
          {/* Status Dash */}
          <div className="flex flex-col items-center gap-3">
            <AnimatePresence mode="wait">
              {hasFix ? (
                <motion.div
                  key="fix"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2.5 text-[#00FF00] font-black text-xl tracking-tighter italic"
                >
                  <Wifi className="w-6 h-6" />
                  <span className="drop-shadow-[0_0_12px_rgba(0,255,0,0.4)]">LINK ACTIVE</span>
                </motion.div>
              ) : (
                <motion.div
                  key="no-fix"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2.5 text-destructive font-black text-xl tracking-tighter italic animate-pulse"
                >
                  <Locate className="w-6 h-6" />
                  <span>SCANNING...</span>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full">
              <div className={hasFix ? "w-2 h-2 rounded-full bg-[#00FF00] animate-pulse" : "w-2 h-2 rounded-full bg-white/20"} />
              <span className="text-white/40 text-[10px] font-mono font-bold uppercase tracking-widest">
                Acc: <span className="text-white">{accuracy !== undefined && accuracy !== null ? `${Math.round(accuracy)}m` : '--'}</span>
              </span>
            </div>
          </div>
          {/* Precision Coordinates Card */}
          <div className="w-full space-y-5">
            <div className="flex items-center justify-between px-2">
              <span className="text-[#FF8C00] text-[9px] font-black uppercase tracking-[0.4em] opacity-80 italic">Telemetry</span>
              <span className="text-white/20 text-[9px] font-mono">WGS84</span>
            </div>
            <div className="space-y-3">
              {[latitude, longitude].map((val, idx) => (
                <div key={idx} className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 text-center shadow-inner relative group active:scale-[0.98] transition-transform">
                   <div className="absolute top-2 left-4 text-[8px] text-white/20 font-black uppercase tracking-widest">
                    {idx === 0 ? 'Latitude' : 'Longitude'}
                   </div>
                   <motion.span
                    animate={hasFix ? { color: ["#fff", "#FF8C00", "#fff"] } : {}}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="text-4xl md:text-5xl font-mono font-black tracking-tighter tabular-nums text-white"
                   >
                    {val ? val.toFixed(6) : '0.000000'}
                   </motion.span>
                </div>
              ))}
            </div>
          </div>
          {/* Mission Critical Action */}
          <Button
            onClick={handleSaveLocation}
            disabled={!hasFix}
            className="w-full h-28 md:h-36 rounded-[2.5rem] bg-gradient-to-br from-[#FF8C00] to-[#E55A1B] text-black hover:scale-[1.02] active:scale-95 transition-all shadow-[0_20px_50px_rgba(255,140,0,0.4)] border-none group relative overflow-hidden disabled:grayscale disabled:opacity-20"
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <AnimatePresence mode="wait">
              {saveSuccess ? (
                <motion.div key="sc" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                  <CheckCircle2 className="w-12 h-12 mb-1" />
                  <span className="text-xl font-black italic uppercase tracking-tighter">SECURED</span>
                </motion.div>
              ) : (
                <motion.div key="sv" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                  <Save className="w-10 h-10 mb-2" />
                  <span dir="rtl" className="text-2xl font-black mb-1">حفظ الموقع الحالي</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Store Current Fix</span>
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </div>
      </div>
    </div>
  );
}